const mongoose = require("mongoose");

const getHealth = (req, res) => {
  const database = mongoose.connection.readyState === 1 ? "connected" : "disconnected";

  res.status(200).json({
    message: "Server is running.",
    data: { database },
  });
};

module.exports = getHealth;
