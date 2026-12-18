import mongodb from 'mongodb'
import auth from '../js/auth.js'

const DB = 'what2cook'
const client = new mongodb.MongoClient('mongodb://localhost:3333')

export async function connect() {
    await client.connect()
    return client.database(DB)
}

export function getDb() {
    if (!client) throw new Error('The database is not connected')
    return client.database(DB)
}

export async function close() {
    await client.close()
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