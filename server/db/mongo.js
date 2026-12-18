import mongodb from 'mongodb'
import auth from '../js/auth.js'

const DB = 'what2cook'
let client = null

export async function connect() {
    if (!client) {
        const newClient = new mongodb.MongoClient('mongodb://localhost:3333')
        await newClient.connect()
        client = newClient
        console.log('Connect to MongoDB')
    }
    return client.database(DB)
}

export function getDb() {
    if (!client) throw new Error('The database is not connected')
    return client.database(DB)
}

export async function close() {
    await client?.close()
    client = null
}

export async function populate() {
    const database = getDb()

    const accounts = database.collection('account')
    await accounts.deleteMany({})
    await accounts.insertOne({
        email: 'ana@example.com',
        password: await auth.hashPassword('ana325'),
    })
    return 1
}