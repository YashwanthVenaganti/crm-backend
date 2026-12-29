
const express = require("express");
const router = express.Router();

const reportController = require("../controllers/report.controller");

const { requirePermission } = require("../middlewares/permission.middleware");

router.get(
  "/leads",
  requirePermission("reports.view"),
  reportController.getLeadReport
);

router.get(
  "/lead-sources",
  requirePermission("reports.view"),
  reportController.getLeadSourceReport
);

router.get(
  "/sales",
  requirePermission("reports.view"),
  reportController.getSalesReport
);

router.get(
  "/team-performance",
  requirePermission("reports.view"),
  reportController.getTeamPerformanceReport
);

router.get(
  "/campaign-expenses",
  requirePermission("reports.view"),
  reportController.getCampaignExpenseReport
);

router.get(
  "/follow-ups",
  requirePermission("reports.view"),
  reportController.getFollowUpReport
);

module.exports = router;
