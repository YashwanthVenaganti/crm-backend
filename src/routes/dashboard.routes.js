
const express = require("express");
const router = express.Router();

const dashboardController = require("../controllers/dashboard.controller");

const { requirePermission } = require("../middlewares/permission.middleware");

router.get(
  "/summary",
  requirePermission("dashboard.view"),
  dashboardController.getDashboardSummary
);

router.get(
  "/pipeline",
  requirePermission("dashboard.view"),
  dashboardController.getLeadPipelineSummary
);

router.get(
  "/lead-sources",
  requirePermission("dashboard.view"),
  dashboardController.getLeadSourceSummary
);

router.get(
  "/recent-activities",
  requirePermission("dashboard.view"),
  dashboardController.getRecentActivities
);

router.get(
  "/upcoming-follow-ups",
  requirePermission("dashboard.view"),
  dashboardController.getUpcomingFollowUps
);

module.exports = router;
