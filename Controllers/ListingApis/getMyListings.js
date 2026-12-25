const ListingModel = require("../../Models/ListingModel");

const getMyListings = async (req, res) => {
  const listings = await ListingModel.find({ seller: req.userId }).sort({ createdAt: -1 }).limit(100);

  return res.status(200).json({ message: "Fetched successfully", data: listings });
};

module.exports = getMyListings;
