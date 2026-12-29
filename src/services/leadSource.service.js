const { Op } = require("sequelize");

const {
  LeadSource,
  Lead,
} = require("../models");

const {
  LEAD_SOURCE_TYPE,
} = require("../constants");

exports.createLeadSource = async (data) => {
  if (
    data.sourceType &&
    !Object.values(LEAD_SOURCE_TYPE).includes(data.sourceType)
  ) {
    throw Object.assign(new Error("Invalid lead source type"), {
      statusCode: 400,
    });
  }

  const existing = await LeadSource.findOne({
    where: {
      companyId: data.companyId,
      name: data.name,
    },
  });

  if (existing) {
    throw Object.assign(new Error("Lead source already exists"), {
      statusCode: 409,
    });
  }

  return LeadSource.create({
    ...data,
    name: data.name.trim(),
  });
};

exports.getAllLeadSources = async (companyId, filters = {}) => {
  const where = { companyId };

  if (filters.isActive !== undefined) {
    where.isActive = filters.isActive === "true" ||
      filters.isActive === true;
  }

  if (filters.sourceType) {
    where.sourceType = filters.sourceType;
  }

  if (filters.search) {
    where.name = {
      [Op.iLike]: `%${filters.search}%`,
    };
  }

  return LeadSource.findAndCountAll({
    where,
    order: [["name", "ASC"]],
    limit: Math.min(Number(filters.limit) || 20, 100),
    offset: Math.max(Number(filters.offset) || 0, 0),
  });
};

exports.getLeadSourceById = async (id, companyId) => {
  const source = await LeadSource.findOne({
    where: { id, companyId },
    include: [
      { model: Lead, as: "leads" },
    ],
  });

  if (!source) {
    throw Object.assign(new Error("Lead source not found"), {
      statusCode: 404,
    });
  }

  return source;
};

exports.updateLeadSource = async (id, companyId, data) => {
  const source = await LeadSource.findOne({
    where: { id, companyId },
  });

  if (!source) {
    throw Object.assign(new Error("Lead source not found"), {
      statusCode: 404,
    });
  }

  if (
    data.sourceType &&
    !Object.values(LEAD_SOURCE_TYPE).includes(data.sourceType)
  ) {
    throw Object.assign(new Error("Invalid lead source type"), {
      statusCode: 400,
    });
  }

  await source.update(data);
  return source;
};

exports.deleteLeadSource = async (id, companyId) => {
  const source = await LeadSource.findOne({
    where: { id, companyId },
  });

  if (!source) {
    throw Object.assign(new Error("Lead source not found"), {
      statusCode: 404,
    });
  }

  const leadCount = await Lead.count({
    where: {
      sourceId: id,
      companyId,
    },
  });

  if (leadCount > 0) {
    throw Object.assign(
      new Error("This source is assigned to leads. Deactivate it instead."),
      { statusCode: 400 }
    );
  }

  await source.destroy();

  return { message: "Lead source deleted successfully" };
};