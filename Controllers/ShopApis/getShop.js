const UserModel = require("../../Models/UserModel");
const ListingModel = require("../../Models/ListingModel");
const { presentShop, presentListing, publicPlace } = require("../../Utils/Present");
const { distanceKm } = require("../../Utils/Distance");
const { ROLES } = require("../../Utils/Roles");

// A shop's page: who they are and what they have right now
const getShop = async (req, res) => {
  const [seller, viewer] = await Promise.all([UserModel.findOne({ _id: req.params.id, role: ROLES.SELLER }), UserModel.findById(req.userId)]);

  if (!seller?.business) {
    return res.status(404).json({ message: "Shop not found" });
  }

  const listings = await ListingModel.find({ seller: seller._id, status: "active", remaining: { $gt: 0 }, availableUntil: { $gt: new Date() } })
    .populate("seller", "business location")
    .sort({ availableUntil: 1 });

  const data = {
    ...presentShop(seller),
    description: seller.business.description,
    hours: seller.business.hours,
    place: publicPlace(seller.location, seller.business.category),
    distanceKm: distanceKm(viewer?.location, seller.location),
    isFavorite: Boolean(viewer?.favorites?.some((id) => id.equals(seller._id))),
    listings: listings.map((listing) => presentListing(listing, viewer?.location)),
  };

  return res.status(200).json({ message: "Fetched successfully", data });
};

module.exports = getShop;
