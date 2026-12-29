
const express = require("express");
const router = express.Router();

const quotationController = require("../controllers/quotation.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createQuotationValidator,
  updateQuotationStatusValidator,
  quotationIdValidator,
  getQuotationsValidator,
} = require("../validators/quotation.validator");

router.post("/", requirePermission("quotations.create"), createQuotationValidator, validateRequest, quotationController.createQuotation);

router.get("/", requirePermission("quotations.view"), getQuotationsValidator, validateRequest, quotationController.getAllQuotations);

router.get("/:id", requirePermission("quotations.view"), quotationIdValidator, validateRequest, quotationController.getQuotationById);

router.patch("/:id/status", requirePermission("quotations.update"), updateQuotationStatusValidator, validateRequest, quotationController.updateQuotationStatus);

router.post("/:id/revise", requirePermission("quotations.update"), quotationIdValidator, validateRequest, quotationController.reviseQuotation);

router.post("/:id/send-email", requirePermission("quotations.update"), quotationIdValidator, validateRequest, quotationController.sendQuotationEmail);

router.delete("/:id", requirePermission("quotations.delete"), quotationIdValidator, validateRequest, quotationController.deleteQuotation);

module.exports = router;
