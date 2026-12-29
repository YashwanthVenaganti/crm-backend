const integrationService = require("../services/integration.service");

exports.createIntegration = async (req, res, next) => {
  try {
    const integration = await integrationService.createIntegration({
      ...req.body,
      companyId: req.user.companyId,
    });

    res.status(201).json({
      success: true,
      message: "Integration configuration created successfully",
      data: integration,
    });
  } catch (error) {
    next(error);
  }
};

exports.getIntegrations = async (req, res, next) => {
  try {
    const integrations = await integrationService.getIntegrations(
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: integrations,
    });
  } catch (error) {
    next(error);
  }
};

exports.getIntegrationById = async (req, res, next) => {
  try {
    const integration = await integrationService.getIntegrationById(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: integration,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateIntegration = async (req, res, next) => {
  try {
    const integration = await integrationService.updateIntegration(
      req.params.id,
      req.user.companyId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Integration updated successfully",
      data: integration,
    });
  } catch (error) {
    next(error);
  }
};

exports.disconnectIntegration = async (req, res, next) => {
  try {
    const result = await integrationService.disconnectIntegration(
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