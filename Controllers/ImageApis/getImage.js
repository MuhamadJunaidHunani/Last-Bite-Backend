const ImageModel = require("../../Models/ImageModel");

const getImage = async (req, res) => {
  const image = await ImageModel.findById(req.params.id);

  if (!image) {
    return res.status(404).json({ message: "No picture" });
  }

  res.set({
    "Content-Type": image.type,
    "Cache-Control": "public, max-age=31536000, immutable",
    "Cross-Origin-Resource-Policy": "cross-origin",
  });
  return res.send(image.data);
};

module.exports = getImage;
