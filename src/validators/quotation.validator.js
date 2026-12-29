
const { body, param, paginationRules } = require("./common.validator");

const createQuotationValidator = [
  body("leadId").optional({ nullable: true }).isUUID(),
  body("dealId").optional({ nullable: true }).isUUID(),
  body("customerId").optional({ nullable: true }).isUUID(),
  body("contactId").optional({ nullable: true }).isUUID(),
  body("organizationId").optional({ nullable: true }).isUUID(),
  body("issueDate").isISO8601(),
  body("validUntil").optional({ nullable: true }).isISO8601(),
  body("currency").optional().isLength({ min: 3, max: 3 }),
  body("items").isArray({ min: 1 }).withMessage("At least one quotation item is required."),
  body("items.*.description").trim().notEmpty(),
  body("items.*.quantity").isFloat({ gt: 0 }),
  body("items.*.unitPrice").isFloat({ min: 0 }),
  body("items.*.discountAmount").optional().isFloat({ min: 0 }),
  body("items.*.taxRate").optional().isFloat({ min: 0, max: 100 }),
];

const updateQuotationStatusValidator = [
  param("id").isUUID(),
  body("status").isIn(["draft", "sent", "accepted", "rejected", "expired"]),
];

const quotationIdValidator = [param("id").isUUID()];
const getQuotationsValidator = [...paginationRules];

module.exports = {
  createQuotationValidator,
  updateQuotationStatusValidator,
  quotationIdValidator,
  getQuotationsValidator,
};
