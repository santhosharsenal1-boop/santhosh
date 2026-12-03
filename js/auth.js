const API = "http://localhost:3000";

// ================= SIGNUP =================
window.signup = window.registerUser = async function (event) {
    if (event) event.preventDefault();

    const userData = {
        name: document.getElementById("name")?.value || "",
        email: document.getElementById("email")?.value || "",
        password: document.getElementById("password")?.value || "",
        role: document.getElementById("role")?.value || "customer",
        phone: document.getElementById("phone")?.value || ""
    };

    try {
        const response = await fetch(`${API}/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(userData)
        });

        const result = await response.text();
        alert(result);

        if (result === "Signup Successful" || result === "Already Registered") {
            window.location.href = "login.html";
        }
    } catch (err) {
        console.error(err);
        alert("Error connecting to server");
    }
    return false;
};

// ================= LOGIN =================
window.login = window.loginUser = async function (event) {
    if (event) event.preventDefault();

    const userData = {
        email: document.getElementById("email")?.value || "",
        password: document.getElementById("password")?.value || "",
        role: document.getElementById("role")?.value || ""
    };

    try {
        const response = await fetch(`${API}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(userData)
        });

        const result = await response.json();

        if (result.success) {
            localStorage.setItem("user_id", result.user_id);
            localStorage.setItem("loggedInUser", result.name);
            localStorage.setItem("role", result.role);

            if (result.role === "photographer") {
                window.location.href = "photographer explore.html";
            } else {
                window.location.href = "explore.html";
            }
        } else {
            alert(result.message);
        }
    } catch (err) {
        console.error(err);
        alert("Login Failed");
    }
    return false;
};
