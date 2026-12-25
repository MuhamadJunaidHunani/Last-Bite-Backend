const UserModel = require("../../Models/UserModel");
const { compareHash } = require("../../Utils/BCrypt");
const { generateJwtToken } = require("../../Utils/Jwt");

// One sign-in for everyone; the account's own role decides where the app sends them
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await UserModel.findOne({ email }).select("+password");

  if (!user || !(await compareHash(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = generateJwtToken({ _id: user._id, role: user.role });

  return res.status(200).json({
    message: "Logged in successfully",
    data: user,
    token,
  });
};

module.exports = loginUser;
