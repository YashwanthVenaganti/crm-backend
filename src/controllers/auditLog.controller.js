const auditLogService = require("../services/auditLog.service");

exports.getAuditLogs = async (req, res, next) => {
  try {
    const result = await auditLogService.getAuditLogs(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      data: result.auditLogs,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};
