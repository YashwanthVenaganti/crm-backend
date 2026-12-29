
const { body, param, paginationRules } = require("./common.validator");

const createCampaignValidator = [
  body("name").trim().notEmpty().withMessage("Campaign name is required."),
  body("type").isIn(["email", "social", "search", "event", "referral", "other"]),
  body("startDate").optional({ nullable: true }).isISO8601(),
  body("endDate").optional({ nullable: true }).isISO8601(),
  body("budget").optional().isFloat({ min: 0 }),
  body("ownerId").optional({ nullable: true }).isUUID(),
  body("sourceId").optional({ nullable: true }).isUUID(),
  body("status").optional().isIn(["draft", "planned", "active", "paused", "completed", "cancelled"]),
];

const updateCampaignValidator = [
  param("id").isUUID(),
  body("name").optional().trim().notEmpty(),
  body("type").optional().isIn(["email", "social", "search", "event", "referral", "other"]),
  body("budget").optional().isFloat({ min: 0 }),
  body("status").optional().isIn(["draft", "planned", "active", "paused", "completed", "cancelled"]),
];

const addCampaignExpenseValidator = [
  param("id").isUUID(),
  body("expenseDate").isISO8601(),
  body("category").trim().notEmpty(),
  body("amount").isFloat({ gt: 0 }),
  body("description").optional().trim(),
];

const campaignIdValidator = [param("id").isUUID()];
const getCampaignsValidator = [...paginationRules];

module.exports = {
  createCampaignValidator,
  updateCampaignValidator,
  addCampaignExpenseValidator,
  campaignIdValidator,
  getCampaignsValidator,
};
