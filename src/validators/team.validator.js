
const { body, param, paginationRules } = require("./common.validator");

const createTeamValidator = [
  body("name").trim().notEmpty().withMessage("Team name is required."),
  body("departmentId").optional({ nullable: true }).isUUID(),
  body("teamLeaderId").optional({ nullable: true }).isUUID(),
  body("description").optional().trim(),
  body("status").optional().isIn(["active", "inactive"]),
];

const updateTeamValidator = [
  param("id").isUUID(),
  body("name").optional().trim().notEmpty(),
  body("departmentId").optional({ nullable: true }).isUUID(),
  body("teamLeaderId").optional({ nullable: true }).isUUID(),
  body("description").optional().trim(),
  body("status").optional().isIn(["active", "inactive"]),
];

const teamIdValidator = [param("id").isUUID()];
const getTeamsValidator = [...paginationRules];

module.exports = {
  createTeamValidator,
  updateTeamValidator,
  teamIdValidator,
  getTeamsValidator,
};
