import http from "http";
import { readFile } from "node:fs/promises";
import { connect } from "../db/mongo.js";
import { initAuth, handleAuth } from "./auth.js";
import { handleCalendar } from "./calendar.js";

const PORT = process.env.PORT || 3000;

const routes = {
    "GET /api/ingredients": (url, database) =>
        database.collection("recipes").distinct("ingredients.name"),

    "GET /api/ingredient-categories": async () =>
        JSON.parse(await readFile(
            new URL("../db/api/ingredients_categories.json", import.meta.url),
            "utf8"
        )),

    "GET /api/recipes": (url, database) => {
        const wanted = (url.searchParams.get("ingredients") ?? "")
            .split(",").map((name) => name.trim().toLowerCase()).filter(Boolean);
        const filter = wanted.length > 0 ? { "ingredients.name": { $all: wanted } } : {};

        return database.collection("recipes")
            .find(filter, { projection: { _id: 0 } })
            .sort({ name: 1 })
            .toArray();
    },
};

function send(response, status, body) {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(body));
}

async function main() {
    const database = await connect();
    await initAuth(database);

    http.createServer(async (message, response) => {
        response.setHeader("Access-Control-Allow-Origin", "*")
        response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization")
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")

        if (message.method === "OPTIONS") {
            response.writeHead(204);
            return response.end();
        }

        if (await handleAuth(message, response, database)) return

        const url = new URL(message.url, `http://${message.headers.host}`);
        try {
            if (url.pathname === "/api/calendar") {
                return await handleCalendar(message, response, database, url);
            }

            const handler = routes[`${message.method} ${url.pathname}`];
            if (!handler) return send(response, 404, { error: "Not found." });
            send(response, 200, await handler(url, database));
        } catch (error) {
            console.error(error);
            send(response, 500, { error: "Server error." });
        }
    }).listen(PORT, () => console.log(`http://localhost:${PORT}`))
}

main().catch((error) => { console.error(error); process.exit(1); })
