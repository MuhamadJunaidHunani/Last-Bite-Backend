const UserModel = require("../../Models/UserModel");
const { ROLES } = require("../../Utils/Roles");

const toggleFavorite = async (req, res) => {
  const { id } = req.params;

  if (!(await UserModel.exists({ _id: id, role: ROLES.SELLER }))) {
    return res.status(404).json({ message: "Shop not found" });
  }

  const added = await UserModel.updateOne({ _id: req.userId, favorites: { $ne: id } }, { $push: { favorites: id } });
  if (!added.modifiedCount) await UserModel.updateOne({ _id: req.userId }, { $pull: { favorites: id } });

  const isFavorite = Boolean(added.modifiedCount);
  return res.status(200).json({ message: isFavorite ? "Shop saved" : "Shop removed", data: { isFavorite } });
};

module.exports = toggleFavorite;
