const campaignService = require("../services/campaign.service");

exports.createCampaign = async (req, res, next) => {
  try {
    const campaign = await campaignService.createCampaign({
      ...req.body,
      companyId: req.user.companyId,
      ownerId: req.body.ownerId || req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Campaign created successfully",
      data: campaign,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllCampaigns = async (req, res, next) => {
  try {
    const result = await campaignService.getAllCampaigns(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      message: "Campaigns fetched successfully",
      data: result.rows,
      total: result.count,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCampaignById = async (req, res, next) => {
  try {
    const campaign = await campaignService.getCampaignById(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: campaign,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCampaign = async (req, res, next) => {
  try {
    const campaign = await campaignService.updateCampaign(
      req.params.id,
      req.user.companyId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Campaign updated successfully",
      data: campaign,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteCampaign = async (req, res, next) => {
  try {
    const result = await campaignService.deleteCampaign(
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

exports.addExpense = async (req, res, next) => {
  try {
    const expense = await campaignService.addExpense(
      req.params.id,
      req.user.companyId,
      {
        ...req.body,
        createdById: req.user.id,
      }
    );

    res.status(201).json({
      success: true,
      message: "Campaign expense added successfully",
      data: expense,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCampaignExpenses = async (req, res, next) => {
  try {
    const expenses = await campaignService.getCampaignExpenses(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: expenses,
    });
  } catch (error) {
    next(error);
  }
};