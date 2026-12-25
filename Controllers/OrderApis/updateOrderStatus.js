const OrderModel = require("../../Models/OrderModel");
const notify = require("../../Services/Notify");
const { moveOrder, releaseStock } = require("../../Services/Orders");
const { presentOrder, orderNumber } = require("../../Utils/Present");
const { TRANSITIONS, RELEASED_STATUSES } = require("../../Utils/OrderStatus");

// What the other side is told
const messages = {
  accepted: ["Order confirmed", (order, shop) => `${shop} confirmed your order ${orderNumber(order)}.`],
  rejected: ["Order declined", (order, shop) => `${shop} could not take order ${orderNumber(order)}.${order.reason ? ` ${order.reason}` : ""}`],
  ready: ["Ready for pickup", (order, shop) => `Your order ${orderNumber(order)} is ready at ${shop}.`],
  on_the_way: ["On the way", (order, shop) => `${shop} is bringing your order ${orderNumber(order)}.`],
  completed: ["Enjoy your food", (order, shop) => `How was your order from ${shop}? Tap to rate it.`],
  cancelled: ["Order cancelled", (order, shop) => `Order ${orderNumber(order)} with ${shop} was cancelled.${order.reason ? ` ${order.reason}` : ""}`],
};

const updateOrderStatus = async (req, res) => {
  const { status, code, reason } = req.body;
  const role = req.userRole === "seller" ? "seller" : "buyer";

  const order = await OrderModel.findOne({ _id: req.params.id, [role]: req.userId });
  if (!order) return res.status(404).json({ message: "Order not found" });

  const from = TRANSITIONS[role][status];
  const wrongWay = (status === "ready" && order.fulfillment === "delivery") || (status === "on_the_way" && order.fulfillment === "pickup");
  if (!from?.includes(order.status) || wrongWay) {
    return res.status(409).json({ message: "This order can no longer be changed that way" });
  }

  // Proof that the right person has the food
  if (status === "completed" && code !== order.code) {
    return res.status(400).json({ message: "That code does not match. Ask the customer for their code." });
  }

  const moved = await moveOrder(order._id, from, status, reason ? { reason } : {});
  if (!moved) return res.status(409).json({ message: "This order has just changed. Please look again." });

  if (RELEASED_STATUSES.includes(status)) await releaseStock(moved.items);

  await moved.populate([
    { path: "buyer", select: "name" },
    { path: "seller", select: "business location" },
  ]);

  if (role === "buyer") {
    await notify(moved.seller._id, "Order cancelled", `${moved.buyer.name} cancelled order ${orderNumber(moved)}.`, `/seller/orders?open=${moved._id}`);
  } else {
    const [title, body] = messages[status];
    await notify(moved.buyer._id, title, body(moved, moved.seller.business.name), `/orders/${moved._id}`);
  }

  return res.status(200).json({ message: status === "completed" ? "Order completed" : "Order updated", data: presentOrder(moved, role) });
};

module.exports = updateOrderStatus;
