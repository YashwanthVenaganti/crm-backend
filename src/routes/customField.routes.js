
const express = require("express");
const router = express.Router();

const customFieldController = require("../controllers/customField.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createCustomFieldValidator,
  updateCustomFieldValidator,
  saveCustomFieldValuesValidator,
  customFieldIdValidator,
  getCustomFieldsValidator,
} = require("../validators/customField.validator");

router.post("/", requirePermission("custom_fields.create"), createCustomFieldValidator, validateRequest, customFieldController.createCustomField);

router.get("/", requirePermission("custom_fields.view"), getCustomFieldsValidator, validateRequest, customFieldController.getCustomFields);

router.get("/:id", requirePermission("custom_fields.view"), customFieldIdValidator, validateRequest, customFieldController.getCustomFieldById);

router.put("/:id", requirePermission("custom_fields.update"), updateCustomFieldValidator, validateRequest, customFieldController.updateCustomField);

router.delete("/:id", requirePermission("custom_fields.delete"), customFieldIdValidator, validateRequest, customFieldController.deleteCustomField);

router.post("/values", requirePermission("custom_fields.update"), saveCustomFieldValuesValidator, validateRequest, customFieldController.saveCustomFieldValues);

router.get("/values/:entityType/:entityId", requirePermission("custom_fields.view"), customFieldController.getCustomFieldValues);

module.exports = router;
