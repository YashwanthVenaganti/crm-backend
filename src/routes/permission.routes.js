
const express = require("express");
const router = express.Router();

const permissionController = require("../controllers/permission.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createPermissionValidator,
  permissionIdValidator,
  roleIdValidator,
  getPermissionsValidator,
  assignPermissionsValidator,
} = require("../validators/permission.validator");

router.post("/", requirePermission("permissions.create"), createPermissionValidator, validateRequest, permissionController.createPermission);

router.get("/", requirePermission("permissions.view"), getPermissionsValidator, validateRequest, permissionController.getAllPermissions);

router.get("/role/:roleId", requirePermission("permissions.view"), roleIdValidator, validateRequest, permissionController.getPermissionsByRole);

router.put("/role/:roleId", requirePermission("permissions.assign"), assignPermissionsValidator, validateRequest, permissionController.assignPermissionsToRole);

router.get("/:id", requirePermission("permissions.view"), permissionIdValidator, validateRequest, permissionController.getPermissionById);

module.exports = router;
