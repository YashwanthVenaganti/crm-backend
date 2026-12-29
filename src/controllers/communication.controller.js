const communicationService = require("../services/communication.service");

exports.createCommunication = async (req, res, next) => {
  try {
    const communication =
      await communicationService.createCommunication({
        ...req.body,
        companyId: req.user.companyId,
        userId: req.user.id,
      });

    res.status(201).json({
      success: true,
      message: "Communication recorded successfully",
      data: communication,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCommunications = async (req, res, next) => {
  try {
    const result = await communicationService.getCommunications(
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

exports.getCommunicationById = async (req, res, next) => {
  try {
    const communication =
      await communicationService.getCommunicationById(
        req.params.id,
        req.user.companyId
      );

    res.status(200).json({
      success: true,
      data: communication,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCommunication = async (req, res, next) => {
  try {
    const communication =
      await communicationService.updateCommunication(
        req.params.id,
        req.user.companyId,
        req.body
      );

    res.status(200).json({
      success: true,
      message: "Communication updated successfully",
      data: communication,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteCommunication = async (req, res, next) => {
  try {
    const result = await communicationService.deleteCommunication(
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