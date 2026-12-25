const UserModel = require("../../Models/UserModel");
const ListingModel = require("../../Models/ListingModel");
const ImageModel = require("../../Models/ImageModel");
const { saveImage } = require("../../Services/Images");
const { buyerLocation, sellerLocation } = require("../../Utils/AccountSchemas");
const { ROLES } = require("../../Utils/Roles");

const updateProfile = async (req, res) => {
  const user = await UserModel.findById(req.userId);
  if (!user) return res.status(401).json({ message: "Account not found. Please login again." });

  const { name, phone, preferences, location, business } = req.body;
  const isSeller = user.role === ROLES.SELLER;

  if (business && !isSeller) return res.status(403).json({ message: "This is not available for your account" });

  if (name) user.name = name;
  if (phone !== undefined && !isSeller) user.phone = phone;
  if (preferences && !isSeller) user.preferences = preferences;

  // A shop needs an address; a buyer only a city
  if (location) {
    const { error, value } = (isSeller ? sellerLocation : buyerLocation).validate(location, { errors: { wrap: { label: false } } });
    if (error) return res.status(400).json({ message: error.details[0].message });
    user.location = value;
  }

  if (business) {
    const { logo, cover, ...shop } = business;
    for (const [key, value] of Object.entries(shop)) user.business[key] = value;

    for (const [key, picture] of Object.entries({ logo, cover })) {
      if (picture === undefined) continue;
      const previous = user.business[key];
      user.business[key] = picture ? await saveImage(picture, user._id) : undefined;
      if (previous) await ImageModel.deleteOne({ _id: previous });
    }
  }

  await user.save();

  // Food already listed moves with the shop
  if (location && isSeller) await ListingModel.updateMany({ seller: user._id, status: "active" }, { location: user.location });

  return res.status(200).json({ message: "Saved", data: user });
};

module.exports = updateProfile;
