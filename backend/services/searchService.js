const Alumni = require("../models/Alumni");

async function searchCandidates(profile) {
  try {
    const keywords = profile.variations;

    const results = await Alumni.find({
      name: {
        $regex: keywords.join("|"),
        $options: "i"
      }
    }).limit(20); // 🔥 batasi biar cepat

    return results;

  } catch (error) {
    console.error("SEARCH ERROR:", error);
    return [];
  }
}

module.exports = { searchCandidates };