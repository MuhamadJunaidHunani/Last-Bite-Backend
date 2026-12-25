const jwt = require("jsonwebtoken");

const oneMonthInSeconds = 30 * 24 * 60 * 60;

const generateJwtToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: oneMonthInSeconds });
};

const verifyJwt = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = { generateJwtToken, verifyJwt };
