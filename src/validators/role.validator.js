
const { body, param, paginationRules } = require("./common.validator");

const createRoleValidator = [
  body("name").trim().notEmpty().withMessage("Role name is required."),
  body("description").optional().trim(),
];

const updateRoleValidator = [
  param("id").isUUID(),
  body("name").optional().trim().notEmpty(),
  body("description").optional().trim(),
];

const assignPermissionsValidator = [
  param("id").isUUID(),
  body("permissionIds").isArray().withMessage("Permission IDs must be an array."),
  body("permissionIds.*").isUUID().withMessage("Each permission ID must be a valid UUID."),
];

const roleIdValidator = [param("id").isUUID()];
const getRolesValidator = [...paginationRules];

module.exports = {
  createRoleValidator,
  updateRoleValidator,
  assignPermissionsValidator,
  roleIdValidator,
  getRolesValidator,
};
