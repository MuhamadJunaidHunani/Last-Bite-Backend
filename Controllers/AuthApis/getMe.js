const UserModel = require("../../Models/UserModel");

const getMe = async (req, res) => {
  const user = await UserModel.findById(req.userId);

  if (!user) {
    return res.status(401).json({ message: "Account not found. Please login again." });
  }

  return res.status(200).json({
    message: "Fetched successfully",
    data: user,
  });
};

module.exports = getMe;
