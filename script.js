console.log("Daily Reminder System Started!");

const currentUser = getCurrentUser();

if (!currentUser) {
    window.location.href = "login.html";
} else {

    const $ = id => document.getElementById(id);

    const reminderForm = $("reminderForm");
    const remindersContainer = $("remindersContainer");

    const totalCount = $("totalCount");
    const pendingCount = $("pendingCount");
    const completedCount = $("completedCount");
    const overdueCount = $("overdueCount");

    const titleInput = $("title");
    const dateInput = $("date");
    const timeInput = $("time");
    const categoryInput = $("category");
    const priorityInput = $("priority");
    const descriptionInput = $("description");

    const searchInput = $("searchInput");
    const statusFilter = $("statusFilter");
    const categoryFilter = $("categoryFilter");
    const dateFilter = $("dateFilter");

    const submitBtn = $("submitBtn");
    const cancelEdit = $("cancelEdit");
    const formHeading = $("formHeading");

    $("welcomeUser").textContent =
        "Welcome, " + currentUser.name;

    $("logoutBtn").addEventListener("click", logoutUser);

    const storageKey = "drs_reminders_" + currentUser.email;
    const themeKey = "drs_theme_" + currentUser.email;

    let reminders = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
    );

    let editingId = null;

    // SAVE REMINDERS

    function saveReminders() {
        localStorage.setItem(
            storageKey,
            JSON.stringify(reminders)
        );
    }

    // CHECK OVERDUE

    function isOverdue(reminder) {
        if (reminder.completed) return false;

        const reminderDate = new Date(
            reminder.date + "T" + reminder.time
        );

        return reminderDate.getTime() < Date.now();
    }

    // DASHBOARD

    function updateDashboard() {

        const total = reminders.length;

        const completed = reminders.filter(
            r => r.completed
        ).length;

        const overdue = reminders.filter(
            isOverdue
        ).length;

        const pending = total - completed;

        totalCount.textContent = total;
        pendingCount.textContent = pending;
        completedCount.textContent = completed;

        if (overdueCount) {
            overdueCount.textContent = overdue;
        }
    }

    // SHOW TOAST MESSAGE

    function showToast(message) {

        const toast = $("toast");

        if (!toast) {
            console.log(message);
            return;
        }

        toast.textContent = message;
        toast.classList.add("show");

        setTimeout(() => {
            toast.classList.remove("show");
        }, 2500);
    }

    // DISPLAY REMINDERS

    function displayReminders() {

        remindersContainer.innerHTML = "";

        const search = searchInput?.value.toLowerCase() || "";
        const status = statusFilter?.value || "all";
        const category = categoryFilter?.value || "all";
        const selectedDate = dateFilter?.value || "";

        let filtered = reminders.filter(reminder => {

            const matchesSearch =
                reminder.title.toLowerCase().includes(search) ||
                reminder.category.toLowerCase().includes(search);

            const matchesCategory =
                category === "all" ||
                reminder.category === category;

            const matchesDate =
                !selectedDate ||
                reminder.date === selectedDate;

            let matchesStatus = true;

            if (status === "pending") {
                matchesStatus = !reminder.completed &&
                    !isOverdue(reminder);
            }

            if (status === "completed") {
                matchesStatus = reminder.completed;
            }

            if (status === "overdue") {
                matchesStatus = isOverdue(reminder);
            }

            return matchesSearch &&
                matchesCategory &&
                matchesDate &&
                matchesStatus;
        });

        // SORT BY DATE AND TIME

        filtered.sort((a, b) =>
            (a.date + "T" + a.time).localeCompare(
                b.date + "T" + b.time
            )
        );

        if (filtered.length === 0) {

            remindersContainer.innerHTML =
                "<p class='empty-message'>" +
                "No reminders found. Add a new reminder!" +
                "</p>";

        }

        filtered.forEach(reminder => {

            const card = document.createElement("div");
            card.className = "reminder-card";

            const heading = document.createElement("h3");
            heading.textContent = reminder.title;

            const details = document.createElement("p");

            details.textContent =
                "📅 " + reminder.date +
                " | ⏰ " + reminder.time +
                " | 📁 " + reminder.category;

            const priority = document.createElement("p");

            const level = reminder.priority || "Medium";

            priority.className = "priority";
            priority.textContent = "Priority: " + level;

            const description = document.createElement("p");

            description.textContent =
                reminder.description || "No description";

            const statusText = document.createElement("p");

            if (reminder.completed) {
                statusText.textContent = "✅ Completed";
            } else if (isOverdue(reminder)) {
                statusText.textContent = "⚠️ Overdue";
            } else {
                statusText.textContent = "⏳ Pending";
            }

            // COMPLETE BUTTON

            const completeBtn = document.createElement("button");

            completeBtn.textContent = reminder.completed
                ? "Mark Pending"
                : "Mark Completed";

            completeBtn.addEventListener("click", () => {

                reminder.completed = !reminder.completed;

                saveReminders();
                displayReminders();

                showToast("Reminder status updated!");
            });

            // EDIT BUTTON

            const editBtn = document.createElement("button");

            editBtn.textContent = "✏️ Edit";

            editBtn.addEventListener("click", () => {

                titleInput.value = reminder.title;
                dateInput.value = reminder.date;
                timeInput.value = reminder.time;
                categoryInput.value = reminder.category;

                if (priorityInput) {
                    priorityInput.value = level;
                }

                if (descriptionInput) {
                    descriptionInput.value =
                        reminder.description || "";
                }

                editingId = reminder.id;

                submitBtn.textContent = "Update Reminder";

                if (cancelEdit) {
                    cancelEdit.hidden = false;
                }

                if (formHeading) {
                    formHeading.textContent = "✏️ Edit Reminder";
                }

                reminderForm.scrollIntoView({
                    behavior: "smooth"
                });
            });

            // DELETE BUTTON

            const deleteBtn = document.createElement("button");

            deleteBtn.textContent = "🗑 Delete";
            deleteBtn.className = "delete-btn";

            deleteBtn.addEventListener("click", () => {

                if (!confirm("Delete this reminder?")) return;

                reminders = reminders.filter(
                    r => r.id !== reminder.id
                );

                saveReminders();
                displayReminders();

                showToast("Reminder deleted!");
            });

            card.append(
                heading,
                details,
                priority,
                description,
                statusText,
                completeBtn,
                editBtn,
                deleteBtn
            );

            remindersContainer.appendChild(card);
        });

        updateDashboard();
    }

    // ADD OR UPDATE REMINDER

    reminderForm.addEventListener("submit", function(e) {

        e.preventDefault();

        const title = titleInput.value.trim();
        const date = dateInput.value;
        const time = timeInput.value;
        const category = categoryInput.value;

        if (!title || !date || !time) {
            showToast("Please fill all required fields!");
            return;
        }

        if (editingId) {

            const reminder = reminders.find(
                r => r.id === editingId
            );

            if (reminder) {

                reminder.title = title;
                reminder.date = date;
                reminder.time = time;
                reminder.category = category;

                reminder.priority =
                    priorityInput?.value || "Medium";

                reminder.description =
                    descriptionInput?.value.trim() || "";

            }

            showToast("Reminder updated successfully!");

        } else {

            const newReminder = {

                id: Date.now().toString(),

                title,
                date,
                time,
                category,

                priority:
                    priorityInput?.value || "Medium",

                description:
                    descriptionInput?.value.trim() || "",

                completed: false,

                notified: false
            };

            reminders.push(newReminder);

            showToast("Reminder added successfully!");
        }

        saveReminders();

        reminderForm.reset();

        resetEdit();

        displayReminders();
    });

    // RESET EDIT MODE

    function resetEdit() {

        editingId = null;

        submitBtn.textContent = "Add Reminder";

        if (cancelEdit) {
            cancelEdit.hidden = true;
        }

        if (formHeading) {
            formHeading.textContent = "➕ Add New Reminder";
        }
    }

    if (cancelEdit) {

        cancelEdit.addEventListener("click", () => {

            reminderForm.reset();

            resetEdit();

        });

    }

    // SEARCH AND FILTER

    [searchInput, statusFilter, categoryFilter, dateFilter]
        .filter(Boolean)
        .forEach(element => {

            element.addEventListener("input", displayReminders);

        });

    // DARK AND LIGHT MODE

    const themeBtn = $("themeBtn");

    function applyTheme(theme) {

        document.body.classList.toggle(
            "dark-mode",
            theme === "dark"
        );

        if (themeBtn) {
            themeBtn.textContent =
                theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
        }

        localStorage.setItem(themeKey, theme);
    }

    applyTheme(localStorage.getItem(themeKey) || "light");

    if (themeBtn) {

        themeBtn.addEventListener("click", () => {

            const dark =
                document.body.classList.contains("dark-mode");

            applyTheme(dark ? "light" : "dark");

        });

    }

    // BROWSER NOTIFICATIONS

    async function enableNotifications() {

        if (!("Notification" in window)) {
            showToast("Notifications are not supported!");
            return;
        }

        const permission = await Notification.requestPermission();

        if (permission === "granted") {
            showToast("Notifications enabled!");
        } else {
            showToast("Notification permission not granted.");
        }
    }

    // Check notification permission when user interacts
    if ("Notification" in window &&
        Notification.permission === "default") {

        const notifyBtn = document.createElement("button");

        notifyBtn.textContent = "🔔 Enable Notifications";
        notifyBtn.style.marginBottom = "15px";

        notifyBtn.addEventListener("click", async () => {

            await enableNotifications();

            if (Notification.permission === "granted") {
                notifyBtn.remove();
            }

        });

        remindersContainer.before(notifyBtn);
    }

    function checkNotifications() {

        if (!("Notification" in window) ||
            Notification.permission !== "granted") return;

        const now = new Date();

        reminders.forEach(reminder => {

            if (reminder.completed || reminder.notified) return;

            const reminderTime = new Date(
                reminder.date + "T" + reminder.time
            );

            const difference = reminderTime - now;

            if (difference <= 0 && difference > -60000) {

                new Notification("Daily Reminder", {
                    body: reminder.title
                });

                reminder.notified = true;

                saveReminders();
            }

        });
    }

    setInterval(checkNotifications, 10000);

    // INITIAL DISPLAY

    displayReminders();

    // Refresh overdue count periodically
    setInterval(updateDashboard, 30000);

}