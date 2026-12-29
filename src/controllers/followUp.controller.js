const followUpService = require("../services/followUp.service");

exports.createFollowUp = async (req, res, next) => {
  try {
    const followUp = await followUpService.createFollowUp({
      ...req.body,
      companyId: req.user.companyId,
      createdById: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Follow-up scheduled successfully",
      data: followUp,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllFollowUps = async (req, res, next) => {
  try {
    const result = await followUpService.getAllFollowUps(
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

exports.getFollowUpById = async (req, res, next) => {
  try {
    const followUp = await followUpService.getFollowUpById(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: followUp,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateFollowUp = async (req, res, next) => {
  try {
    const followUp = await followUpService.updateFollowUp(
      req.params.id,
      req.user.companyId,
      req.body,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Follow-up updated successfully",
      data: followUp,
    });
  } catch (error) {
    next(error);
  }
};

exports.completeFollowUp = async (req, res, next) => {
  try {
    const followUp = await followUpService.completeFollowUp(
      req.params.id,
      req.user.companyId,
      req.body.outcome,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Follow-up completed successfully",
      data: followUp,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteFollowUp = async (req, res, next) => {
  try {
    const result = await followUpService.deleteFollowUp(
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