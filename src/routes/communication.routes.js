
const express = require("express");
const router = express.Router();

const communicationController = require("../controllers/communication.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createCommunicationValidator,
  updateCommunicationValidator,
  communicationIdValidator,
  getCommunicationsValidator,
} = require("../validators/communication.validator");

router.post("/", requirePermission("communications.create"), createCommunicationValidator, validateRequest, communicationController.createCommunication);

router.get("/", requirePermission("communications.view"), getCommunicationsValidator, validateRequest, communicationController.getCommunications);

router.get("/:id", requirePermission("communications.view"), communicationIdValidator, validateRequest, communicationController.getCommunicationById);

router.put("/:id", requirePermission("communications.update"), updateCommunicationValidator, validateRequest, communicationController.updateCommunication);

router.delete("/:id", requirePermission("communications.delete"), communicationIdValidator, validateRequest, communicationController.deleteCommunication);

module.exports = router;
