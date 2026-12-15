// Autenticação: só Node nativo (http, crypto) + MongoDB.
// Uso no server principal:
//   const { initAuth, handleAuth, userFromRequest } = require("./auth");
//   await initAuth(db);
//   if (await handleAuth(req, res, db)) return;   // pedido tratado aqui
const crypto = require("crypto");
const { promisify } = require("util");
const scrypt = promisify(crypto.scrypt);

const SESSION_SECONDS = 7 * 24 * 3600;
const sha256 = (t) => crypto.createHash("sha256").update(t).digest("hex");


async function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const key = await scrypt(password, salt, 64);
    return salt.toString("hex") + ":" + key.toString("hex");
}

async function verifyPassword(password, stored) {
    const [saltHex, keyHex] = stored.split(":");
    const key = await scrypt(password, Buffer.from(saltHex, "hex"), 64);
    return crypto.timingSafeEqual(key, Buffer.from(keyHex, "hex"));
}

async function initAuth(db) {
    await db.collection("account").createIndex({ email: 1 }, { unique: true });
    await db.collection("sessions").createIndex(
        { createdAt: 1 }, { expireAfterSeconds: SESSION_SECONDS }
    );
}

// Devolve o utilizador do pedido (header "Authorization: Bearer <token>") ou null.
// Usa-a nos endpoints dos colegas que precisam de saber quem é o utilizador.
async function userFromRequest(req, db) {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) return null;
    const session = await db.collection("sessions")
        .findOne({ tokenHash: sha256(header.slice(7)) });
    if (!session) return null;
    return db.collection("account").findOne({ _id: session.userId });
}

async function createSession(db, userId) {
    const token = crypto.randomBytes(32).toString("hex");
    await db.collection("sessions").insertOne({
        tokenHash: sha256(token), userId, createdAt: new Date(),
    });
    return token;
}

async function handleAuth(req, res, db) {
    const path = new URL(req.url, "http://x").pathname;
    if (!path.startsWith("/api/") || !["/api/register", "/api/login", "/api/me", "/api/logout"].includes(path)) {
        return false;
    }

    try {
        if (path === "/api/register" && req.method === "POST") {
            const body = await readJson(req);
            const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
            const password = body.password;
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100) {
                send(res, 400, { error: "Introduz um email válido." });
            } else if (typeof password !== "string" || password.length < 6 || password.length > 100) {
                send(res, 400, { error: "A password deve ter pelo menos 6 caracteres." });
            } else {
                try {
                    // Esquema do grupo: account { _id, email, password } (password = hash scrypt)
                    const { insertedId } = await db.collection("account").insertOne({
                        email, password: await hashPassword(password),
                    });
                    send(res, 201, { token: await createSession(db, insertedId), email });
                } catch (err) {
                    if (err.code === 11000) send(res, 409, { error: "Esse email já está registado." });
                    else throw err;
                }
            }
        } else if (path === "/api/login" && req.method === "POST") {
            const body = await readJson(req);
            const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
            const password = body.password;
            const user = email && typeof password === "string"
                ? await db.collection("account").findOne({ email }) : null;
            if (!user || !(await verifyPassword(password, user.password))) {
                send(res, 401, { error: "Email ou password incorretos." });
            } else {
                send(res, 200, { token: await createSession(db, user._id), email: user.email });
            }
        } else if (path === "/api/me" && req.method === "GET") {
            const user = await userFromRequest(req, db);
            if (user) send(res, 200, { email: user.email });
            else send(res, 401, { error: "Sessão inválida." });
        } else if (path === "/api/logout" && req.method === "POST") {
            const header = req.headers.authorization || "";
            if (header.startsWith("Bearer ")) {
                await db.collection("sessions").deleteOne({ tokenHash: sha256(header.slice(7)) });
            }
            send(res, 200, { ok: true });
        } else {
            send(res, 405, { error: "Método não permitido." });
        }
    } catch (err) {
        console.error(err);
        send(res, 400, { error: "Pedido inválido." });
    }
    return true;
}


function send(res, status, obj) {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(obj));
}

function readJson(req) {
    return new Promise((resolve, reject) => {
        let data = "";
        req.on("data", (chunk) => {
            data += chunk;
            if (data.length > 10_000) { reject(new Error("too large")); req.destroy(); }
        });
        req.on("end", () => {
            try { resolve(JSON.parse(data || "{}")); } catch (e) { reject(e); }
        });
        req.on("error", reject);
    });
}

module.exports = { initAuth, handleAuth, userFromRequest };