import mongodb from 'mongodb'

const DB = 'what2cook'
const client = new mongodb.MongoClient('mongodb://localhost:3333')

export async function connect() {
    await client.connect()
    return client.db(DB)
}

export async function close() {
    await client.close()
}