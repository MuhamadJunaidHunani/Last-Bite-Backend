const NotificationModel = require("../../Models/NotificationModel");

const getNotifications = async (req, res) => {
  const [items, unread] = await Promise.all([
    NotificationModel.find({ user: req.userId }).sort({ createdAt: -1 }).limit(30),
    NotificationModel.countDocuments({ user: req.userId, read: false }),
  ]);

  return res.status(200).json({ message: "Fetched successfully", data: { items, unread } });
};

module.exports = getNotifications;
