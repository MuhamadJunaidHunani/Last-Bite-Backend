const mongoose = require("mongoose");

const LocationSchema = new mongoose.Schema(
  {
    address: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    lat: Number,
    lng: Number,
  },
  { _id: false }
);

module.exports = LocationSchema;
