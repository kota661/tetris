const { FileStore } = require("./local");
const { MongoStore } = require("./mongo");

async function buildStorage() {
  if (process.env.MONGODB_URI) {
    const store = new MongoStore({
      uri: process.env.MONGODB_URI,
      dbName: process.env.MONGODB_DB || "tetris",
      collection: process.env.MONGODB_COLLECTION || "scores",
    });
    await store.connect();
    return store;
  }
  return new FileStore({
    filePath: process.env.FILE_DB_PATH || "./data/scores.json",
  });
}

module.exports = { buildStorage };


