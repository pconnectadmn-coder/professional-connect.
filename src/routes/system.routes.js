const express = require("express");
const router = express.Router();

// Health API
router.get("/health", (req, res) => {
  res.json({
    status: "UP",
    service: "Professional Connect Backend",
    timestamp: new Date().toISOString()
  });
});

// App info API
router.get("/info", (req, res) => {
  res.json({
    appName: "Professional Connect",
    environment: "development",
    owner: "Professional Connect Team"
  });
});

// Version API
router.get("/version", (req, res) => {
  res.json({
    version: "1.0.0",
    releaseDate: "2026-02-02"
  });
});

module.exports = router;
