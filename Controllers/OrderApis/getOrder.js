const OrderModel = require("../../Models/OrderModel");
const { expireStale } = require("../../Services/Orders");
const { presentOrder } = require("../../Utils/Present");

const getOrder = async (req, res) => {
  const filter = { _id: req.params.id, [req.userRole === "seller" ? "seller" : "buyer"]: req.userId };
  await expireStale(filter);

  const order = await OrderModel.findOne(filter).populate([
    { path: "buyer", select: "name" },
    { path: "seller", select: "business location" },
  ]);

  if (!order?.buyer || !order.seller?.business) {
    return res.status(404).json({ message: "Order not found" });
  }

  return res.status(200).json({ message: "Fetched successfully", data: presentOrder(order, req.userRole) });
};

module.exports = getOrder;
