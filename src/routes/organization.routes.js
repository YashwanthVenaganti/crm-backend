
const express = require("express");
const router = express.Router();

const organizationController = require("../controllers/organization.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createOrganizationValidator,
  updateOrganizationValidator,
  organizationIdValidator,
  getOrganizationsValidator,
} = require("../validators/organization.validator");

router.post("/", requirePermission("organizations.create"), createOrganizationValidator, validateRequest, organizationController.createOrganization);

router.get("/", requirePermission("organizations.view"), getOrganizationsValidator, validateRequest, organizationController.getAllOrganizations);

router.get("/:id", requirePermission("organizations.view"), organizationIdValidator, validateRequest, organizationController.getOrganizationById);

router.put("/:id", requirePermission("organizations.update"), updateOrganizationValidator, validateRequest, organizationController.updateOrganization);

router.delete("/:id", requirePermission("organizations.delete"), organizationIdValidator, validateRequest, organizationController.deleteOrganization);

module.exports = router;
