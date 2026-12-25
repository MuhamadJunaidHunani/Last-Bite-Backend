const ImageModel = require("../Models/ImageModel");

// Turns a "data:image/...;base64," string from the app into a stored picture and returns its id
const saveImage = async (dataUrl, owner) => {
  const [, type, base64] = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.*)$/);
  const image = await ImageModel.create({ owner, type, data: Buffer.from(base64, "base64") });
  return image._id;
};

module.exports = { saveImage };
