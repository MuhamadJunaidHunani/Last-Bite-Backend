const mongoose = require("mongoose");
const { dbProblem } = require("../../Services/ConnectDb");

const getHealth = (req, res) => {
  const database = mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  // Names only, never values: tells whoever deploys what still needs setting
  const missing = ["MONGO_URI", "JWT_SECRET"].filter((name) => !process.env[name]);

  res.status(200).json({
    message: "Server is running.",
    data: {
      database,
      pictures: process.env.IMAGE_BB_API_KEY ? "imgbb" : "database",
      ...(database === "disconnected" && dbProblem() && { problem: dbProblem() }),
      ...(missing.length > 0 && { missing }),
    },
  });
};

module.exports = getHealth;
