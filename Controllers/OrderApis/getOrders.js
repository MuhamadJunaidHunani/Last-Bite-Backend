const OrderModel = require("../../Models/OrderModel");
const { expireStale } = require("../../Services/Orders");
const { presentOrder } = require("../../Utils/Present");

const populate = [
  { path: "buyer", select: "name" },
  { path: "seller", select: "business location" },
];

// Buyers get the orders they placed, sellers the orders they received
const getOrders = async (req, res) => {
  const filter = { [req.userRole === "seller" ? "seller" : "buyer"]: req.userId };
  await expireStale(filter);

  const orders = await OrderModel.find(filter).populate(populate).sort({ createdAt: -1 }).limit(100);
  const data = orders.filter((order) => order.buyer && order.seller?.business).map((order) => presentOrder(order, req.userRole));

  return res.status(200).json({ message: "Fetched successfully", data });
};

module.exports = getOrders;
