
const express = require("express");
const router = express.Router();

const roleController = require("../controllers/role.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createRoleValidator,
  updateRoleValidator,
  assignPermissionsValidator,
  roleIdValidator,
  getRolesValidator,
} = require("../validators/role.validator");

router.post("/", requirePermission("roles.create"), createRoleValidator, validateRequest, roleController.createRole);

router.get("/", requirePermission("roles.view"), getRolesValidator, validateRequest, roleController.getAllRoles);

router.get("/:id", requirePermission("roles.view"), roleIdValidator, validateRequest, roleController.getRoleById);

router.put("/:id", requirePermission("roles.update"), updateRoleValidator, validateRequest, roleController.updateRole);

router.put("/:id/permissions", requirePermission("roles.update"), assignPermissionsValidator, validateRequest, roleController.assignPermissions);

router.delete("/:id", requirePermission("roles.delete"), roleIdValidator, validateRequest, roleController.deleteRole);

module.exports = router;
