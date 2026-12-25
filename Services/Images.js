const ImageModel = require("../Models/ImageModel");

// A saved picture is either a link (imgbb) or the id of one kept in the database
const isLink = (value) => typeof value === "string" && value.startsWith("https://");

const uploadToImgbb = async (base64) => {
  const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(process.env.IMAGE_BB_API_KEY)}`, {
    method: "POST",
    body: new URLSearchParams({ image: base64 }),
    signal: AbortSignal.timeout(15000),
  });
  const result = await response.json();
  if (!result?.success) throw new Error(result?.error?.message || `imgbb answered ${response.status}`);
  return result.data.url;
};

// Turns a "data:image/...;base64," string from the app into a stored picture.
// With an imgbb key the picture goes there; without one, or if imgbb fails, it is kept in the database.
const saveImage = async (dataUrl, owner) => {
  const [, type, base64] = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.*)$/);

  if (process.env.IMAGE_BB_API_KEY) {
    try {
      return await uploadToImgbb(base64);
    } catch (error) {
      console.error("imgbb upload failed, keeping the picture in the database:", error.message);
    }
  }

  const image = await ImageModel.create({ owner, type, data: Buffer.from(base64, "base64") });
  return image._id;
};

// Only database pictures can be removed; imgbb has no delete in its API
const removeImage = async (value) => {
  if (value && !isLink(String(value))) await ImageModel.deleteOne({ _id: value });
};

module.exports = { saveImage, removeImage, isLink };
