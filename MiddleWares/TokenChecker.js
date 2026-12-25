const { verifyJwt } = require("../Utils/Jwt");

// Sets req.userId and req.userRole. (req.query is read-only in Express 5.)
const tokenChecker = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  try {
    const decoded = verifyJwt(token);
    req.userId = decoded._id;
    req.userRole = decoded.role;
  } catch (error) {
    const message = error.name === "TokenExpiredError" ? "Token expired. Please login again." : "Invalid token.";
    return res.status(401).json({ message });
  }

  next();
};

module.exports = tokenChecker;
