const { Op } = require("sequelize");

const {
  Campaign,
  CampaignExpense,
  LeadSource,
  User,
} = require("../models");

const {
  CAMPAIGN_STATUS,
  CAMPAIGN_TYPE,
} = require("../constants");

exports.createCampaign = async (data) => {
  if (
    data.type &&
    !Object.values(CAMPAIGN_TYPE).includes(data.type)
  ) {
    throw Object.assign(new Error("Invalid campaign type"), {
      statusCode: 400,
    });
  }

  if (
    data.status &&
    !Object.values(CAMPAIGN_STATUS).includes(data.status)
  ) {
    throw Object.assign(new Error("Invalid campaign status"), {
      statusCode: 400,
    });
  }

  if (data.startDate && data.endDate &&
      new Date(data.endDate) < new Date(data.startDate)) {
    throw Object.assign(new Error("End date cannot be before start date"), {
      statusCode: 400,
    });
  }

  if (data.ownerId) {
    const owner = await User.findOne({
      where: {
        id: data.ownerId,
        companyId: data.companyId,
      },
    });

    if (!owner) {
      throw Object.assign(new Error("Campaign owner not found"), {
        statusCode: 404,
      });
    }
  }

  return Campaign.create({
    ...data,
    status: data.status || CAMPAIGN_STATUS.DRAFT,
  });
};

exports.getAllCampaigns = async (companyId, filters = {}) => {
  const where = { companyId };

  if (filters.status) where.status = filters.status;
  if (filters.type) where.type = filters.type;
  if (filters.ownerId) where.ownerId = filters.ownerId;

  if (filters.search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${filters.search}%` } },
      { utmCampaign: { [Op.iLike]: `%${filters.search}%` } },
    ];
  }

  return Campaign.findAndCountAll({
    where,
    include: [
      { model: LeadSource, as: "source" },
      { model: User, as: "owner" },
    ],
    order: [["createdAt", "DESC"]],
    limit: Math.min(Number(filters.limit) || 20, 100),
    offset: Math.max(Number(filters.offset) || 0, 0),
    distinct: true,
  });
};

exports.getCampaignById = async (id, companyId) => {
  const campaign = await Campaign.findOne({
    where: { id, companyId },
    include: [
      { model: LeadSource, as: "source" },
      { model: User, as: "owner" },
      { model: CampaignExpense, as: "expenses" },
    ],
  });

  if (!campaign) {
    throw Object.assign(new Error("Campaign not found"), {
      statusCode: 404,
    });
  }

  return campaign;
};

exports.updateCampaign = async (id, companyId, data) => {
  const campaign = await Campaign.findOne({
    where: { id, companyId },
  });

  if (!campaign) {
    throw Object.assign(new Error("Campaign not found"), {
      statusCode: 404,
    });
  }

  if (
    data.status &&
    !Object.values(CAMPAIGN_STATUS).includes(data.status)
  ) {
    throw Object.assign(new Error("Invalid campaign status"), {
      statusCode: 400,
    });
  }

  if (
    data.type &&
    !Object.values(CAMPAIGN_TYPE).includes(data.type)
  ) {
    throw Object.assign(new Error("Invalid campaign type"), {
      statusCode: 400,
    });
  }

  await campaign.update(data);
  return campaign;
};

exports.deleteCampaign = async (id, companyId) => {
  const campaign = await Campaign.findOne({
    where: { id, companyId },
  });

  if (!campaign) {
    throw Object.assign(new Error("Campaign not found"), {
      statusCode: 404,
    });
  }

  await campaign.destroy();

  return { message: "Campaign deleted successfully" };
};

exports.addExpense = async (campaignId, companyId, data) => {
  const campaign = await Campaign.findOne({
    where: {
      id: campaignId,
      companyId,
    },
  });

  if (!campaign) {
    throw Object.assign(new Error("Campaign not found"), {
      statusCode: 404,
    });
  }

  if (Number(data.amount) <= 0) {
    throw Object.assign(new Error("Expense amount must be greater than zero"), {
      statusCode: 400,
    });
  }

  const expense = await CampaignExpense.create({
    ...data,
    campaignId,
  });

  const totalExpenses = await CampaignExpense.sum("amount", {
    where: { campaignId },
  });

  await campaign.update({
    actualSpend: Number(totalExpenses || 0),
  });

  return expense;
};

exports.getCampaignExpenses = async (campaignId, companyId) => {
  const campaign = await Campaign.findOne({
    where: { id: campaignId, companyId },
  });

  if (!campaign) {
    throw Object.assign(new Error("Campaign not found"), {
      statusCode: 404,
    });
  }

  return CampaignExpense.findAll({
    where: { campaignId },
    order: [["expenseDate", "DESC"]],
  });
};