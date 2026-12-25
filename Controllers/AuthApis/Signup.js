const UserModel = require("../../Models/UserModel");
const { generateHash } = require("../../Utils/BCrypt");
const { generateJwtToken } = require("../../Utils/Jwt");
const { saveImage } = require("../../Services/Images");

const taken = { message: "An account with this email already exists" };

const signupUser = async (req, res) => {
  const { password, business, ...details } = req.body;

  // Checked first so that no pictures are stored for a rejected signup
  if (await UserModel.exists({ email: details.email })) {
    return res.status(409).json(taken);
  }

  const user = new UserModel({ ...details, password: await generateHash(password) });

  if (business) {
    const { logo, cover, ...shop } = business;
    user.business = shop;
    if (logo) user.business.logo = await saveImage(logo, user._id);
    if (cover) user.business.cover = await saveImage(cover, user._id);
  }

  try {
    await user.save();
  } catch (error) {
    if (error.code === 11000) return res.status(409).json(taken);
    throw error;
  }

  return res.status(201).json({
    message: "Account created successfully",
    data: user,
    token: generateJwtToken({ _id: user._id, role: user.role }),
  });
};

module.exports = signupUser;
