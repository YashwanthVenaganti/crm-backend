const express = require("express");
const router = express.Router();

const lostReasonController = require("../controllers/lostReason.controller");
const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");
const {
  createLostReasonValidator,
  updateLostReasonValidator,
  lostReasonIdValidator,
  getLostReasonsValidator,
} = require("../validators/lostReason.validator");

router.post(
  "/",
  requirePermission("settings.update"),
  createLostReasonValidator,
  validateRequest,
  lostReasonController.createLostReason
);

router.get(
  "/",
  requirePermission("settings.view"),
  getLostReasonsValidator,
  validateRequest,
  lostReasonController.getAllLostReasons
);

router.put(
  "/:id",
  requirePermission("settings.update"),
  updateLostReasonValidator,
  validateRequest,
  lostReasonController.updateLostReason
);

router.delete(
  "/:id",
  requirePermission("settings.update"),
  lostReasonIdValidator,
  validateRequest,
  lostReasonController.deleteLostReason
);

module.exports = router;
