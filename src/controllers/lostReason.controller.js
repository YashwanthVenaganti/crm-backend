const lostReasonService = require("../services/lostReason.service");

exports.createLostReason = async (req, res, next) => {
  try {
    const reason = await lostReasonService.createLostReason({
      ...req.body,
      companyId: req.user.companyId,
    });

    res.status(201).json({
      success: true,
      message: "Lost reason created successfully",
      data: reason,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllLostReasons = async (req, res, next) => {
  try {
    const result = await lostReasonService.getAllLostReasons(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      data: result.rows,
      total: result.count,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateLostReason = async (req, res, next) => {
  try {
    const reason = await lostReasonService.updateLostReason(
      req.params.id,
      req.user.companyId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Lost reason updated successfully",
      data: reason,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteLostReason = async (req, res, next) => {
  try {
    const result = await lostReasonService.deleteLostReason(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};
