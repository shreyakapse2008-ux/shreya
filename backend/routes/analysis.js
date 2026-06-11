const express = require("express");
const router = express.Router();
const analysisController = require("../controllers/analysisController");

router.post("/analyze", analysisController.createAnalysis);
router.get("/history", analysisController.getHistory);
router.get("/stats", analysisController.getStats);
router.delete("/history/:id", analysisController.deleteHistory);

module.exports = router;
