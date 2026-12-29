
const express = require("express");
const router = express.Router();

const departmentController = require("../controllers/department.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createDepartmentValidator,
  updateDepartmentValidator,
  departmentIdValidator,
  getDepartmentsValidator,
} = require("../validators/department.validator");

router.post("/", requirePermission("departments.create"), createDepartmentValidator, validateRequest, departmentController.createDepartment);

router.get("/", requirePermission("departments.view"), getDepartmentsValidator, validateRequest, departmentController.getAllDepartments);

router.get("/:id", requirePermission("departments.view"), departmentIdValidator, validateRequest, departmentController.getDepartmentById);

router.put("/:id", requirePermission("departments.update"), updateDepartmentValidator, validateRequest, departmentController.updateDepartment);

router.delete("/:id", requirePermission("departments.delete"), departmentIdValidator, validateRequest, departmentController.deleteDepartment);

module.exports = router;
