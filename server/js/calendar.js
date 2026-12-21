import { userFromRequest, readJson, send } from "./auth.js"

export async function handleCalendar(request, response, database, url) {
    const user = await userFromRequest(request, database)
    if (!user) return send(response, 401, { error: "Invalid session." })

    const calendar = database.collection("calendar")
    const userId = user._id

    if (request.method === "GET") {
        return send(response, 200, await calendar.find({ userId }).toArray())
    }

    if (request.method === "PUT") {
        const { date, mealId } = await readJson(request)
        const recipe = await database
            .collection("recipes")
            .findOne({ mealId: String(mealId) })
        if (!recipe) return send(response, 400, { error: "Invalid recipe." })

        const entry = {
            date: String(date),
            mealId: recipe.mealId,
            name: recipe.name,
        }
        await calendar.updateOne(
            { userId, ...entry },
            { $set: entry },
            { upsert: true },
        )
        return send(response, 200, entry)
    }

    if (request.method === "DELETE") {
        await calendar.deleteOne({
            userId,
            date: url.searchParams.get("date"),
            mealId: url.searchParams.get("mealId"),
        })
        return send(response, 200, { ok: true })
    }

    send(response, 405, { error: "Method not allowed." })
}
