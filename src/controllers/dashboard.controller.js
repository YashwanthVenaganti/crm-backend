const dashboardService = require("../services/dashboard.service");

exports.getDashboardSummary = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboardSummary({
      companyId: req.user.companyId,
      userId: req.query.scope === "company" ? undefined : req.user.id,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    });

    res.status(200).json({
      success: true,
      message: "Dashboard summary fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getLeadPipelineSummary = async (req, res, next) => {
  try {
    const data = await dashboardService.getLeadPipelineSummary(
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getLeadSourceSummary = async (req, res, next) => {
  try {
    const data = await dashboardService.getLeadSourceSummary(
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getRecentActivities = async (req, res, next) => {
  try {
    const data = await dashboardService.getRecentActivities(
      req.user.companyId,
      req.query.limit
    );

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getUpcomingFollowUps = async (req, res, next) => {
  try {
    const data = await dashboardService.getUpcomingFollowUps(
      req.user.companyId,
      req.user.id
    );

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};