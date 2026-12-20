const API_URL = "http://10.17.0.165:3000";
const TOKEN_KEY = "what2cook_token";

const modes = {
    login: {
        title: "Login to your account",
        button: "Login",
        endpoint: "/api/login",
        autocomplete: "current-password",
    },

    register: {
        title: "Create an account",
        button: "Create account",
        endpoint: "/api/register",
        autocomplete: "new-password",
    },
};

const TEMPLATE = `
        <div class="auth">
            <div class="tabs">
                <button class="tab" data-mode="login">Login</button>
                <button class="tab" data-mode="register">Create account</button>
            </div>

            <h2></h2>

            <form class="card">
                <label>Email <input name="email" type="email" autocomplete="email"></label>
                <label>Password <input name="password" type="password"></label>
                <p class="message" role="alert"></p>
                <button type="submit"></button>
            </form>
        </div>`;

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export async function logout() {
    try {
        await api("/api/logout", "POST");
    } finally {
        localStorage.removeItem(TOKEN_KEY);
        document.dispatchEvent(new Event("auth:logout"));
    }
}

export async function show(container) {
    if (getToken()) {
        try {
            const user = await api("/api/me");
            loginDone(user.email);
            return;
        } catch {
            localStorage.removeItem(TOKEN_KEY);
        }
    }

    container.innerHTML = TEMPLATE;
    const form = container.querySelector("form");
    const buttonSubmitter = container.querySelector("[type=submit]");
    const message = container.querySelector(".message");
    const tabs = container.querySelectorAll(".tab");
    let mode;

    const setMode = (name) => {
        mode = modes[name];
        tabs.forEach((tab) =>
            tab.setAttribute("aria-selected", String(tab.dataset.mode === name)),
        );
        container.querySelector("h2").textContent = mode.title;
        buttonSubmitter.textContent = mode.button;
        form.password.autocomplete = mode.autocomplete;
        message.textContent = "";
    };

    tabs.forEach((tab) =>
        tab.addEventListener("click", () => {
            setMode(tab.dataset.mode);
            form.email.focus();
        }),
    );

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = form.email.value.trim();
        const password = form.password.value;

        if (!email || !password) {
            message.textContent = "Enter your email and password.";
            return;
        }

        buttonSubmitter.disabled = true;
        try {
            const session = await api(mode.endpoint, "POST", {
                email, password
            });
            localStorage.setItem(TOKEN_KEY, session.token);
            container.innerHTML = "";
            loginDone(session.email);
        } catch (error) {
            message.textContent = error.message;
        } finally {
            buttonSubmitter.disabled = false;
        }
    });

    setMode("login");
}

async function api(path, method = "GET", body) {
    const headers = { "Content-Type": "application/json" };
    if (getToken()) headers.Authorization = "Bearer " + getToken();

    const response = await fetch(API_URL + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Server error.");
    return data;
}

function loginDone(email) {
    document.dispatchEvent(
        new CustomEvent("auth:success", { detail: { email } }),
    );
}