import { connect, close } from "../db/mongo.js"
import { loadRecipes } from "../db/api/utils.js"
import { hashPassword, initAuth } from "./auth.js"

const DEMO_ACCOUNT = {
    email: "what2cook@example.com",
    password: "what2cook",
}

async function main() {
    try {
        const database = await connect()
        await initAuth(database)
        await database.collection("account").updateOne(
            { email: DEMO_ACCOUNT.email },
            {
                $setOnInsert: {
                    email: DEMO_ACCOUNT.email,
                    password: hashPassword(DEMO_ACCOUNT.password),
                },
            },
            { upsert: true },
        )
        console.log("Demo account ready.")

        const recipes = await loadRecipes()
        const collection = database.collection("recipes")
        await collection.deleteMany({})
        if (recipes.length > 0) await collection.insertMany(recipes)
        console.log(`${recipes.length} recipes loaded from TheMealDB.`)
    } finally {
        await close()
    }
}

main().catch((error) => {
    console.error(error)
    process.exitCode = 1
})