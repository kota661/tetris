const express = require("express");

module.exports = function scoresRouter({ storage }) {
  const router = express.Router();

  router.get("/", async (req, res, next) => {
    try {
      const limit = Number(req.query.limit) || 20;
      const scores = await storage.getTopScores(limit);
      res.json({ scores });
    } catch (err) {
      next(err);
    }
  });

  router.post("/", async (req, res, next) => {
    try {
      const { player, score } = req.body;
      if (!player || typeof score !== "number") {
        return res.status(400).json({ error: "player and numeric score required" });
      }
      const entry = await storage.saveScore({
        player: player.slice(0, 24),
        score,
      });
      res.status(201).json(entry);
    } catch (err) {
      next(err);
    }
  });

  return router;
};


