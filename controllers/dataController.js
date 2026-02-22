const Insight = require("../models/Data");

// Get Intensity by Country
exports.getIntensityByCountry = async (req, res) => {
  try {
    const data = await Insight.aggregate([
      { $match: { country: { $ne: "" } } },
      {
        $group: {
          _id: "$country",
          avgIntensity: { $avg: "$intensity" }
        }
      },
      { $sort: { avgIntensity: -1 } }
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
