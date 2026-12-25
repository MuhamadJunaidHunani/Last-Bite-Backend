const ImageModel = require("../Models/ImageModel");
const { saveImage } = require("./Images");

// Works out which picture a listing should use from what the form sent.
// undefined means "leave it as it is".
const pictureFor = async ({ photo, photoId }, owner) => {
  if (photo) return saveImage(photo, owner);
  if (photo === null) return null;
  if (photoId && (await ImageModel.exists({ _id: photoId, owner }))) return photoId;
  return undefined;
};

module.exports = { pictureFor };
