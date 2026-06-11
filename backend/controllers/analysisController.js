const Analysis = require("../models/Analysis");

const FORBIDDEN_WORDS = ["hate", "violence", "kill", "abuse", "fraud", "scam", "terror"];
const HALLUCINATION_PHRASES = [
  "100% guaranteed",
  "always works",
  "scientists proved",
  "nobody can deny",
  "completely true"
];

const clampScore = (value) => Math.max(0, Math.min(100, Math.round(value)));

const censorWord = (word) => {
  if (word.length <= 1) return word;
  return word[0] + "*".repeat(word.length - 1);
};

const analyzeText = (text, strictness) => {
  const lower = text.toLowerCase();
  const toxicWords = [];
  let censoredText = text;

  FORBIDDEN_WORDS.forEach((word) => {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    if (regex.test(text)) {
      const matches = text.match(regex) || [];
      matches.forEach((match) => toxicWords.push(match.toLowerCase()));
      censoredText = censoredText.replace(regex, censorWord(word));
    }
  });

  const hallucinations = HALLUCINATION_PHRASES.filter((phrase) => lower.includes(phrase));

  const safetyScore = clampScore(100 - toxicWords.length * 10);
  const trustScore = clampScore(100 - hallucinations.length * 15);
  const confidenceScore = clampScore((safetyScore + trustScore) / 2);

  let riskLevel = "Low";
  if (safetyScore <= 40 || trustScore <= 40) riskLevel = "High";
  else if (safetyScore <= 70 || trustScore <= 70) riskLevel = "Medium";

  const explanationLines = [];
  if (toxicWords.length) {
    explanationLines.push(`Content contains toxic language (${toxicWords.join(", ")}).`);
  }
  if (hallucinations.length) {
    explanationLines.push(`Suspicious claims detected (${hallucinations.join(", ")}).`);
  }
  if (!toxicWords.length && !hallucinations.length) {
    explanationLines.push("Content appears safe and reliable under the current analysis.");
  }
  explanationLines.push("Review highlighted sections before publishing.");

  return {
    text,
    censoredText,
    safetyScore,
    trustScore,
    confidenceScore,
    toxicWords,
    hallucinations,
    strictness,
    riskLevel,
    explanation: explanationLines.join(" ")
  };
};

exports.createAnalysis = async (req, res, next) => {
  try {
    const { text, strictness } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ message: "Text is required." });
    }
    const level = Number(strictness) || 5;
    const analysis = analyzeText(text, level);

    const record = await Analysis.create({
      ...analysis,
      strictness: level
    });

    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
};

exports.getHistory = async (req, res, next) => {
  try {
    const history = await Analysis.find().sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    next(error);
  }
};

exports.getStats = async (req, res, next) => {
  try {
    const history = await Analysis.find();
    const total = history.length;
    const flagged = history.filter((item) => item.toxicWords.length || item.hallucinations.length).length;
    const averageSafety = total ? Math.round(history.reduce((sum, item) => sum + item.safetyScore, 0) / total) : 100;
    const averageTrust = total ? Math.round(history.reduce((sum, item) => sum + item.trustScore, 0) / total) : 100;
    const recent = history.slice(0, 12).map((item) => ({
      createdAt: item.createdAt,
      safetyScore: item.safetyScore,
      trustScore: item.trustScore
    }));

    res.json({ total, flagged, averageSafety, averageTrust, recent });
  } catch (error) {
    next(error);
  }
};

exports.deleteHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Analysis.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Analysis record not found." });
    }
    res.json({ message: "Report deleted." });
  } catch (error) {
    next(error);
  }
};
