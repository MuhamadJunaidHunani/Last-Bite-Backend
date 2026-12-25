const mongoose = require("mongoose");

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
