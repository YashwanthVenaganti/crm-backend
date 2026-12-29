
const { body, param, paginationRules } = require("./common.validator");

const createTaskValidator = [
  body("title").trim().notEmpty().withMessage("Task title is required."),
  body("leadId").optional({ nullable: true }).isUUID(),
  body("dealId").optional({ nullable: true }).isUUID(),
  body("assignedToId").optional({ nullable: true }).isUUID(),
  body("startAt").optional({ nullable: true }).isISO8601(),
  body("dueAt").optional({ nullable: true }).isISO8601(),
  body("priority").optional().isIn(["low", "medium", "high", "urgent"]),
  body("status").optional().isIn(["pending", "in_progress", "completed", "cancelled"]),
];

const updateTaskValidator = [
  param("id").isUUID(),
  body("title").optional().trim().notEmpty(),
  body("leadId").optional({ nullable: true }).isUUID(),
  body("dealId").optional({ nullable: true }).isUUID(),
  body("assignedToId").optional({ nullable: true }).isUUID(),
  body("dueAt").optional({ nullable: true }).isISO8601(),
  body("priority").optional().isIn(["low", "medium", "high", "urgent"]),
  body("status").optional().isIn(["pending", "in_progress", "completed", "cancelled"]),
];

const completeTaskValidator = [param("id").isUUID()];
const taskIdValidator = [param("id").isUUID()];
const getTasksValidator = [...paginationRules];

module.exports = {
  createTaskValidator,
  updateTaskValidator,
  completeTaskValidator,
  taskIdValidator,
  getTasksValidator,
};
