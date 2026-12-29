
const { body, param, paginationRules } = require("./common.validator");

const createOrganizationValidator = [
  body("name").trim().notEmpty().withMessage("Organization name is required."),
  body("email").optional({ nullable: true, checkFalsy: true }).isEmail(),
  body("phone").optional({ nullable: true, checkFalsy: true }).isMobilePhone("any"),
  body("website").optional({ nullable: true, checkFalsy: true }).isURL(),
  body("industry").optional().trim(),
  body("taxNumber").optional().trim(),
];

const updateOrganizationValidator = [
  param("id").isUUID(),
  body("name").optional().trim().notEmpty(),
  body("email").optional({ nullable: true, checkFalsy: true }).isEmail(),
  body("phone").optional({ nullable: true, checkFalsy: true }).isMobilePhone("any"),
  body("website").optional({ nullable: true, checkFalsy: true }).isURL(),
];

const organizationIdValidator = [param("id").isUUID()];
const getOrganizationsValidator = [...paginationRules];

module.exports = {
  createOrganizationValidator,
  updateOrganizationValidator,
  organizationIdValidator,
  getOrganizationsValidator,
};
