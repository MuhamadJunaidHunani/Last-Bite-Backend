const mongoose = require("mongoose");
const LocationSchema = require("./LocationSchema");
const { ROLES } = require("../Utils/Roles");
const { BUSINESS_TYPES } = require("../Utils/Constants");

// An imgbb link, or the id of a picture kept in the database
const image = { type: String };

// Only sellers have this
const BusinessSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: BUSINESS_TYPES, required: true },
    description: { type: String, trim: true, default: "" },
    phone: { type: String, required: true, trim: true },
    logo: image,
    cover: image,
    hours: { open: String, close: String },
    delivery: {
      enabled: { type: Boolean, default: false },
      fee: { type: Number, default: 0 },
      radiusKm: { type: Number, default: 5 },
    },
    // Confirm orders without asking the seller
    autoAccept: { type: Boolean, default: true },
    // Temporarily not taking orders
    paused: { type: Boolean, default: false },
    pickupNote: { type: String, trim: true, default: "" },
    ratingSum: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    // The person's own name, for buyers and sellers
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: Object.values(ROLES), required: true },
    phone: { type: String, trim: true },
    location: LocationSchema,
    business: BusinessSchema,
    // Buyers
    preferences: { diet: [String], categories: [String] },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
    // Sample data added by scripts/seed.js
    isDemo: Boolean,
  },
  { timestamps: true }
);

// Never send the password hash in a response
UserSchema.set("toJSON", {
  transform: (doc, result) => {
    delete result.password;
    return result;
  },
});

const UserModel = mongoose.model("user", UserSchema);
module.exports = UserModel;
