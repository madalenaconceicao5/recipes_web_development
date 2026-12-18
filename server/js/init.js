const { MongoClient } = require("mongodb")
const { hashPassword, initAuth } = require("./auth")

const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:3333"
const DB_NAME = "what2cook"
const DEMO_ACCOUNT = {
    email: "ana@example.com",
    password: "ana325",
}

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

        console.log(
            result.upsertedCount
                ? "Demo account created (ana@example.com)."
                : "Demo account already exists (ana@example.com).",
        )
    } finally {
        await mongo.close()
    }
}

main().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
