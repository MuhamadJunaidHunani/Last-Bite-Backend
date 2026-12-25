const OrderModel = require("../../Models/OrderModel");
const UserModel = require("../../Models/UserModel");
const notify = require("../../Services/Notify");

const rateOrder = async (req, res) => {
  const { stars, comment = "" } = req.body;

  // Matches only once, so a shop cannot be rated twice for one order
  const order = await OrderModel.findOneAndUpdate(
    { _id: req.params.id, buyer: req.userId, status: "completed", "rating.stars": { $exists: false } },
    { rating: { stars, comment, at: new Date() } },
    { returnDocument: "after" }
  );

  if (!order) return res.status(409).json({ message: "This order cannot be rated" });

  await UserModel.updateOne({ _id: order.seller }, { $inc: { "business.ratingSum": stars, "business.ratingCount": 1 } });
  await notify(order.seller, "New rating", `${stars} star${stars === 1 ? "" : "s"}${comment ? `: ${comment}` : ""}`, `/seller/orders?open=${order._id}`);

  return res.status(200).json({ message: "Thank you for your rating" });
};

module.exports = rateOrder;
