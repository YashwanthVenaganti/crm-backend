const companyService = require("../services/company.service");

exports.createCompany = async (req, res, next) => {
  try {
    const company = await companyService.createCompany(req.body);

    res.status(201).json({
      success: true,
      message: "Company created successfully",
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllCompanies = async (req, res, next) => {
  try {
    const result = await companyService.getAllCompanies(req.query);

    res.status(200).json({
      success: true,
      data: result.rows,
      total: result.count,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCurrentCompany = async (req, res, next) => {
  try {
    const company = await companyService.getCompanyById(req.user.companyId);

    res.status(200).json({
      success: true,
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCurrentCompany = async (req, res, next) => {
  try {
    const company = await companyService.updateCompany(
      req.user.companyId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Company updated successfully",
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCompanyById = async (req, res, next) => {
  try {
    const company = await companyService.getCompanyById(
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCompany = async (req, res, next) => {
  try {
    const company = await companyService.updateCompany(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Company updated successfully",
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCompanyStatus = async (req, res, next) => {
  try {
    const company = await companyService.updateCompanyStatus(
      req.params.id,
      req.body.status
    );

    res.status(200).json({
      success: true,
      message: "Company status updated successfully",
      data: company,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCompanySettings = async (req, res, next) => {
  try {
    const settings = await companyService.getCompanySettings(
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCompanySetting = async (req, res, next) => {
  try {
    const setting = await companyService.updateCompanySetting(
      req.user.companyId,
      req.params.settingKey,
      req.body.settingValue,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Company setting updated successfully",
      data: setting,
    });
  } catch (error) {
    next(error);
  }
};