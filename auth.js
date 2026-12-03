function getUsers() {
    return JSON.parse(localStorage.getItem("drs_users") || "[]");
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem("drs_current_user") || "null");
}

function logoutUser() {
    localStorage.removeItem("drs_current_user");
    window.location.href = "login.html";
}