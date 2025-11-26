const path = require("path");
const express = require("express");
const morgan = require("morgan");

const { buildStorage } = require("./storage");
const scoresRouter = require("./routes/scores");
const { loadEnv } = require("./utils/env");

loadEnv();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "0.0.0.0";

async function main() {
  const app = express();
  const storage = await buildStorage();

  app.set("trust proxy", true);
  app.use(express.json());
  app.use(morgan(process.env.LOG_LEVEL || "dev"));

  app.use(
    "/api/scores",
    scoresRouter({
      storage,
    })
  );

  app.use(express.static(path.join(__dirname, "..", "public")));

  app.use((req, res) => {
    res.sendFile(path.join(__dirname, "..", "public", "index.html"));
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  });

  return new Promise((resolve) => {
    const server = app.listen(PORT, HOST, () => {
      console.log(
        `${process.env.APP_NAME || "TetrisService"} listening on ${HOST}:${PORT}`
      );
      resolve(server);
    });
  });
}

main().catch((err) => {
  console.error("Failed to start server", err);
  process.exit(1);
});


