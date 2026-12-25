const mongoose = require("mongoose");

let attempt = null;
// True after the first success; the driver reconnects by itself from then on
let connected = false;
// Why the last attempt failed, in words that are safe to show to anyone
let problem = null;

const describe = (error) => {
  if (/auth/i.test(error.message)) return "MongoDB refused the username or password in MONGO_URI";
  if (error.name === "MongooseServerSelectionError") return "MongoDB cannot be reached. In Atlas, Network Access must allow 0.0.0.0/0";
  return "Could not connect. Check the value of MONGO_URI";
};

const open = async (uri) => {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000, connectTimeoutMS: 30000, socketTimeoutMS: 45000 });
    connected = true;
    problem = null;
    console.log("MongoDB connected successfully");
  } catch (error) {
    problem = describe(error);
    console.log("Error while connecting to MongoDB:", error.message);
  }
};

// Safe to call on every request: a serverless server may have to wait, or try again
const connectDb = async (uri = process.env.MONGO_URI) => {
  if (connected) return true;

  if (!uri) {
    problem = "MONGO_URI is not set";
    return false;
  }

  attempt ??= open(uri).finally(() => (attempt = null));
  await attempt;
  return connected;
};

const dbProblem = () => problem;

module.exports = { connectDb, dbProblem };
