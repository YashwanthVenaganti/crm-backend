
const express = require("express");
const router = express.Router();

const integrationController = require("../controllers/integration.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createIntegrationValidator,
  updateIntegrationValidator,
  integrationIdValidator,
  getIntegrationsValidator,
} = require("../validators/integration.validator");

router.post("/", requirePermission("integrations.create"), createIntegrationValidator, validateRequest, integrationController.createIntegration);

router.get("/", requirePermission("integrations.view"), getIntegrationsValidator, validateRequest, integrationController.getIntegrations);

router.get("/:id", requirePermission("integrations.view"), integrationIdValidator, validateRequest, integrationController.getIntegrationById);

router.put("/:id", requirePermission("integrations.update"), updateIntegrationValidator, validateRequest, integrationController.updateIntegration);

router.patch("/:id/disconnect", requirePermission("integrations.update"), integrationIdValidator, validateRequest, integrationController.disconnectIntegration);

module.exports = router;
