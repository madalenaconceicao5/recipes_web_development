// Módulo de autenticação (ES module, pode ser carregado a pedido com import()).
//
// Contrato com o resto da app:
//   import { show, logout } from "./auth.js";
//   show(document.getElementById("auth-view"));
//   document.addEventListener("auth:success", (e) => e.detail.email ...);
//   document.addEventListener("auth:logout", ...);
//   getToken() -> enviar como "Authorization: Bearer <token>" nos outros pedidos.

const API_URL = ""; // "" = mesmo servidor. Em Electron usa "http://endereco-do-servidor:3000"
const TOKEN_KEY = "what2cook_token";

const TEMPLATE = `
    <div class="auth">
        <div class="tabs" role="tablist">
            <button type="button" role="tab" class="tab" data-tab="login" aria-selected="true">Login</button>
            <button type="button" role="tab" class="tab" data-tab="register" aria-selected="false">Create account</button>
        </div>
        <section class="panel" data-panel="login">
            <h2>Login to your account</h2>
            <form class="card" data-form="login" novalidate>
                <label>Email <input name="email" type="email" autocomplete="email"></label>
                <label>Password <input name="password" type="password" autocomplete="current-password"></label>
                <p class="message" role="alert"></p>
                <button type="submit">Login</button>
            </form>
        </section>
        <section class="panel" data-panel="register" hidden>
            <h2>Create an account</h2>
            <form class="card" data-form="register" novalidate>
                <label>Email <input name="email" type="email" autocomplete="email"></label>
                <label>Password <input name="password" type="password" autocomplete="new-password"></label>
                <p class="message" role="alert"></p>
                <button type="submit">Create account</button>
            </form>
        </section>
    </div>`;

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export async function logout() {
    try { await api("/api/logout", "POST"); } catch { /* sessão já inválida */ }
    localStorage.removeItem(TOKEN_KEY);
    document.dispatchEvent(new CustomEvent("auth:logout"));
}

export async function show(container) {
    if (getToken()) {
        try {
            const { email } = await api("/api/me");
            return success({ token: getToken(), email });
        } catch { localStorage.removeItem(TOKEN_KEY); }
    }

    container.innerHTML = TEMPLATE;

    const tabs = container.querySelectorAll(".tab");
    const panels = container.querySelectorAll(".panel");
    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
            panels.forEach((panel) => {
                panel.hidden = panel.dataset.panel !== tab.dataset.tab;
                panel.querySelector(".message").textContent = "";
                if (!panel.hidden) panel.querySelector("input").focus();
            });
        });
    });

    container.querySelectorAll("form").forEach((form) => {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const msg = form.querySelector(".message");
            const button = form.querySelector("button");
            const { email, password } = Object.fromEntries(new FormData(form));
            if (!email.trim() || !password) {
                msg.textContent = "Preenche o email e a password.";
                return;
            }
            button.disabled = true;
            try {
                const endpoint = form.dataset.form === "login" ? "/api/login" : "/api/register";
                success(await api(endpoint, "POST", { email: email.trim(), password }));
                container.innerHTML = "";
            } catch (err) {
                msg.textContent = err.message;
            } finally {
                button.disabled = false;
            }
        });
    });
}

async function api(path, method = "GET", body) {
    const headers = { "Content-Type": "application/json" };
    if (getToken()) headers.Authorization = "Bearer " + getToken();
    const res = await fetch(API_URL + path, {
        method, headers, body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Erro no servidor.");
    return data;
}

function success({ token, email }) {
    localStorage.setItem(TOKEN_KEY, token);
    document.dispatchEvent(new CustomEvent("auth:success", { detail: { email } }));
}