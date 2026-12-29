
const { body, param, paginationRules } = require("./common.validator");

const createUserValidator = [
  body("firstName").optional({ nullable: true, checkFalsy: true }).trim(),
  body("lastName").optional({ nullable: true, checkFalsy: true }).trim(),
  body("email").trim().notEmpty().isEmail().withMessage("Valid email is required.").normalizeEmail(),
  body("password")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must contain 8 to 128 characters."),
  body("mobile").optional({ nullable: true, checkFalsy: true }).isMobilePhone("any"),
  body("roleId").isUUID().withMessage("Valid role ID is required."),
  body("departmentId").optional({ nullable: true }).isUUID(),
  body("teamId").optional({ nullable: true }).isUUID(),
  body("reportingManagerId").optional({ nullable: true }).isUUID(),
];

const updateUserValidator = [
  param("id").isUUID(),
  body("firstName").optional().trim().notEmpty(),
  body("lastName").optional().trim().notEmpty(),
  body("email").optional().isEmail().normalizeEmail(),
  body("mobile").optional({ nullable: true, checkFalsy: true }).isMobilePhone("any"),
  body("roleId").optional().isUUID(),
  body("departmentId").optional({ nullable: true }).isUUID(),
  body("teamId").optional({ nullable: true }).isUUID(),
  body("reportingManagerId").optional({ nullable: true }).isUUID(),
];

const updateUserStatusValidator = [
  param("id").isUUID(),
  body("status").isIn(["active", "inactive", "suspended"]),
];

const userIdValidator = [param("id").isUUID()];
const getUsersValidator = [...paginationRules];

module.exports = {
  createUserValidator,
  updateUserValidator,
  updateUserStatusValidator,
  userIdValidator,
  getUsersValidator,
};
