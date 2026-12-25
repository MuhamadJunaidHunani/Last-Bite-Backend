const mongoose = require("mongoose");

const validateId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Not found" });
  }
  next();
};

module.exports = validateId;
