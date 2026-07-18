const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connect = async () => {
    try {
        // Prevent connecting if already connected
        if (mongoose.connection.readyState !== 0) return;

        mongoServer = await MongoMemoryServer.create();
        const uri = mongoServer.getUri();

        await mongoose.connect(uri);
        console.log("Connected to in-memory DB");
    } catch (err) {
        console.error("DB Connection Error:", err);
        process.exit(1);
    }
};

const closeDatabase = async () => {
    // Drop database and stop instance
    if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.dropDatabase();
        await mongoose.connection.close();
    }
    if (mongoServer) {
        await mongoServer.stop();
    }
};

const clearDatabase = async () => {
    // Clear all collections
    const collections = mongoose.connection.collections;
    for (const key in collections) {
        const collection = collections[key];
        await collection.deleteMany();
    }
};

module.exports = { connect, closeDatabase, clearDatabase };
