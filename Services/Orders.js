const ListingModel = require("../Models/ListingModel");
const OrderModel = require("../Models/OrderModel");
const notify = require("./Notify");
const { orderNumber } = require("../Utils/Present");

// Gives the food back so someone else can have it
const releaseStock = (items) => Promise.all(items.map((item) => ListingModel.updateOne({ _id: item.listing }, { $inc: { remaining: item.quantity } })));

// Moves an order only if it is still in one of the `from` statuses, so nothing happens twice
const moveOrder = (id, from, status, extra = {}) =>
  OrderModel.findOneAndUpdate({ _id: id, status: { $in: from } }, { status, ...extra, $push: { history: { status, at: new Date() } } }, { returnDocument: "after" });

// Orders the seller never answered before the pickup time passed
const expireStale = async (filter) => {
  const stale = await OrderModel.find({ ...filter, status: "placed", collectBy: { $lt: new Date() } });

  for (const order of stale) {
    const expired = await moveOrder(order._id, ["placed"], "expired");
    if (!expired) continue;
    await releaseStock(expired.items);
    await notify(expired.buyer, "Order expired", `Order ${orderNumber(expired)} was not confirmed in time.`, `/orders/${expired._id}`);
  }
};

module.exports = { releaseStock, moveOrder, expireStale };
