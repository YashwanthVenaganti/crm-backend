
const { body, param, paginationRules } = require("./common.validator");

const createPermissionValidator = [
  body("module").trim().notEmpty(),
  body("name").trim().notEmpty(),
  body("permissionKey")
    .trim()
    .notEmpty()
    .matches(/^[a-z0-9_.-]+$/)
    .withMessage("Invalid permission key."),
];

const permissionIdValidator = [param("id").isUUID()];
const roleIdValidator = [param("roleId").isUUID()];
const getPermissionsValidator = [...paginationRules];

const assignPermissionsValidator = [
  param("roleId").isUUID(),
  body("permissionIds").isArray(),
  body("permissionIds.*").isUUID(),
];

module.exports = {
  createPermissionValidator,
  permissionIdValidator,
  roleIdValidator,
  getPermissionsValidator,
  assignPermissionsValidator,
};
