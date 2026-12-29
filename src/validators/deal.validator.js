
const { body, param, paginationRules } = require("./common.validator");

const createDealValidator = [
  body("name").trim().notEmpty().withMessage("Deal name is required."),
  body("leadId").optional({ nullable: true }).isUUID(),
  body("contactId").optional({ nullable: true }).isUUID(),
  body("organizationId").optional({ nullable: true }).isUUID(),
  body("pipelineId").optional({ nullable: true }).isUUID(),
  body("stageId").optional({ nullable: true }).isUUID(),
  body("ownerId").optional({ nullable: true }).isUUID(),
  body("value").isFloat({ min: 0 }).withMessage("Deal value must be zero or greater."),
  body("probability").optional().isFloat({ min: 0, max: 100 }),
  body("expectedCloseDate").optional({ nullable: true, checkFalsy: true }).isISO8601(),
  body("status").optional().isIn(["open", "won", "lost"]),
];

const updateDealValidator = [
  param("id").isUUID(),
  body("name").optional().trim().notEmpty(),
  body("value").optional().isFloat({ min: 0 }),
  body("probability").optional().isInt({ min: 0, max: 100 }),
  body("pipelineId").optional({ nullable: true }).isUUID(),
  body("stageId").optional({ nullable: true }).isUUID(),
  body("ownerId").optional({ nullable: true }).isUUID(),
  body("expectedCloseDate").optional({ nullable: true }).isISO8601(),
];

const updateDealStatusValidator = [
  param("id").isUUID(),
  body("status").isIn(["open", "won", "lost"]),
];

const dealIdValidator = [param("id").isUUID()];
const getDealsValidator = [...paginationRules];

module.exports = {
  createDealValidator,
  updateDealValidator,
  updateDealStatusValidator,
  dealIdValidator,
  getDealsValidator,
};
