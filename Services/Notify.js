const NotificationModel = require("../Models/NotificationModel");

// A failed notification must never undo the order it is about
const notify = (user, title, body, link) => NotificationModel.create({ user, title, body, link }).catch((error) => console.error("Notification failed:", error.message));

module.exports = notify;
