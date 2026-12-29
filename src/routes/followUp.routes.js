
const express = require("express");
const router = express.Router();

const followUpController = require("../controllers/followUp.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createFollowUpValidator,
  updateFollowUpValidator,
  completeFollowUpValidator,
  followUpIdValidator,
  getFollowUpsValidator,
} = require("../validators/followUp.validator");

router.post("/", requirePermission("follow_ups.create"), createFollowUpValidator, validateRequest, followUpController.createFollowUp);

router.get("/", requirePermission("follow_ups.view"), getFollowUpsValidator, validateRequest, followUpController.getAllFollowUps);

router.get("/:id", requirePermission("follow_ups.view"), followUpIdValidator, validateRequest, followUpController.getFollowUpById);

router.put("/:id", requirePermission("follow_ups.update"), updateFollowUpValidator, validateRequest, followUpController.updateFollowUp);

router.patch("/:id/complete", requirePermission("follow_ups.update"), completeFollowUpValidator, validateRequest, followUpController.completeFollowUp);

router.delete("/:id", requirePermission("follow_ups.delete"), followUpIdValidator, validateRequest, followUpController.deleteFollowUp);

module.exports = router;
