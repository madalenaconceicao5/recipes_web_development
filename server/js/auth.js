import crypto from "crypto"

const hash = (value) =>
    crypto.createHash("sha256").update(value).digest("hex")

const routes = {
    "POST /api/register": register,
    "POST /api/login": login,
    "GET /api/me": getCurrentUser,
    "POST /api/logout": logout,
}

async function initAuth(dataBase) {
    await dataBase.collection("account").createIndex({ email: 1 }, { unique: true })
}

async function createSession(dataBase, userId) {
    const token = crypto.randomBytes(32).toString("hex")

    await dataBase.collection("sessions").insertOne({
        tokenHash: hash(token),
        userId,
        createdAt: new Date(),
    })

    return token
}

async function userFromRequest(request, dataBase) {
    const token = tokenFromRequest(request)
    if (!token) return null

    const session = await dataBase.collection("sessions").findOne({
        tokenHash: hash(token),
    })
    if (!session) return null

    return dataBase.collection("account").findOne({ _id: session.userId })
}

async function readCredentials(request) {
    const body = await readJson(request)

    return {
        email: typeof body.email === "string"
            ? body.email.trim().toLowerCase()
            : "",
        password: typeof body.password === "string" ? body.password : "",
    }
}

async function register(request, response, dataBase) {
    const { email, password } = await readCredentials(request)

    if (!validEmail(email)) {
        return send(response, 400, { error: "Enter a valid email address." })
    }
    if (password.length < 6 || password.length > 100) {
        return send(response, 400, {
            error: "Password must be between 6 and 100 characters.",
        })
    }

    let result
    try {
        result = await dataBase.collection("account").insertOne({
            email,
            password: hashPassword(password),
        })
    } catch (error) {
        if (error.code === 11000) {
            return send(response, 409, {
                error: "This email is already registered.",
            })
        }
        throw error
    }

    const token = await createSession(dataBase, result.insertedId)
    send(response, 201, { token, email })
}

async function login(request, response, dataBase) {
    const { email, password } = await readCredentials(request)
    const user = await dataBase.collection("account").findOne({ email })

    if (!user || user.password !== hashPassword(password)) {
        return send(response, 401, {
            error: "Incorrect email or password.",
        })
    }

    const token = await createSession(dataBase, user._id)
    send(response, 200, { token, email: user.email })
}

async function getCurrentUser(request, response, dataBase) {
    const user = await userFromRequest(request, dataBase)

    if (!user) {
        return send(response, 401, { error: "Invalid session." })
    }

    send(response, 200, { email: user.email })
}

async function logout(request, response, dataBase) {
    const token = tokenFromRequest(request)

    if (token) {
        await dataBase.collection("sessions").deleteOne({ tokenHash: hash(token) })
    }

    send(response, 200, { ok: true })
}

async function handleAuth(request, response, dataBase) {
    const path = new URL(request.url, "http://localhost").pathname
    const handler = routes[`${request.method} ${path}`]
    if (!handler) return false

    try {
        await handler(request, response, dataBase)
    } catch (error) {
        console.error(error)
        send(response, 400, { error: "Invalid request." })
    }

    return true
}

async function readJson(request) {
    let text = ""
    for await (const chunk of request) text += chunk
    return JSON.parse(text || "{}")
}

function hashPassword(password) {
    return hash(password)
}

function tokenFromRequest(request) {
    const authorization = request.headers.authorization || ""
    return authorization.startsWith("Bearer ") ? authorization.slice(7) : ""
}

function validEmail(email) {
    return email.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function send(response, status, body) {
    response.writeHead(status, { "Content-Type": "application/json" })
    response.end(JSON.stringify(body))
}

export { initAuth, handleAuth, hashPassword, userFromRequest, readJson, send }