
const { body, param, paginationRules } = require("./common.validator");

const createLeadValidator = [
  body("firstName").trim().notEmpty().withMessage("First name is required."),
  body("lastName").optional({ nullable: true }).trim(),
  body("email").optional({ nullable: true, checkFalsy: true }).isEmail(),
  body("phone").optional({ nullable: true, checkFalsy: true }).isMobilePhone("any"),

  body().custom((value) => {
    if (!value.email && !value.phone) {
      throw new Error("Either email or phone is required.");
    }
    return true;
  }),

  body("sourceId").optional({ nullable: true }).isUUID(),
  body("pipelineId").optional({ nullable: true }).isUUID(),
  body("stageId").optional({ nullable: true }).isUUID(),
  body("assignedToId").optional({ nullable: true }).isUUID(),
  body("organizationId").optional({ nullable: true }).isUUID(),
  body("contactId").optional({ nullable: true }).isUUID(),

  body("temperature").optional().isIn(["hot", "warm", "cold"]),
  body("priority").optional().isIn(["low", "medium", "high", "urgent"]),
  body("status").optional().isIn(["open", "won", "lost", "on_hold"]),
  body("budget").optional({ nullable: true }).isFloat({ min: 0 }),
  body("expectedPurchaseDate").optional({ nullable: true }).isISO8601(),
];

const updateLeadValidator = [
  param("id").isUUID(),
  body("firstName").optional().trim().notEmpty(),
  body("email").optional({ nullable: true, checkFalsy: true }).isEmail(),
  body("phone").optional({ nullable: true, checkFalsy: true }).isMobilePhone("any"),
  body("sourceId").optional({ nullable: true }).isUUID(),
  body("pipelineId").optional({ nullable: true }).isUUID(),
  body("stageId").optional({ nullable: true }).isUUID(),
  body("assignedToId").optional({ nullable: true }).isUUID(),
  body("temperature").optional().isIn(["hot", "warm", "cold"]),
  body("priority").optional().isIn(["low", "medium", "high", "urgent"]),
  body("status").optional().isIn(["open", "won", "lost", "on_hold"]),
  body("budget").optional({ nullable: true }).isFloat({ min: 0 }),
];

const assignLeadValidator = [
  param("id").isUUID(),
  body("assignedToId").isUUID().withMessage("Valid assigned user ID is required."),
  body("reason").optional().trim(),
];

const leadIdValidator = [param("id").isUUID()];
const getLeadsValidator = [...paginationRules];

module.exports = {
  createLeadValidator,
  updateLeadValidator,
  assignLeadValidator,
  leadIdValidator,
  getLeadsValidator,
};
