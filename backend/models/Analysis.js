const mongoose = require("mongoose");

const AnalysisSchema = new mongoose.Schema({
  text: { type: String, required: true },
  censoredText: { type: String, required: true },
  safetyScore: { type: Number, required: true },
  trustScore: { type: Number, required: true },
  confidenceScore: { type: Number, required: true },
  toxicWords: { type: [String], default: [] },
  hallucinations: { type: [String], default: [] },
  strictness: { type: Number, required: true },
  riskLevel: { type: String, required: true },
  explanation: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Analysis", AnalysisSchema);
