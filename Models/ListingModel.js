const mongoose = require("mongoose");
const LocationSchema = require("./LocationSchema");
const { BUSINESS_TYPES, FOOD_CATEGORIES, FOOD_TAGS, UNITS, REASONS } = require("../Utils/Constants");

const ListingSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    sellerType: { type: String, enum: BUSINESS_TYPES, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    category: { type: String, enum: Object.keys(FOOD_CATEGORIES), required: true },
    // The form insists on a reason; not required here, so posts made before it existed stay valid
    reason: { type: String, enum: Object.keys(REASONS) },
    reasonNote: { type: String, trim: true },
    // An imgbb link, or the id of a picture kept in the database
    photo: { type: String },
    tags: [{ type: String, enum: FOOD_TAGS }],
    unit: { type: String, enum: UNITS, required: true },
    quantity: { type: Number, required: true, min: 0 },
    remaining: { type: Number, required: true, min: 0 },
    maxPerOrder: { type: Number, required: true, min: 1 },
    mode: { type: String, enum: ["donate", "sell"], required: true },
    price: { type: Number, default: 0, min: 0 },
    originalPrice: Number,
    availableFrom: { type: Date, required: true },
    availableUntil: { type: Date, required: true },
    bestBefore: Date,
    preparedAt: Date,
    storageNote: { type: String, trim: true },
    pickupNote: { type: String, trim: true },
    delivery: { type: Boolean, default: false },
    location: { type: LocationSchema, required: true },
    status: { type: String, enum: ["active", "closed"], default: "active" },
    isDemo: Boolean,
  },
  { timestamps: true }
);

ListingSchema.index({ status: 1, availableUntil: 1 });
ListingSchema.index({ seller: 1, createdAt: -1 });

const ListingModel = mongoose.model("listing", ListingSchema);
module.exports = ListingModel;
