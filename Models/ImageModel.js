const mongoose = require("mongoose");

// Small pictures kept in the database. Move to file storage (e.g. Cloudinary) before large scale use.
const ImageSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    type: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

const ImageModel = mongoose.model("image", ImageSchema);
module.exports = ImageModel;
