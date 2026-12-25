const ImageModel = require("../Models/ImageModel");
const ListingModel = require("../Models/ListingModel");
const { saveImage, isLink } = require("./Images");

// Works out which picture a listing should use from what the form sent.
// undefined means "leave it as it is".
const pictureFor = async ({ photo, photoId }, owner) => {
  if (photo) return saveImage(photo, owner);
  if (photo === null) return null;
  if (!photoId) return undefined;

  // A picture uploaded before may be used again, but only by the shop it belongs to
  const own = isLink(photoId) ? await ListingModel.exists({ seller: owner, photo: photoId }) : await ImageModel.exists({ _id: photoId, owner });
  return own ? photoId : undefined;
};

module.exports = { pictureFor };
