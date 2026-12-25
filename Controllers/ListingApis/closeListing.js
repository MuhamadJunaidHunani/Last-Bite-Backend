const ListingModel = require("../../Models/ListingModel");

// Stops new orders. Orders already placed stay.
const closeListing = async (req, res) => {
  const listing = await ListingModel.findOneAndUpdate({ _id: req.params.id, seller: req.userId }, { status: "closed" }, { returnDocument: "after" });

  if (!listing) {
    return res.status(404).json({ message: "Post not found" });
  }

  return res.status(200).json({ message: "Removed from the app", data: listing });
};

module.exports = closeListing;
