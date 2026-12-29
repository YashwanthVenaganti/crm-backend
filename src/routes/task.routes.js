
const express = require("express");
const router = express.Router();

const taskController = require("../controllers/task.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createTaskValidator,
  updateTaskValidator,
  completeTaskValidator,
  taskIdValidator,
  getTasksValidator,
} = require("../validators/task.validator");

router.post("/", requirePermission("tasks.create"), createTaskValidator, validateRequest, taskController.createTask);

router.get("/", requirePermission("tasks.view"), getTasksValidator, validateRequest, taskController.getAllTasks);

router.get("/:id", requirePermission("tasks.view"), taskIdValidator, validateRequest, taskController.getTaskById);

router.put("/:id", requirePermission("tasks.update"), updateTaskValidator, validateRequest, taskController.updateTask);

router.patch("/:id/complete", requirePermission("tasks.update"), completeTaskValidator, validateRequest, taskController.completeTask);

router.delete("/:id", requirePermission("tasks.delete"), taskIdValidator, validateRequest, taskController.deleteTask);

module.exports = router;
