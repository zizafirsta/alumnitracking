const mongoose = require("mongoose");

const alumniSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  nim: String,
  year: Number,
  graduationDate: String,
  faculty: String,
  program: String,

  // tambahan (next task)
  email: String,
  phone: String,
  linkedin: String,
  instagram: String,
  facebook: String,
  tiktok: String,

  company: String,
  companyAddress: String,
  position: String,
  type: String, // PNS / Swasta / Wirausaha

  companySocial: String
}, {
  timestamps: true
});

module.exports = mongoose.model("Alumni", alumniSchema);