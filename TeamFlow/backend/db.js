const mongoose = require("mongoose");

const connectDB = async () => {
  const DB_URI = process.env.MONGO_URI;
  if (!DB_URI) {
    throw new Error("DB URL is missing. Add URI to your .env file.");
  }
  const connection = await mongoose.connect(DB_URI);
  console.log("MongoDB connected successfully");
  return connection;
};

module.exports = connectDB;
