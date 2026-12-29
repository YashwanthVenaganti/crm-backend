
const express = require("express");
const multer = require("multer");
const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const leadController = require("../controllers/lead.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createLeadValidator,
  updateLeadValidator,
  assignLeadValidator,
  leadIdValidator,
  getLeadsValidator,
} = require("../validators/lead.validator");

router.post("/", requirePermission("leads.create"), createLeadValidator, validateRequest, leadController.createLead);

router.post("/import", requirePermission("leads.create"), upload.single("file"), leadController.importLeads);

router.get("/", requirePermission("leads.view"), getLeadsValidator, validateRequest, leadController.getAllLeads);

router.get("/:id", requirePermission("leads.view"), leadIdValidator, validateRequest, leadController.getLeadById);

router.put("/:id", requirePermission("leads.update"), updateLeadValidator, validateRequest, leadController.updateLead);

router.patch("/:id/assign", requirePermission("leads.assign"), assignLeadValidator, validateRequest, leadController.assignLead);

router.get("/:id/activities", requirePermission("leads.view"), leadIdValidator, validateRequest, leadController.getLeadActivities);

router.post("/:id/activities", requirePermission("leads.view"), leadIdValidator, validateRequest, leadController.createLeadActivity);

router.delete("/:id", requirePermission("leads.delete"), leadIdValidator, validateRequest, leadController.deleteLead);

module.exports = router;
