const OrderModel = require("../../Models/OrderModel");
const ListingModel = require("../../Models/ListingModel");
const { ROLES } = require("../../Utils/Roles");
const { OPEN_STATUSES } = require("../../Utils/OrderStatus");

const sum = (values) => Math.round(values.reduce((total, value) => total + (value || 0), 0) * 100) / 100;
const quantityOf = (order, filter = () => true) => sum(order.items.filter(filter).map((item) => item.quantity));

// The good this account has done, counted from completed orders only
const getStats = async (req, res) => {
  const role = req.userRole === ROLES.SELLER ? "seller" : "buyer";
  const orders = await OrderModel.find({ [role]: req.userId, status: "completed" });

  const data = {
    orders: orders.length,
    meals: sum(orders.map((order) => quantityOf(order))),
  };

  if (role === "buyer") {
    data.saved = sum(orders.map((order) => order.savings));
  } else {
    data.earned = sum(orders.map((order) => order.total));
    data.donated = sum(orders.map((order) => quantityOf(order, (item) => item.price === 0)));
    data.live = await ListingModel.countDocuments({ seller: req.userId, status: "active", remaining: { $gt: 0 }, availableUntil: { $gt: new Date() } });
    data.open = await OrderModel.countDocuments({ seller: req.userId, status: { $in: OPEN_STATUSES } });
  }

  return res.status(200).json({ message: "Fetched successfully", data });
};

module.exports = getStats;
