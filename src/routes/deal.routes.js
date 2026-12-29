
const express = require("express");
const router = express.Router();

const dealController = require("../controllers/deal.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createDealValidator,
  updateDealValidator,
  updateDealStatusValidator,
  dealIdValidator,
  getDealsValidator,
} = require("../validators/deal.validator");

router.post("/", requirePermission("deals.create"), createDealValidator, validateRequest, dealController.createDeal);

router.get("/", requirePermission("deals.view"), getDealsValidator, validateRequest, dealController.getAllDeals);

router.get("/:id", requirePermission("deals.view"), dealIdValidator, validateRequest, dealController.getDealById);

router.put("/:id", requirePermission("deals.update"), updateDealValidator, validateRequest, dealController.updateDeal);

router.patch("/:id/status", requirePermission("deals.update"), updateDealStatusValidator, validateRequest, dealController.updateDealStatus);

router.delete("/:id", requirePermission("deals.delete"), dealIdValidator, validateRequest, dealController.deleteDeal);

module.exports = router;
