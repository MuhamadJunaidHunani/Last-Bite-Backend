const mongoose = require("mongoose");
const LocationSchema = require("./LocationSchema");
const { STATUSES } = require("../Utils/OrderStatus");

const ObjectId = mongoose.Schema.Types.ObjectId;

// A copy of the listing at the time of ordering, so later edits do not change old orders
const ItemSchema = new mongoose.Schema(
  {
    listing: { type: ObjectId, ref: "listing", required: true },
    title: String,
    category: String,
    photo: ObjectId,
    unit: String,
    quantity: { type: Number, required: true, min: 1 },
    price: Number,
    originalPrice: Number,
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    buyer: { type: ObjectId, ref: "user", required: true },
    seller: { type: ObjectId, ref: "user", required: true },
    items: [ItemSchema],
    fulfillment: { type: String, enum: ["pickup", "delivery"], required: true },
    address: LocationSchema,
    phone: { type: String, required: true },
    note: String,
    subtotal: Number,
    deliveryFee: Number,
    total: Number,
    savings: Number,
    payment: { type: String, default: "cash" },
    status: { type: String, enum: STATUSES, required: true },
    // The buyer shows this; the seller types it in to finish the order
    code: { type: String, required: true },
    readyFrom: Date,
    collectBy: Date,
    history: [{ _id: false, status: String, at: Date }],
    reason: String,
    rating: { stars: Number, comment: String, at: Date },
    isDemo: Boolean,
  },
  { timestamps: true }
);

OrderSchema.index({ buyer: 1, createdAt: -1 });
OrderSchema.index({ seller: 1, createdAt: -1 });

const OrderModel = mongoose.model("order", OrderSchema);
module.exports = OrderModel;
