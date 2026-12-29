
const express = require("express");
const router = express.Router();

const contactController = require("../controllers/contact.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createContactValidator,
  updateContactValidator,
  contactIdValidator,
  getContactsValidator,
} = require("../validators/contact.validator");

router.post("/", requirePermission("contacts.create"), createContactValidator, validateRequest, contactController.createContact);

router.get("/", requirePermission("contacts.view"), getContactsValidator, validateRequest, contactController.getAllContacts);

router.get("/:id", requirePermission("contacts.view"), contactIdValidator, validateRequest, contactController.getContactById);

router.put("/:id", requirePermission("contacts.update"), updateContactValidator, validateRequest, contactController.updateContact);

router.delete("/:id", requirePermission("contacts.delete"), contactIdValidator, validateRequest, contactController.deleteContact);

module.exports = router;
