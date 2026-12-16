
const express = require("express");

const router = express.Router();

const {
  createNotification,
  getAllNotifications,
  getNotificationsByUser,
  updateNotification,
  markNotificationAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

router.post("/", createNotification);
router.get("/", getAllNotifications);
router.get("/user/:userId", getNotificationsByUser);
router.put("/:id", updateNotification);
router.put("/:id/read", markNotificationAsRead);
router.delete("/:id", deleteNotification);

module.exports = router;
