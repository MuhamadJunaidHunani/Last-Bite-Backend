const ListingModel = require("../../Models/ListingModel");
const UserModel = require("../../Models/UserModel");
const { presentListing } = require("../../Utils/Present");

const getListing = async (req, res) => {
  const [listing, viewer] = await Promise.all([ListingModel.findById(req.params.id).populate("seller", "business location"), UserModel.findById(req.userId)]);

  if (!listing?.seller?.business) {
    return res.status(404).json({ message: "This food is no longer listed" });
  }

  const others = await ListingModel.find({ seller: listing.seller._id, _id: { $ne: listing._id }, status: "active", remaining: { $gt: 0 }, availableUntil: { $gt: new Date() } })
    .populate("seller", "business location")
    .sort({ availableUntil: 1 })
    .limit(6);

  const data = {
    ...presentListing(listing, viewer?.location),
    available: listing.status === "active" && listing.remaining > 0 && listing.availableUntil > new Date() && !listing.seller.business.paused,
    more: others.map((item) => presentListing(item, viewer?.location)),
  };

  return res.status(200).json({ message: "Fetched successfully", data });
};

module.exports = getListing;
