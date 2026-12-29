
const express = require("express");
const router = express.Router();

const leadSourceController = require("../controllers/leadSource.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createLeadSourceValidator,
  updateLeadSourceValidator,
  leadSourceIdValidator,
  getLeadSourcesValidator,
} = require("../validators/leadSource.validator");

router.post("/", requirePermission("lead_sources.create"), createLeadSourceValidator, validateRequest, leadSourceController.createLeadSource);

router.get("/", requirePermission("lead_sources.view"), getLeadSourcesValidator, validateRequest, leadSourceController.getAllLeadSources);

router.get("/:id", requirePermission("lead_sources.view"), leadSourceIdValidator, validateRequest, leadSourceController.getLeadSourceById);

router.put("/:id", requirePermission("lead_sources.update"), updateLeadSourceValidator, validateRequest, leadSourceController.updateLeadSource);

router.delete("/:id", requirePermission("lead_sources.delete"), leadSourceIdValidator, validateRequest, leadSourceController.deleteLeadSource);

module.exports = router;
