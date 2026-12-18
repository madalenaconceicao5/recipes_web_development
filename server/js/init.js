import { connect, populate, close } from '../db/mongo.js'

try {
    await connect()
    const accounts = await populate()
    console.log(`${accounts} demo account created`)
} finally {
    await close()
}
