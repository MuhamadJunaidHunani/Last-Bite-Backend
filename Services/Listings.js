const ImageModel = require("../Models/ImageModel");
const ListingModel = require("../Models/ListingModel");
const { saveImage, isLink } = require("./Images");

const pictureFor = async ({ photo, photoId }, owner) => {
  if (photo) return saveImage(photo, owner);
  if (photo === null) return null;
  if (!photoId) return undefined;

  const own = isLink(photoId) ? await ListingModel.exists({ seller: owner, photo: photoId }) : await ImageModel.exists({ _id: photoId, owner });
  return own ? photoId : undefined;
};

module.exports = { pictureFor };
