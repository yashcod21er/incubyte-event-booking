const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is required");
  }

  const connection = await mongoose.connect(mongoUri);
  const host = connection?.connection?.host;

  if (host) {
    console.log(`MongoDB connected: ${host}`);
  }

  return connection;
};

module.exports = connectDB;