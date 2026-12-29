
const { body, param, paginationRules } = require("./common.validator");

const createContactValidator = [
  body("firstName").trim().notEmpty().withMessage("First name is required."),
  body("lastName").optional({ nullable: true }).trim(),
  body("email").optional({ nullable: true, checkFalsy: true }).isEmail(),
  body("phone").optional({ nullable: true, checkFalsy: true }).isMobilePhone("any"),
  body("organizationId").optional({ nullable: true }).isUUID(),
];

const updateContactValidator = [
  param("id").isUUID(),
  body("firstName").optional().trim().notEmpty(),
  body("email").optional({ nullable: true, checkFalsy: true }).isEmail(),
  body("phone").optional({ nullable: true, checkFalsy: true }).isMobilePhone("any"),
  body("organizationId").optional({ nullable: true }).isUUID(),
];

const contactIdValidator = [param("id").isUUID()];
const getContactsValidator = [...paginationRules];

module.exports = {
  createContactValidator,
  updateContactValidator,
  contactIdValidator,
  getContactsValidator,
};
