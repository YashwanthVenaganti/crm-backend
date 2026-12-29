const quotationService = require("../services/quotation.service");

exports.createQuotation = async (req, res, next) => {
  try {
    const quotation = await quotationService.createQuotation({
      ...req.body,
      companyId: req.user.companyId,
      createdById: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Quotation created successfully",
      data: quotation,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllQuotations = async (req, res, next) => {
  try {
    const result = await quotationService.getAllQuotations(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      data: result.quotations || result.rows || [],
      total: result.pagination?.total ?? result.count ?? 0,
    });
  } catch (error) {
    next(error);
  }
};

exports.getQuotationById = async (req, res, next) => {
  try {
    const quotation = await quotationService.getQuotationById(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: quotation,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateQuotationStatus = async (req, res, next) => {
  try {
    const quotation = await quotationService.updateQuotationStatus(
      req.params.id,
      req.user.companyId,
      req.body.status
    );

    res.status(200).json({
      success: true,
      message: "Quotation status updated successfully",
      data: quotation,
    });
  } catch (error) {
    next(error);
  }
};

exports.reviseQuotation = async (req, res, next) => {
  try {
    const quotation = await quotationService.reviseQuotation(
      req.params.id,
      req.user.companyId,
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Quotation revision created successfully",
      data: quotation,
    });
  } catch (error) {
    next(error);
  }
};

exports.sendQuotationEmail = async (req, res, next) => {
  try {
    const quotation = await quotationService.sendQuotationEmail(
      req.params.id,
      req.user.companyId,
      req.body?.email
    );

    res.status(200).json({
      success: true,
      message: "Quotation emailed successfully",
      data: quotation,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteQuotation = async (req, res, next) => {
  try {
    const result = await quotationService.deleteQuotation(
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