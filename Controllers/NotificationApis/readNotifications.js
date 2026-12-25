const NotificationModel = require("../../Models/NotificationModel");

const readNotifications = async (req, res) => {
  await NotificationModel.updateMany({ user: req.userId, read: false }, { read: true });
  return res.status(200).json({ message: "Marked as read" });
};

module.exports = readNotifications;
