const UserModel = require("../../Models/UserModel");
const ListingModel = require("../../Models/ListingModel");
const { presentShop } = require("../../Utils/Present");
const { distanceKm } = require("../../Utils/Distance");

const getFavorites = async (req, res) => {
  const viewer = await UserModel.findById(req.userId);
  const shops = await UserModel.find({ _id: { $in: viewer?.favorites ?? [] } });

  const counts = await ListingModel.aggregate([
    { $match: { seller: { $in: shops.map((shop) => shop._id) }, status: "active", remaining: { $gt: 0 }, availableUntil: { $gt: new Date() } } },
    { $group: { _id: "$seller", count: { $sum: 1 } } },
  ]);

  const data = shops
    .filter((shop) => shop.business)
    .map((shop) => ({ ...presentShop(shop), distanceKm: distanceKm(viewer.location, shop.location), items: counts.find((entry) => entry._id.equals(shop._id))?.count ?? 0 }));

  return res.status(200).json({ message: "Fetched successfully", data });
};

module.exports = getFavorites;
