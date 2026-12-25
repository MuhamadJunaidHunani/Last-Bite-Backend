const ListingModel = require("../Models/ListingModel");
const OrderModel = require("../Models/OrderModel");
const notify = require("./Notify");
const { orderNumber } = require("../Utils/Present");

const releaseStock = (items) => Promise.all(items.map((item) => ListingModel.updateOne({ _id: item.listing }, { $inc: { remaining: item.quantity } })));

const moveOrder = (id, from, status, extra = {}) =>
  OrderModel.findOneAndUpdate({ _id: id, status: { $in: from } }, { status, ...extra, $push: { history: { status, at: new Date() } } }, { returnDocument: "after" });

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
