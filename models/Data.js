const mongoose = require("mongoose");

const dataSchema = new mongoose.Schema({
  end_year: { type: String },
  intensity: { type: Number, default: 0 },       // numeric
  sector: { type: String, default: "Unknown" }, // default for empty
  topic: { type: String },
  insight: { type: String },
  url: { type: String },
  region: { type: String },
  start_year: { type: String },
  impact: { type: String },
  added: { type: String },
  published: { type: String },
  country: { type: String },
  relevance: { type: Number, default: 0 },      // numeric
  pestle: { type: String },
  source: { type: String },
  title: { type: String },
  likelihood: { type: Number, default: 0 }      // numeric
});

module.exports = mongoose.model("Data", dataSchema);
