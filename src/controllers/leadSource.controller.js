const leadSourceService = require("../services/leadSource.service");

exports.createLeadSource = async (req, res, next) => {
  try {
    const source = await leadSourceService.createLeadSource({
      ...req.body,
      companyId: req.user.companyId,
    });

    res.status(201).json({
      success: true,
      message: "Lead source created successfully",
      data: source,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllLeadSources = async (req, res, next) => {
  try {
    const result = await leadSourceService.getAllLeadSources(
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

exports.getLeadSourceById = async (req, res, next) => {
  try {
    const source = await leadSourceService.getLeadSourceById(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: source,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateLeadSource = async (req, res, next) => {
  try {
    const source = await leadSourceService.updateLeadSource(
      req.params.id,
      req.user.companyId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Lead source updated successfully",
      data: source,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteLeadSource = async (req, res, next) => {
  try {
    const result = await leadSourceService.deleteLeadSource(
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