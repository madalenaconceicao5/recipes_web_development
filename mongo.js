const mongodb = require('mongodb')
const client = new mongodb.MongoClient('mongo:blabla')

async function main() {
    await client.connect()
    console.log()

    const users = client.db('project').collection('users')
    await users.deleteMany({})
    await users.insertMany(
        { email: , password } //
    )

    const users = client.db('project').collection('users')
    await users.deleteMany({})
    await users.insertMany(
        //colocar coisas
    )

    //exemplo console.log(await NavigationDestination.findOne( {owner: Watson}))
} finally {
    await client.close()
}