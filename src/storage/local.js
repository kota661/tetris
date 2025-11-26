const fs = require("fs");
const path = require("path");

class FileStore {
  constructor({ filePath }) {
    this.filePath = filePath;
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify([]));
    }
  }

  async getTopScores(limit = 20) {
    const data = JSON.parse(fs.readFileSync(this.filePath, "utf8"));
    return data
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  async saveScore(entry) {
    const payload = {
      ...entry,
      createdAt: new Date().toISOString(),
    };
    const data = JSON.parse(fs.readFileSync(this.filePath, "utf8"));
    data.push(payload);
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    return payload;
  }

  async close() {
    return Promise.resolve();
  }
}

module.exports = { FileStore };


