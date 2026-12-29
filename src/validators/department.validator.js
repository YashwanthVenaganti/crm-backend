
const { body, param, paginationRules } = require("./common.validator");

const createDepartmentValidator = [
  body("name").trim().notEmpty().withMessage("Department name is required."),
  body("managerId").optional({ nullable: true }).isUUID(),
  body("description").optional().trim(),
  body("status").optional().isIn(["active", "inactive"]),
];

const updateDepartmentValidator = [
  param("id").isUUID(),
  body("name").optional().trim().notEmpty(),
  body("managerId").optional({ nullable: true }).isUUID(),
  body("description").optional().trim(),
  body("status").optional().isIn(["active", "inactive"]),
];

const departmentIdValidator = [param("id").isUUID()];
const getDepartmentsValidator = [...paginationRules];

module.exports = {
  createDepartmentValidator,
  updateDepartmentValidator,
  departmentIdValidator,
  getDepartmentsValidator,
};
