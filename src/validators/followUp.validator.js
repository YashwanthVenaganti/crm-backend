
const { body, param, paginationRules } = require("./common.validator");

const createFollowUpValidator = [
  body("leadId").isUUID().withMessage("Valid lead ID is required."),
  body("assignedToId").optional({ nullable: true }).isUUID(),
  body("type").isIn(["call", "email", "whatsapp", "meeting", "demo", "other"]),
  body("scheduledAt").isISO8601().withMessage("Valid scheduled date is required."),
  body("priority").optional().isIn(["low", "medium", "high"]),
  body("description").optional().trim(),
  body("reminderAt").optional({ nullable: true }).isISO8601(),
];

const updateFollowUpValidator = [
  param("id").isUUID(),
  body("type").optional().isIn(["call", "email", "whatsapp", "meeting", "demo", "other"]),
  body("scheduledAt").optional().isISO8601(),
  body("assignedToId").optional({ nullable: true }).isUUID(),
  body("status").optional().isIn(["pending", "completed", "rescheduled", "cancelled"]),
  body("priority").optional().isIn(["low", "medium", "high"]),
];

const completeFollowUpValidator = [
  param("id").isUUID(),
  body("outcome").optional().trim(),
  body("nextFollowUpAt").optional({ nullable: true }).isISO8601(),
];

const followUpIdValidator = [param("id").isUUID()];
const getFollowUpsValidator = [...paginationRules];

module.exports = {
  createFollowUpValidator,
  updateFollowUpValidator,
  completeFollowUpValidator,
  followUpIdValidator,
  getFollowUpsValidator,
};
