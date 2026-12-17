const MODES = {
    login: { 
        title: "Login to your account", 
        button: "Login", 
        endpoint: "/api/login", 
        autocomplete: "current-password" },

    register: { 
        title: "Create an account", 
        button: "Create account", 
        endpoint: "/api/register"
    },
}

const TEMPLATE = `
    <div class="auth">
        <div class="tabs" role="tablist">
            <button role="tab" class="tab" data-mode="login">Login</button>
            <button role="tab" class="tab" data-mode="register">Create account</button>
        </div>

        <h2></h2>

        <form class="card>
            <label>Email <input name="email" type="email" autocomplete="email"></label>
            <label>Password <input name="password" type="password"></label>
            <p class="message" role="alert"></p>
            <button type="submit"></button>
        </form>
    </div>`