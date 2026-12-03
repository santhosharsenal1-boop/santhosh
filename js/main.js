let role = localStorage.getItem("role");

console.log(role);

// Show buttons
if (role === "photographer") {
    document.getElementById("uploadBtn").style.display = "inline-block";
} else if (role === "customer") {
    document.getElementById("buyBtn").style.display = "inline-block";
}

// Hide login/signup if logged in
let user = localStorage.getItem("loggedInUser");

if (user) {
    document.getElementById("loginBtn").style.display = "none";
    document.getElementById("signupBtn").style.display = "none";
}