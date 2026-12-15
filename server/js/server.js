// Servidor mínimo só para testares a autenticação.
// Se outra pessoa tem o server principal, usa apenas o ./auth.js dele.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");
const { initAuth, handleAuth } = require("./auth");

const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017";
const CLIENT_DIR = path.join(__dirname, "..", "..", "client");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json" };

async function main() {
    const mongo = await MongoClient.connect(MONGO_URL);
    const db = mongo.db("what2cook");
    await initAuth(db);

    http.createServer(async (req, res) => {
        // CORS (necessário quando a app Electron abre via file://)
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }

        if (await handleAuth(req, res, db)) return;

        // Ficheiros estáticos; qualquer caminho desconhecido devolve index.html
        // (necessário para URLs de histórico na versão web).
        const pathname = decodeURIComponent(new URL(req.url, "http://x").pathname);
        let file = path.join(CLIENT_DIR, pathname);
        if (!file.startsWith(CLIENT_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
            file = path.join(CLIENT_DIR, "index.html");
        }
        fs.readFile(file, (err, content) => {
            if (err) { res.writeHead(404); return res.end("Not found"); }
            res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
            res.end(content);
        });
    }).listen(PORT, () => console.log(`http://localhost:${PORT}`));
}

main().catch((err) => { console.error(err); process.exit(1); });