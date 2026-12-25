const UserModel = require("../../Models/UserModel");
const { compareHash, generateHash } = require("../../Utils/BCrypt");

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await UserModel.findById(req.userId).select("+password");

  // 400, not 401: a wrong password here must not sign the user out
  if (!user || !(await compareHash(currentPassword, user.password))) {
    return res.status(400).json({ message: "Your current password is not correct" });
  }

  user.password = await generateHash(newPassword);
  await user.save();

  return res.status(200).json({ message: "Password changed" });
};

module.exports = changePassword;
