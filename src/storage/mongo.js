const { MongoClient } = require("mongodb");

class MongoStore {
  constructor({ uri, dbName, collection }) {
    this.client = new MongoClient(uri);
    this.dbName = dbName;
    this.collectionName = collection;
  }

  async connect() {
    if (!this.client.topology?.isConnected()) {
      await this.client.connect();
    }
    this.collection = this.client.db(this.dbName).collection(this.collectionName);
    await this.collection.createIndex({ score: -1 });
  }

  async getTopScores(limit = 20) {
    return this.collection
      .find({})
      .sort({ score: -1 })
      .limit(limit)
      .toArray();
  }

  async saveScore(entry) {
    const payload = {
      ...entry,
      createdAt: new Date(),
    };
    await this.collection.insertOne(payload);
    return payload;
  }

  async close() {
    await this.client.close();
  }
}

module.exports = { MongoStore };


