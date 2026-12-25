const ListingModel = require("../../Models/ListingModel");
const UserModel = require("../../Models/UserModel");
const { pictureFor } = require("../../Services/Listings");

const createListing = async (req, res) => {
  const seller = await UserModel.findById(req.userId);

  if (!seller?.business || !seller.location) {
    return res.status(403).json({ message: "Complete your shop details first" });
  }

  const { photo, photoId, safetyConfirmed, ...details } = req.body;

  const listing = await ListingModel.create({
    ...details,
    availableFrom: details.availableFrom ?? new Date(),
    remaining: details.quantity,
    maxPerOrder: Math.min(details.maxPerOrder ?? details.quantity, details.quantity),
    delivery: details.delivery && Boolean(seller.business.delivery?.enabled),
    photo: (await pictureFor({ photo, photoId }, seller._id)) || undefined,
    seller: seller._id,
    sellerType: seller.business.category,
    location: seller.location,
  });

  return res.status(201).json({ message: "Your food is now live", data: listing });
};

module.exports = createListing;
