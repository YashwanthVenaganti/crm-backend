const dealService = require("../services/deal.service");

exports.createDeal = async (req, res, next) => {
  try {
    const deal = await dealService.createDeal({
      ...req.body,
      companyId: req.user.companyId,
      ownerId: req.body.ownerId || req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Deal created successfully",
      data: deal,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllDeals = async (req, res, next) => {
  try {
    const result = await dealService.getAllDeals(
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

exports.getDealById = async (req, res, next) => {
  try {
    const deal = await dealService.getDealById(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: deal,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateDeal = async (req, res, next) => {
  try {
    const deal = await dealService.updateDeal(
      req.params.id,
      req.user.companyId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Deal updated successfully",
      data: deal,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateDealStatus = async (req, res, next) => {
  try {
    const deal = await dealService.updateDealStatus(
      req.params.id,
      req.user.companyId,
      req.body.status,
      req.body.lostReason
    );

    res.status(200).json({
      success: true,
      message: "Deal status updated successfully",
      data: deal,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteDeal = async (req, res, next) => {
  try {
    const result = await dealService.deleteDeal(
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