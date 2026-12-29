const express = require("express");
const router = express.Router();

const auditLogController = require("../controllers/auditLog.controller");
const { requirePermission } = require("../middlewares/permission.middleware");

router.get(
  "/",
  requirePermission("settings.view"),
  auditLogController.getAuditLogs
);

module.exports = router;
