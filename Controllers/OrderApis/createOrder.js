const { randomInt } = require("crypto");
const ListingModel = require("../../Models/ListingModel");
const OrderModel = require("../../Models/OrderModel");
const UserModel = require("../../Models/UserModel");
const notify = require("../../Services/Notify");
const { releaseStock, moveOrder } = require("../../Services/Orders");
const { presentOrder, orderNumber } = require("../../Utils/Present");
const { distanceKm } = require("../../Utils/Distance");
const { RELEASED_STATUSES } = require("../../Utils/OrderStatus");
const withLock = require("../../Utils/Lock");

const money = (value) => Math.round(value * 100) / 100;

// The first listing this buyer would now hold more of than one person may take
const overLimit = async (buyer, listings, extra = () => 0) => {
  const orders = await OrderModel.find({ buyer, status: { $nin: RELEASED_STATUSES }, "items.listing": { $in: listings.map((listing) => listing._id) } });
  const held = (id) => orders.flatMap((order) => order.items).reduce((total, item) => total + (item.listing.equals(id) ? item.quantity : 0), 0);

  return listings.find((listing) => held(listing._id) + extra(listing) > listing.maxPerOrder);
};

const limitMessage = (listing) => ({ message: `Limit is ${listing.maxPerOrder} ${listing.unit} per person for ${listing.title}` });

const placeOrder = async (req, res) => {
  const { items, fulfillment, address, phone, note = "" } = req.body;
  const ids = items.map((item) => item.listing);
  if (new Set(ids).size !== ids.length) return res.status(400).json({ message: "Each item should appear only once" });

  const listings = await ListingModel.find({ _id: { $in: ids } });
  if (listings.length !== ids.length) return res.status(409).json({ message: "Something in your cart is no longer available" });
  if (listings.some((listing) => !listing.seller.equals(listings[0].seller))) return res.status(400).json({ message: "Order from one shop at a time" });

  const seller = await UserModel.findById(listings[0].seller);
  if (!seller?.business || seller.business.paused) return res.status(409).json({ message: "This shop is not taking orders right now" });

  let deliveryFee = 0;
  if (fulfillment === "delivery") {
    const { delivery } = seller.business;
    if (!delivery?.enabled || listings.some((listing) => !listing.delivery)) return res.status(400).json({ message: "Delivery is not available for this order" });
    const km = distanceKm(address, seller.location);
    if (km !== null && km > delivery.radiusKm) return res.status(400).json({ message: `This shop delivers within ${delivery.radiusKm} km` });
    deliveryFee = delivery.fee;
  }

  const wanted = (listing) => items.find((item) => listing._id.equals(item.listing)).quantity;
  const tooMany = await overLimit(req.userId, listings, wanted);
  if (tooMany) return res.status(409).json(limitMessage(tooMany));

  // Check and take each item in one step, so two people can never get the same food.
  // If one of them is gone, give the others back.
  const taken = [];
  for (const listing of listings) {
    const quantity = wanted(listing);
    const updated = await ListingModel.findOneAndUpdate(
      { _id: listing._id, status: "active", availableUntil: { $gt: new Date() }, remaining: { $gte: quantity } },
      { $inc: { remaining: -quantity } },
      { returnDocument: "after" }
    );

    if (!updated) {
      await releaseStock(taken);
      return res.status(409).json({ message: `Sorry, ${listing.title} just ran out or ended` });
    }

    const { title, category, photo, unit, price, originalPrice } = updated;
    taken.push({ listing: updated._id, title, category, photo, unit, quantity, price, originalPrice });
  }

  const subtotal = money(taken.reduce((total, item) => total + item.price * item.quantity, 0));
  const savings = money(taken.reduce((total, item) => total + Math.max((item.originalPrice ?? item.price) - item.price, 0) * item.quantity, 0));
  const status = seller.business.autoAccept ? "accepted" : "placed";
  const now = new Date();

  let order;
  try {
    order = await OrderModel.create({
      buyer: req.userId,
      seller: seller._id,
      items: taken,
      fulfillment,
      address,
      phone,
      note,
      subtotal,
      deliveryFee,
      total: money(subtotal + deliveryFee),
      savings,
      status,
      code: String(randomInt(1000, 10000)),
      readyFrom: new Date(Math.max(...listings.map((listing) => listing.availableFrom))),
      collectBy: new Date(Math.min(...listings.map((listing) => listing.availableUntil))),
      history: [{ status: "placed", at: now }, ...(status === "accepted" ? [{ status, at: now }] : [])],
    });
  } catch (error) {
    await releaseStock(taken);
    throw error;
  }

  // Two orders sent at the same moment could both have passed the limit check
  const doubled = await overLimit(req.userId, listings);
  if (doubled) {
    if (await moveOrder(order._id, [status], "cancelled", { reason: "Sent twice" })) await releaseStock(taken);
    return res.status(409).json(limitMessage(doubled));
  }

  await order.populate([
    { path: "buyer", select: "name" },
    { path: "seller", select: "business location" },
  ]);

  const summary = taken.map((item) => `${item.quantity} x ${item.title}`).join(", ");
  await notify(seller._id, status === "accepted" ? "New order" : "New order to confirm", `${order.buyer.name}: ${summary} (${fulfillment})`, `/seller/orders?open=${order._id}`);
  if (status === "accepted") await notify(req.userId, "Order confirmed", `${seller.business.name} has your order ${orderNumber(order)}.`, `/orders/${order._id}`);

  return res.status(201).json({ message: "Order placed", data: presentOrder(order, "buyer") });
};

// One order at a time per buyer, so pressing the button twice cannot order twice
const createOrder = (req, res) => withLock(req.userId, () => placeOrder(req, res));

module.exports = createOrder;
