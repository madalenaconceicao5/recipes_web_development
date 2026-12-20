const { MongoClient } = require("mongodb")
const { hashPassword, initAuth } = require("./auth")

const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:3333"
const DB_NAME = "what2cook"
const DEMO_ACCOUNT = {
    email: "what2cook@example.com",
    password: "what2cook",
}

const RECIPESAGE_EMAIL = process.env.RECIPESAGE_EMAIL
const RECIPESAGE_PASSWORD = process.env.RECIPESAGE_PASSWORD

async function main() {
    const mongo = new MongoClient(MONGO_URL)

    try {
        await mongo.connect()

        const database = mongo.db(DB_NAME)
        await initAuth(database)
        const result = await database.collection("account").updateOne(
            { email: DEMO_ACCOUNT.email },
            {
                $setOnInsert: {
                    email: DEMO_ACCOUNT.email,
                    password: hashPassword(DEMO_ACCOUNT.password),
                },
            },
            { upsert: true },
        )

        if (RECIPESAGE_EMAIL && RECIPESAGE_PASSWORD) {
            const { loadRecipes } = await import("../db/api/utils.js")
            const recipes = await loadRecipes(RECIPESAGE_EMAIL, RECIPESAGE_PASSWORD)

            const recipesCol = database.collection("recipes")
            await recipesCol.deleteMany({})
            if (recipes.length > 0) {
                await recipesCol.insertMany(recipes)
            }
        }

    } finally {
        await mongo.close()
    }
}

main().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
