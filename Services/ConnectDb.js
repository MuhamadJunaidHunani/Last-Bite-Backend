const mongoose = require("mongoose");

const connectDb = async (uri) => {
  if (!uri) {
    console.log("MONGO_URI is not set, skipping database connection");
    return;
  }

  try {
    await mongoose.connect(uri, {
      connectTimeoutMS: 30000,
      socketTimeoutMS: 45000,
    });
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.log("Error while connecting to MongoDB:", error.message);
  }
};

module.exports = connectDb;
