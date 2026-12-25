// Use after tokenChecker, which sets req.userRole
const requireRole = (role) => (req, res, next) => {
  if (req.userRole !== role) {
    return res.status(403).json({ message: "This is not available for your account" });
  }
  next();
};

module.exports = requireRole;
