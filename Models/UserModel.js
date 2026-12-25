const mongoose = require("mongoose");
const LocationSchema = require("./LocationSchema");
const { ROLES } = require("../Utils/Roles");
const { BUSINESS_TYPES } = require("../Utils/Constants");

const image = { type: String };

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
    autoAccept: { type: Boolean, default: true },
    paused: { type: Boolean, default: false },
    pickupNote: { type: String, trim: true, default: "" },
    ratingSum: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: Object.values(ROLES), required: true },
    phone: { type: String, trim: true },
    location: LocationSchema,
    business: BusinessSchema,
    preferences: { diet: [String], categories: [String] },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
    isDemo: Boolean,
  },
  { timestamps: true }
);

UserSchema.set("toJSON", {
  transform: (doc, result) => {
    delete result.password;
    return result;
  },
});

const UserModel = mongoose.model("user", UserSchema);
module.exports = UserModel;
