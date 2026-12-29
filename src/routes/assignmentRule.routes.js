const express = require("express");
const router = express.Router();

const assignmentRuleController = require("../controllers/assignmentRule.controller");
const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");
const {
  updateAssignmentRuleValidator,
} = require("../validators/assignmentRule.validator");

router.get(
  "/",
  requirePermission("settings.view"),
  assignmentRuleController.getAssignmentRule
);

router.put(
  "/",
  requirePermission("settings.update"),
  updateAssignmentRuleValidator,
  validateRequest,
  assignmentRuleController.updateAssignmentRule
);

router.post(
  "/",
  requirePermission("settings.update"),
  updateAssignmentRuleValidator,
  validateRequest,
  assignmentRuleController.updateAssignmentRule
);

module.exports = router;
