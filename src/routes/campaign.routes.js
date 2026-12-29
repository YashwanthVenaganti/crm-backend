
const express = require("express");
const router = express.Router();

const campaignController = require("../controllers/campaign.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createCampaignValidator,
  updateCampaignValidator,
  addCampaignExpenseValidator,
  campaignIdValidator,
  getCampaignsValidator,
} = require("../validators/campaign.validator");

router.post("/", requirePermission("campaigns.create"), createCampaignValidator, validateRequest, campaignController.createCampaign);

router.get("/", requirePermission("campaigns.view"), getCampaignsValidator, validateRequest, campaignController.getAllCampaigns);

router.post("/:id/expenses", requirePermission("campaigns.update"), addCampaignExpenseValidator, validateRequest, campaignController.addExpense);

router.get("/:id/expenses", requirePermission("campaigns.view"), campaignIdValidator, validateRequest, campaignController.getCampaignExpenses);

router.get("/:id", requirePermission("campaigns.view"), campaignIdValidator, validateRequest, campaignController.getCampaignById);

router.put("/:id", requirePermission("campaigns.update"), updateCampaignValidator, validateRequest, campaignController.updateCampaign);

router.delete("/:id", requirePermission("campaigns.delete"), campaignIdValidator, validateRequest, campaignController.deleteCampaign);

module.exports = router;
