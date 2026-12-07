// ===============================
// DAILY REMINDER SYSTEM AUTH
// ===============================

// Get all registered users
function getUsers() {
    try {
        return JSON.parse(localStorage.getItem("drs_users") || "[]");
    } catch {
        return [];
    }
}

// Get logged-in user
function getCurrentUser() {
    try {
        const user = localStorage.getItem("drs_current_user")
            || sessionStorage.getItem("drs_current_user");

        return user ? JSON.parse(user) : null;
    } catch {
        return null;
    }
}

// Logout
function logoutUser() {
    localStorage.removeItem("drs_current_user");
    sessionStorage.removeItem("drs_current_user");
    window.location.href = "login.html";
}

// Show success/error messages
function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = message;
        element.className = "message " + type;
    }
}

// Show / Hide Password
document.querySelectorAll("[data-toggle]").forEach(button => {
    button.addEventListener("click", function () {
        const input = document.getElementById(this.dataset.toggle);

        if (input.type === "password") {
            input.type = "text";
            this.textContent = "Hide";
        } else {
            input.type = "password";
            this.textContent = "Show";
        }
    });
});

// ===============================
// LOGIN SYSTEM
// ===============================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    // Already logged in
    if (getCurrentUser()) {
        window.location.href = "index.html";
    }

    // Registration success message
    const params = new URLSearchParams(window.location.search);

    if (params.get("registered") === "1") {
        showMessage(
            "loginMessage",
            "Account created successfully! Please login.",
            "success"
        );
    }

    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = document.getElementById("loginEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("loginPassword").value;

        const remember = document.getElementById("rememberMe").checked;

        const users = getUsers();

        const user = users.find(u =>
            u.email.toLowerCase() === email &&
            u.password === password
        );

        if (user) {

            const currentUser = JSON.stringify({
                name: user.name,
                email: user.email
            });

            // Remember Me
            localStorage.removeItem("drs_current_user");
            sessionStorage.removeItem("drs_current_user");

            if (remember) {
                localStorage.setItem("drs_current_user", currentUser);
            } else {
                sessionStorage.setItem("drs_current_user", currentUser);
            }

            window.location.href = "index.html";

        } else {
            showMessage(
                "loginMessage",
                "Invalid email or password. Please try again.",
                "error"
            );
        }
    });

    // Forgot password information
    const forgotButton = document.getElementById("forgotPassword");

    if (forgotButton) {
        forgotButton.addEventListener("click", function (e) {
            e.preventDefault();

            showMessage(
                "loginMessage",
                "Password recovery is not configured yet.",
                "error"
            );
        });
    }
}

// ===============================
// SIGNUP SYSTEM
// ===============================

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    const passwordInput = document.getElementById("signupPassword");
    const strengthBar = document.getElementById("strengthBar");
    const strengthText = document.getElementById("strengthText");

    // Password strength checker
    passwordInput.addEventListener("input", function () {

        const password = this.value;
        let score = 0;

        if (password.length >= 8) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        const levels = [
            { width: "0%", text: "Password strength", color: "#d65b72" },
            { width: "20%", text: "Very Weak", color: "#d65b72" },
            { width: "40%", text: "Weak", color: "#e99b54" },
            { width: "60%", text: "Medium", color: "#d6b34e" },
            { width: "80%", text: "Strong", color: "#72ae79" },
            { width: "100%", text: "Very Strong", color: "#29966c" }
        ];

        const level = levels[score];

        strengthBar.style.width = level.width;
        strengthBar.style.background = level.color;
        strengthText.textContent = level.text;
    });

    signupForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const name = document.getElementById("signupName")
            .value.trim();

        const email = document.getElementById("signupEmail")
            .value.trim().toLowerCase();

        const password = passwordInput.value;

        const confirmPassword = document.getElementById("confirmPassword")
            .value;

        const agreeTerms = document.getElementById("agreeTerms").checked;

        // Name validation
        if (name.length < 2) {
            showMessage("signupMessage", "Please enter a valid name.", "error");
            return;
        }

        // Email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            showMessage("signupMessage", "Enter a valid email address.", "error");
            return;
        }

        // Password validation
        if (password.length < 8) {
            showMessage(
                "signupMessage",
                "Password must contain at least 8 characters.",
                "error"
            );
            return;
        }

        // Confirm password
        if (password !== confirmPassword) {
            showMessage(
                "signupMessage",
                "Passwords do not match!",
                "error"
            );
            return;
        }

        // Terms validation
        if (!agreeTerms) {
            showMessage(
                "signupMessage",
                "Please agree to create your account.",
                "error"
            );
            return;
        }

        const users = getUsers();

        // Duplicate email check
        const existingUser = users.find(u =>
            u.email.toLowerCase() === email
        );

        if (existingUser) {
            showMessage(
                "signupMessage",
                "This email is already registered!",
                "error"
            );
            return;
        }

        // Create new user
        const newUser = {
            name: name,
            email: email,
            password: password
        };

        users.push(newUser);

        localStorage.setItem("drs_users", JSON.stringify(users));

        showMessage(
            "signupMessage",
            "Account created successfully! Redirecting to login...",
            "success"
        );

        signupForm.reset();

        strengthBar.style.width = "0%";
        strengthText.textContent = "Password strength";

        setTimeout(() => {
            window.location.href = "login.html?registered=1";
        }, 1200);
    });
}