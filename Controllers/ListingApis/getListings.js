const ListingModel = require("../../Models/ListingModel");
const UserModel = require("../../Models/UserModel");
const OrderModel = require("../../Models/OrderModel");
const { presentListing } = require("../../Utils/Present");
const { recommendScore } = require("../../Utils/Ranking");
const { FOOD_CATEGORIES, REASONS } = require("../../Utils/Constants");

// "Near you" unless the buyer asks for another distance
const DEFAULT_KM = 50;
const FAR = Number.MAX_SAFE_INTEGER;

const sorters = {
  nearest: (a, b) => (a.distanceKm ?? FAR) - (b.distanceKm ?? FAR),
  ending: (a, b) => a.availableUntil - b.availableUntil,
  price: (a, b) => a.price - b.price,
  discount: (a, b) => b.discount - a.discount,
  rating: (a, b) => (b.seller.rating ?? 0) - (a.seller.rating ?? 0),
  newest: (a, b) => b.createdAt - a.createdAt,
};

// What this buyer tends to like, used by the "Recommended" order
const tasteOf = async (viewer) => {
  const past = await OrderModel.find({ buyer: viewer._id }).select("items.category").sort({ createdAt: -1 }).limit(20);
  return {
    favorites: new Set((viewer.favorites ?? []).map(String)),
    tastes: new Set([...(viewer.preferences?.categories ?? []), ...past.flatMap((order) => order.items.map((item) => item.category))]),
  };
};

// Food that can still be ordered, with the buyer's filters
const getListings = async (req, res) => {
  const { q, category, reason, sellerType, mode, maxPrice, minDiscount, diet, avoid, delivery, maxKm, endsWithin, minQuantity = 1, sort } = req.filters;
  const now = Date.now();

  const query = { status: "active", remaining: { $gte: minQuantity }, availableUntil: { $gt: new Date(now) } };
  if (endsWithin) query.availableUntil.$lte = new Date(now + endsWithin * 60000);
  if (category?.length) query.category = { $in: category };
  if (reason?.length) query.reason = { $in: reason };
  if (sellerType?.length) query.sellerType = { $in: sellerType };
  if (mode) query.mode = mode;
  if (maxPrice !== undefined) query.price = { $lte: maxPrice };
  if (diet?.length || avoid?.length) query.tags = { ...(diet?.length && { $all: diet }), ...(avoid?.length && { $nin: avoid }) };
  if (delivery) query.delivery = true;

  const viewer = await UserModel.findById(req.userId);
  if (!viewer) return res.status(401).json({ message: "Account not found. Please login again." });

  const listings = await ListingModel.find(query).populate("seller", "business location").sort({ createdAt: -1 }).limit(400);
  let items = listings.filter((listing) => listing.seller?.business && !listing.seller.business.paused).map((listing) => presentListing(listing, viewer.location));

  const radius = maxKm ?? (viewer.location?.lat != null ? DEFAULT_KM : null);
  if (radius) items = items.filter((item) => item.distanceKm === null || item.distanceKm <= radius);
  if (delivery) items = items.filter((item) => item.delivery);
  if (minDiscount) items = items.filter((item) => item.discount >= minDiscount);
  if (q) {
    const words = q.toLowerCase().split(/\s+/);
    items = items.filter((item) => {
      const text = `${item.title} ${item.description} ${item.seller.name} ${item.seller.city} ${FOOD_CATEGORIES[item.category]} ${REASONS[item.reason] ?? ""} ${item.reasonNote ?? ""}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }

  const city = viewer.location?.city?.toLowerCase();
  if (sort === "recommended") {
    const taste = await tasteOf(viewer);
    // Without coordinates, food from the buyer's own city goes first
    const score = (item) => recommendScore(item, taste, now) + (viewer.location?.lat == null && item.seller.city?.toLowerCase() === city ? 1 : 0);
    items = items
      .map((item) => [score(item), item])
      .sort((a, b) => b[0] - a[0])
      .map(([, item]) => item);
  } else {
    items.sort(sorters[sort]);
  }

  return res.status(200).json({ message: "Fetched successfully", data: items.slice(0, 200) });
};

module.exports = getListings;
