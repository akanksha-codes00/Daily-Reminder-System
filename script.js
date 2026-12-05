console.log("Daily Reminder System Started!");

const currentUser = getCurrentUser();

if (!currentUser) {
    window.location.href = "login.html";
} else {

    const $ = id => document.getElementById(id);

    const storageKey = "drs_reminders_" + currentUser.email;
    const themeKey = "drs_theme_" + currentUser.email;

    let reminders = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
    );

    let editingId = null;
    let calendarDate = new Date();
    let selectedCalendarDate = "";

    const form = $("reminderForm");
    const container = $("remindersContainer");

    const titleInput = $("title");
    const dateInput = $("date");
    const timeInput = $("time");
    const categoryInput = $("category");
    const priorityInput = $("priority");
    const descriptionInput = $("description");
    const repeatInput = $("repeat");
    const customCategory = $("customCategory");

    const searchInput = $("searchInput");
    const statusFilter = $("statusFilter");
    const categoryFilter = $("categoryFilter");
    const dateFilter = $("dateFilter");
    const sortFilter = $("sortFilter");

    $("welcomeUser").textContent = "Welcome, " + currentUser.name;

    $("logoutBtn").addEventListener("click", logoutUser);

    function saveReminders() {
        localStorage.setItem(storageKey, JSON.stringify(reminders));
    }

    function showToast(message) {
        const toast = $("toast");
        toast.textContent = message;
        toast.classList.add("show");

        setTimeout(() => toast.classList.remove("show"), 2500);
    }

    function isOverdue(r) {
        if (r.completed) return false;

        return new Date(r.date + "T" + r.time).getTime() < Date.now();
    }

    function updateDashboard() {
        const total = reminders.length;
        const completed = reminders.filter(r => r.completed).length;
        const overdue = reminders.filter(isOverdue).length;
        const pending = total - completed;

        $("totalCount").textContent = total;
        $("pendingCount").textContent = pending;
        $("completedCount").textContent = completed;
        $("overdueCount").textContent = overdue;

        const rate = total ? Math.round(completed / total * 100) : 0;

        $("progressBar").style.width = rate + "%";
        $("progressText").textContent = rate + "% Completed";
        $("completionRate").textContent = rate + "%";

        $("highPriorityCount").textContent =
            reminders.filter(r => r.priority === "High" && !r.completed).length;

        const today = new Date().toISOString().slice(0, 10);

        $("todayCount").textContent =
            reminders.filter(r => r.date === today).length;
    }

    function resetEdit() {
        editingId = null;
        $("submitBtn").textContent = "Add Reminder";
        $("formHeading").textContent = "➕ Add New Reminder";
        $("cancelEdit").hidden = true;
    }

    function addCustomCategory(name) {
        const exists = [...categoryInput.options]
            .some(option => option.value.toLowerCase() === name.toLowerCase());

        if (!exists) {
            const option = new Option(name, name);
            categoryInput.add(option);
        }

        const filter = $("categoryFilter");

        const filterExists = [...filter.options]
            .some(option => option.value === name);

        if (!filterExists) {
            filter.add(new Option(name, name));
        }

        categoryInput.value = name;
    }

    function displayReminders() {
        container.innerHTML = "";

        const search = searchInput.value.toLowerCase();
        const status = statusFilter.value;
        const category = categoryFilter.value;
        const selectedDate = dateFilter.value;

        let filtered = reminders.filter(r => {

            const text = [
                r.title,
                r.category,
                r.description
            ].join(" ").toLowerCase();

            const matchesSearch = text.includes(search);
            const matchesCategory = category === "all" || r.category === category;
            const matchesDate = !selectedDate || r.date === selectedDate;

            let matchesStatus = true;

            if (status === "pending") matchesStatus = !r.completed && !isOverdue(r);
            if (status === "completed") matchesStatus = r.completed;
            if (status === "overdue") matchesStatus = isOverdue(r);

            return matchesSearch && matchesCategory &&
                matchesDate && matchesStatus;
        });

        const priorityOrder = {High: 1, Medium: 2, Low: 3};

        if (sortFilter.value === "priority") {
            filtered.sort((a, b) =>
                (priorityOrder[a.priority] || 2) -
                (priorityOrder[b.priority] || 2)
            );
        } else if (sortFilter.value === "title") {
            filtered.sort((a, b) => a.title.localeCompare(b.title));
        } else {
            filtered.sort((a, b) =>
                (a.date + a.time).localeCompare(b.date + b.time)
            );
        }

        if (!filtered.length) {
            container.innerHTML =
                "<p class='empty-message'>No reminders found!</p>";
        }

        filtered.forEach(r => {

            const card = document.createElement("div");
            card.className = "reminder-card";

            const heading = document.createElement("h3");
            heading.textContent = r.title;

            const details = document.createElement("p");
            details.textContent =
                "📅 " + r.date + " | ⏰ " + r.time +
                " | 📁 " + r.category;

            const priority = document.createElement("p");
            priority.className = "priority-" + (r.priority || "Medium").toLowerCase();
            priority.textContent = "Priority: " + (r.priority || "Medium");

            const description = document.createElement("p");
            description.textContent = r.description || "No description";

            const repeat = document.createElement("p");
            repeat.textContent = "🔁 Repeat: " + (r.repeat || "none");

            const statusText = document.createElement("p");
            statusText.textContent = r.completed
                ? "✅ Completed"
                : isOverdue(r) ? "⚠️ Overdue" : "⏳ Pending";

            const completeBtn = document.createElement("button");
            completeBtn.textContent = r.completed ? "Mark Pending" : "Mark Completed";

            completeBtn.addEventListener("click", () => {
                r.completed = !r.completed;

                if (r.completed && r.repeat && r.repeat !== "none") {
                    createNextOccurrence(r);
                }

                saveReminders();
                displayReminders();
                renderCalendar();
                showToast("Reminder status updated!");
            });

            const editBtn = document.createElement("button");
            editBtn.textContent = "✏️ Edit";

            editBtn.addEventListener("click", () => {
                titleInput.value = r.title;
                dateInput.value = r.date;
                timeInput.value = r.time;
                categoryInput.value = r.category;
                priorityInput.value = r.priority || "Medium";
                descriptionInput.value = r.description || "";
                repeatInput.value = r.repeat || "none";

                editingId = r.id;

                $("submitBtn").textContent = "Update Reminder";
                $("formHeading").textContent = "✏️ Edit Reminder";
                $("cancelEdit").hidden = false;

                form.scrollIntoView({behavior: "smooth"});
            });

            const snoozeBtn = document.createElement("button");
            snoozeBtn.textContent = "😴 Snooze 10 min";
            snoozeBtn.className = "snooze-btn";

            snoozeBtn.addEventListener("click", () => {
                const newTime = new Date(Date.now() + 10 * 60000);

                r.date = [
                    newTime.getFullYear(),
                    String(newTime.getMonth() + 1).padStart(2, "0"),
                    String(newTime.getDate()).padStart(2, "0")
                ].join("-");

                r.time = [
                    String(newTime.getHours()).padStart(2, "0"),
                    String(newTime.getMinutes()).padStart(2, "0")
                ].join(":");

                r.completed = false;
                r.notified = false;

                saveReminders();
                displayReminders();
                renderCalendar();
                showToast("Snoozed for 10 minutes!");
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "🗑 Delete";
            deleteBtn.className = "delete-btn";

            deleteBtn.addEventListener("click", () => {
                if (!confirm("Delete this reminder?")) return;

                reminders = reminders.filter(item => item.id !== r.id);

                saveReminders();
                displayReminders();
                renderCalendar();
                showToast("Reminder deleted!");
            });

            card.append(
                heading, details, priority, description,
                repeat, statusText, completeBtn,
                editBtn, snoozeBtn, deleteBtn
            );

            container.appendChild(card);
        });

        updateDashboard();
    }

    function createNextOccurrence(r) {
        const next = new Date(r.date + "T" + r.time);

        if (r.repeat === "daily") next.setDate(next.getDate() + 1);
        if (r.repeat === "weekly") next.setDate(next.getDate() + 7);

        if (r.repeat === "monthly") {
            const day = next.getDate();
            next.setDate(1);
            next.setMonth(next.getMonth() + 1);

            const lastDay = new Date(
                next.getFullYear(),
                next.getMonth() + 1,
                0
            ).getDate();

            next.setDate(Math.min(day, lastDay));
        }

        const nextReminder = {
            ...r,
            id: Date.now().toString() + Math.random().toString(36).slice(2),
            date: [
                next.getFullYear(),
                String(next.getMonth() + 1).padStart(2, "0"),
                String(next.getDate()).padStart(2, "0")
            ].join("-"),
            completed: false,
            notified: false
        };

        reminders.push(nextReminder);
    }

    form.addEventListener("submit", e => {
        e.preventDefault();

        const title = titleInput.value.trim();
        const date = dateInput.value;
        const time = timeInput.value;

        if (!title || !date || !time) {
            showToast("Please fill required fields!");
            return;
        }

        const custom = customCategory.value.trim();
        const category = custom || categoryInput.value;

        if (custom) addCustomCategory(custom);

        const data = {
            title,
            date,
            time,
            category,
            priority: priorityInput.value,
            description: descriptionInput.value.trim(),
            repeat: repeatInput.value
        };

        if (editingId) {
            const reminder = reminders.find(r => r.id === editingId);

            if (reminder) Object.assign(reminder, data);

            showToast("Reminder updated!");
        } else {
            reminders.push({
                id: Date.now().toString(),
                ...data,
                completed: false,
                notified: false
            });

            showToast("Reminder added!");
        }

        saveReminders();
        form.reset();
        resetEdit();
        displayReminders();
        renderCalendar();
    });

    $("cancelEdit").addEventListener("click", () => {
        form.reset();
        resetEdit();
    });

    // SEARCH AND FILTER
    [searchInput, statusFilter, categoryFilter, dateFilter, sortFilter]
        .forEach(element => {
            element.addEventListener("input", displayReminders);
        });

    // THEME
    const themeBtn = $("themeBtn");

    function applyTheme(theme) {
        document.body.classList.toggle("dark-mode", theme === "dark");
        themeBtn.textContent =
            theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";

        localStorage.setItem(themeKey, theme);
    }

    applyTheme(localStorage.getItem(themeKey) || "light");

    themeBtn.addEventListener("click", () => {
        const dark = document.body.classList.contains("dark-mode");
        applyTheme(dark ? "light" : "dark");
    });

    // NOTIFICATIONS
    async function enableNotifications() {
        if (!("Notification" in window)) {
            showToast("Notifications not supported!");
            return;
        }

        const permission = await Notification.requestPermission();

        showToast(permission === "granted"
            ? "Notifications enabled!"
            : "Notification permission not granted.");
    }

    $("notifyBtn").addEventListener("click", enableNotifications);

    function checkNotifications() {
        if (!("Notification" in window) ||
            Notification.permission !== "granted") return;

        const now = new Date();

        reminders.forEach(r => {
            if (r.completed || r.notified) return;

            const reminderTime = new Date(r.date + "T" + r.time);

            if (reminderTime <= now &&
                reminderTime > new Date(now.getTime() - 60000)) {

                new Notification("Daily Reminder", {
                    body: r.title
                });

                r.notified = true;
                saveReminders();
            }
        });
    }

    setInterval(checkNotifications, 10000);

    // CSV EXPORT
    $("exportBtn").addEventListener("click", () => {
        if (!reminders.length) {
            showToast("No reminders to export!");
            return;
        }

        const escapeCSV = value =>
            '"' + String(value ?? "").replace(/"/g, '""') + '"';

        const headers = [
            "Title", "Date", "Time", "Category",
            "Priority", "Description", "Repeat", "Completed"
        ];

        const rows = reminders.map(r => [
            r.title, r.date, r.time, r.category,
            r.priority, r.description, r.repeat, r.completed
        ]);

        const csv = [
            headers.map(escapeCSV).join(","),
            ...rows.map(row => row.map(escapeCSV).join(","))
        ].join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "daily-reminders.csv";
        link.click();

        URL.revokeObjectURL(url);

        showToast("CSV downloaded!");
    });

    // CALENDAR
    function renderCalendar() {
        const calendar = $("calendar");
        calendar.innerHTML = "";

        const year = calendarDate.getFullYear();
        const month = calendarDate.getMonth();

        $("calendarMonth").textContent =
            calendarDate.toLocaleString("en-US", {
                month: "long",
                year: "numeric"
            });

        ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
            .forEach(day => {
                const el = document.createElement("div");
                el.className = "calendar-weekday";
                el.textContent = day;
                calendar.appendChild(el);
            });

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        for (let i = 0; i < firstDay; i++) {
            calendar.appendChild(document.createElement("div"));
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const el = document.createElement("div");
            const date = [
                year,
                String(month + 1).padStart(2, "0"),
                String(day).padStart(2, "0")
            ].join("-");

            const hasReminder = reminders.some(r => r.date === date);

            el.className = "calendar-day" +
                (hasReminder ? " has-reminder" : "") +
                (selectedCalendarDate === date ? " selected" : "");

            el.textContent = day;

            el.addEventListener("click", () => {
                selectedCalendarDate = date;
                dateFilter.value = date;

                displayReminders();
                renderCalendar();
                showCalendarReminders(date);
            });

            calendar.appendChild(el);
        }

        if (selectedCalendarDate) {
            showCalendarReminders(selectedCalendarDate);
        }
    }

    function showCalendarReminders(date) {
        const area = $("calendarReminders");
        area.innerHTML = "";

        const heading = document.createElement("h3");
        heading.textContent = "Reminders on " + date;
        area.appendChild(heading);

        const selected = reminders.filter(r => r.date === date);

        if (!selected.length) {
            area.append("No reminders on this date.");
            return;
        }

        selected.forEach(r => {
            const p = document.createElement("p");
            p.textContent = "• " + r.time + " - " + r.title;
            area.appendChild(p);
        });
    }

    $("prevMonth").addEventListener("click", () => {
        calendarDate.setMonth(calendarDate.getMonth() - 1);
        renderCalendar();
    });

    $("nextMonth").addEventListener("click", () => {
        calendarDate.setMonth(calendarDate.getMonth() + 1);
        renderCalendar();
    });

    // INITIAL DISPLAY
    displayReminders();
    renderCalendar();

    setInterval(() => {
        updateDashboard();
        checkNotifications();
    }, 30000);
}