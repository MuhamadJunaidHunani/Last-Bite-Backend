const ImageModel = require("../../Models/ImageModel");

// Public, because <img> tags cannot send a login token
const getImage = async (req, res) => {
  const image = await ImageModel.findById(req.params.id);

  if (!image) {
    return res.status(404).json({ message: "No picture" });
  }

  res.set({
    "Content-Type": image.type,
    // A new picture always gets a new id, so this one never changes
    "Cache-Control": "public, max-age=31536000, immutable",
    // The app is on another address than the API
    "Cross-Origin-Resource-Policy": "cross-origin",
  });
  return res.send(image.data);
};

module.exports = getImage;
