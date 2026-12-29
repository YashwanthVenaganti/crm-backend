const reportService = require("../services/report.service");

exports.getLeadReport = async (req, res, next) => {
  try {
    const data = await reportService.getLeadReport(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      message: "Lead report fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getLeadSourceReport = async (req, res, next) => {
  try {
    const data = await reportService.getLeadSourceReport(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getSalesReport = async (req, res, next) => {
  try {
    const data = await reportService.getSalesReport(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      message: "Sales report fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getTeamPerformanceReport = async (req, res, next) => {
  try {
    const data = await reportService.getTeamPerformanceReport(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      message: "Team performance report fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCampaignExpenseReport = async (req, res, next) => {
  try {
    const data = await reportService.getCampaignExpenseReport(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getFollowUpReport = async (req, res, next) => {
  try {
    const data = await reportService.getFollowUpReport(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};