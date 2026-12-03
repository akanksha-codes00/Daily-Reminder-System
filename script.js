console.log("Daily Reminder System Started!");

const currentUser = getCurrentUser();

if (!currentUser) {
    window.location.href = "login.html";
} else {

    const reminderForm = document.getElementById("reminderForm");
    const totalCount = document.getElementById("totalCount");
    const pendingCount = document.getElementById("pendingCount");
    const completedCount = document.getElementById("completedCount");
    const remindersContainer = document.getElementById("remindersContainer");

    document.getElementById("welcomeUser").textContent =
        "Welcome, " + currentUser.name;

    document.getElementById("logoutBtn").addEventListener("click", logoutUser);

    const storageKey = "drs_reminders_" + currentUser.email;

    let reminders = JSON.parse(localStorage.getItem(storageKey) || "[]");

    function saveReminders() {
        localStorage.setItem(storageKey, JSON.stringify(reminders));
    }

    function updateDashboard() {
        totalCount.textContent = reminders.length;

        pendingCount.textContent =
            reminders.filter(r => !r.completed).length;

        completedCount.textContent =
            reminders.filter(r => r.completed).length;
    }

    function displayReminders() {
        remindersContainer.innerHTML = "";

        if (reminders.length === 0) {
            remindersContainer.innerHTML =
                "<p class='empty-message'>No reminders yet. Add your first reminder!</p>";
        }

        reminders.forEach(reminder => {
            const card = document.createElement("div");
            card.className = "reminder-card";

            const title = document.createElement("h3");
            title.textContent = reminder.title;

            const details = document.createElement("p");
            details.textContent =
                "Date: " + reminder.date +
                " | Time: " + reminder.time +
                " | Category: " + reminder.category;

            const status = document.createElement("p");
            status.textContent = reminder.completed
                ? "Status: Completed"
                : "Status: Pending";

            const completeBtn = document.createElement("button");
            completeBtn.textContent = reminder.completed
                ? "Mark Pending"
                : "Mark Completed";

            completeBtn.addEventListener("click", () => {
                reminder.completed = !reminder.completed;
                saveReminders();
                displayReminders();
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.className = "delete-btn";

            deleteBtn.addEventListener("click", () => {
                reminders = reminders.filter(r => r.id !== reminder.id);
                saveReminders();
                displayReminders();
            });

            card.append(title, details, status, completeBtn, deleteBtn);
            remindersContainer.appendChild(card);
        });

        updateDashboard();
    }

    reminderForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const title = document.getElementById("title").value.trim();
        const date = document.getElementById("date").value;
        const time = document.getElementById("time").value;
        const category = document.getElementById("category").value;

        if (!title || !date || !time) return;

        const newReminder = {
            id: Date.now().toString(),
            title,
            date,
            time,
            category,
            completed: false
        };

        reminders.push(newReminder);

        saveReminders();
        displayReminders();

        reminderForm.reset();
    });

    displayReminders();
}