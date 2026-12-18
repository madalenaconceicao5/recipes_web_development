import { show, logout } from "./auth.js";

const authView = document.getElementById("auth-view");
const mainView = document.getElementById("main-view");

document.addEventListener("auth:success", (event) => {
    authView.hidden = true;
    mainView.hidden = false;
    document.getElementById("welcome").textContent = "Hello, " + event.detail.email + "!";
});

document.addEventListener("auth:logout", () => {
    mainView.hidden = true;
    authView.hidden = false;
    show(authView);
});

document.getElementById("logout").addEventListener("click", () => {
    logout().catch(console.error);
});

show(authView);
