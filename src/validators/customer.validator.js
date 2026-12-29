
const { body, param, paginationRules } = require("./common.validator");

const createCustomerValidator = [
  body("customerType")
    .isIn(["individual", "organization"])
    .withMessage("Invalid customer type."),
  body("contactId").optional({ nullable: true }).isUUID(),
  body("organizationId").optional({ nullable: true }).isUUID(),
  body("convertedFromLeadId").optional({ nullable: true }).isUUID(),
  body("status").optional().isIn(["active", "inactive"]),
];

const updateCustomerValidator = [
  param("id").isUUID(),
  body("customerType").optional().isIn(["individual", "organization"]),
  body("contactId").optional({ nullable: true }).isUUID(),
  body("organizationId").optional({ nullable: true }).isUUID(),
  body("status").optional().isIn(["active", "inactive"]),
];

const customerIdValidator = [param("id").isUUID()];
const getCustomersValidator = [...paginationRules];

const convertLeadValidator = [
  param("leadId").isUUID().withMessage("Invalid lead ID."),
];

module.exports = {
  createCustomerValidator,
  updateCustomerValidator,
  customerIdValidator,
  getCustomersValidator,
  convertLeadValidator,
};
