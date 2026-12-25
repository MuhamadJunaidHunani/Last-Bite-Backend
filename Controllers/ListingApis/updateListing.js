const ListingModel = require("../../Models/ListingModel");
const UserModel = require("../../Models/UserModel");
const { pictureFor } = require("../../Services/Listings");

// "quantity" here means how many are available now; what was already ordered stays counted
const updateListing = async (req, res) => {
  const listing = await ListingModel.findOne({ _id: req.params.id, seller: req.userId });
  if (!listing) return res.status(404).json({ message: "Post not found" });

  const seller = await UserModel.findById(req.userId);
  const { photo, photoId, safetyConfirmed, quantity, ...details } = req.body;
  const sold = listing.quantity - listing.remaining;

  Object.assign(listing, {
    ...details,
    // Fields the form left out are cleared
    description: details.description ?? "",
    reasonNote: details.reasonNote ?? "",
    originalPrice: details.originalPrice,
    price: details.price ?? 0,
    bestBefore: details.bestBefore,
    preparedAt: details.preparedAt,
    storageNote: details.storageNote,
    pickupNote: details.pickupNote,
    availableFrom: details.availableFrom ?? new Date(),
    quantity: sold + quantity,
    remaining: quantity,
    maxPerOrder: Math.min(details.maxPerOrder ?? quantity, sold + quantity),
    delivery: details.delivery && Boolean(seller.business.delivery?.enabled),
  });

  const picture = await pictureFor({ photo, photoId }, seller._id);
  if (picture !== undefined) listing.photo = picture ?? undefined;

  await listing.save();

  return res.status(200).json({ message: "Changes saved", data: listing });
};

module.exports = updateListing;
