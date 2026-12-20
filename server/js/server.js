const http = require("http");
const { initAuth, handleAuth } = require("./auth")

const PORT = 3000;

async function main() {
    const { connect } = await import("../db/mongo.js")
    const database = await connect();
    await initAuth(database);

    http.createServer(async (message, response) => {
        response.setHeader("Access-Control-Allow-Origin", "*")
        response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization")
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        if (message.method === "OPTIONS") {
            response.writeHead(204);
            return response.end();
        }

        if (await handleAuth(message, response, database)) return

        response.writeHead(404, { "Content-Type": "application/json" })
        response.end(JSON.stringify({ error: "Not found." }))
    }).listen(PORT, () => console.log(`http://localhost:${PORT}`))
}

main().catch((error) => { console.error(error); process.exit(1); })