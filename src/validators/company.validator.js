
const { body, param, paginationRules } = require("./common.validator");

const createCompanyValidator = [
  body("name").trim().notEmpty().withMessage("Company name is required."),
  body("slug")
    .trim()
    .notEmpty().withMessage("Company slug is required.")
    .matches(/^[a-z0-9-]+$/)
    .withMessage("Slug can contain lowercase letters, numbers and hyphens only."),
  body("email")
    .optional({ nullable: true, checkFalsy: true })
    .isEmail().withMessage("Enter a valid email address."),
  body("phone")
    .optional({ nullable: true, checkFalsy: true })
    .isMobilePhone("any").withMessage("Enter a valid phone number."),
  body("website")
    .optional({ nullable: true, checkFalsy: true })
    .isURL().withMessage("Enter a valid website URL."),
  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Invalid company status."),
];

const updateCompanyValidator = [
  param("id").isUUID().withMessage("Invalid company ID."),
  body("name").optional().trim().notEmpty(),
  body("email").optional({ nullable: true, checkFalsy: true }).isEmail(),
  body("phone").optional({ nullable: true, checkFalsy: true }).isMobilePhone("any"),
  body("website").optional({ nullable: true, checkFalsy: true }).isURL(),
];

const getCompaniesValidator = [...paginationRules];

const companyIdValidator = [
  param("id").isUUID().withMessage("Invalid company ID."),
];

module.exports = {
  createCompanyValidator,
  updateCompanyValidator,
  getCompaniesValidator,
  companyIdValidator,
};
