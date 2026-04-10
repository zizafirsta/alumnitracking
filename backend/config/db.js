const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect("mongodb+srv://firstadewi14_db_user:Fd3201zz%40@cluster0.0bj8pyp.mongodb.net/?appName=Cluster0");

    console.log("MongoDB Connected 🚀");
  } catch (error) {
    console.error("MongoDB Error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;