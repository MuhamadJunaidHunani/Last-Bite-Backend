const bcrypt = require("bcrypt");

const generateHash = async (password, saltRounds = 10) => {
  return bcrypt.hash(password, saltRounds);
};

const compareHash = async (upcomingPassword, userPassword) => {
  return bcrypt.compare(upcomingPassword, userPassword);
};

module.exports = { generateHash, compareHash };
