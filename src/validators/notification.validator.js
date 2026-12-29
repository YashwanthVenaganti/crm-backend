
const { body, param, paginationRules } = require("./common.validator");

const createNotificationValidator = [
  body("userId").isUUID(),
  body("type").trim().notEmpty(),
  body("title").trim().notEmpty(),
  body("message").trim().notEmpty(),
  body("channel").optional().isIn(["in_app", "email", "sms", "whatsapp"]),
  body("entityType").optional().trim(),
  body("entityId").optional({ nullable: true }).isUUID(),
];

const notificationIdValidator = [param("id").isUUID()];
const getNotificationsValidator = [...paginationRules];

module.exports = {
  createNotificationValidator,
  notificationIdValidator,
  getNotificationsValidator,
};
