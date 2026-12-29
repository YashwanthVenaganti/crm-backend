
const express = require("express");
const router = express.Router();

const notificationController = require("../controllers/notification.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createNotificationValidator,
  notificationIdValidator,
  getNotificationsValidator,
} = require("../validators/notification.validator");

router.post("/", requirePermission("notifications.create"), createNotificationValidator, validateRequest, notificationController.createNotification);

router.get("/settings", requirePermission("notifications.view"), notificationController.getNotificationSettings);

router.put("/settings", requirePermission("notifications.update"), notificationController.updateNotificationSettings);

router.post("/check-reminders", requirePermission("notifications.view"), notificationController.checkReminders);

router.get("/", requirePermission("notifications.view"), getNotificationsValidator, validateRequest, notificationController.getUserNotifications);

router.get("/unread-count", requirePermission("notifications.view"), notificationController.getUnreadCount);

router.patch("/read-all", requirePermission("notifications.update"), notificationController.markAllAsRead);

router.patch("/:id/read", requirePermission("notifications.update"), notificationIdValidator, validateRequest, notificationController.markAsRead);

router.delete("/:id", requirePermission("notifications.view"), notificationIdValidator, validateRequest, notificationController.deleteNotification);

module.exports = router;
