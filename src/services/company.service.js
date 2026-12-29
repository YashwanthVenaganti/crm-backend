const { Op } = require("sequelize");

const {
  Company,
  CompanySetting,
  User,
} = require("../models");

const {
  RECORD_STATUS,
  DEFAULTS,
} = require("../constants");

exports.createCompany = async (data) => {
  const slug = data.slug
    ? data.slug.toLowerCase().trim()
    : data.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-");

  const existing = await Company.findOne({
    where: {
      [Op.or]: [
        { slug },
        ...(data.email ? [{ email: data.email.toLowerCase().trim() }] : []),
      ],
    },
  });

  if (existing) {
    throw Object.assign(
      new Error("Company slug or email already exists"),
      { statusCode: 409 }
    );
  }

  return Company.create({
    ...data,
    name: data.name.trim(),
    email: data.email?.toLowerCase().trim() || null,
    slug,
    timezone: data.timezone || DEFAULTS.TIMEZONE,
    currency: data.currency || DEFAULTS.CURRENCY,
    status: data.status || RECORD_STATUS.ACTIVE,
  });
};

exports.getAllCompanies = async (filters = {}) => {
  const where = {};

  if (filters.status) where.status = filters.status;

  if (filters.search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${filters.search}%` } },
      { email: { [Op.iLike]: `%${filters.search}%` } },
      { slug: { [Op.iLike]: `%${filters.search}%` } },
    ];
  }

  return Company.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit: Math.min(Number(filters.limit) || 20, 100),
    offset: Math.max(Number(filters.offset) || 0, 0),
  });
};

exports.getCompanyById = async (id) => {
  const company = await Company.findByPk(id);

  if (!company) {
    throw Object.assign(new Error("Company not found"), {
      statusCode: 404,
    });
  }

  return company;
};

exports.updateCompany = async (id, data) => {
  const company = await exports.getCompanyById(id);

  if (data.slug) {
    data.slug = data.slug.toLowerCase().trim();

    const existing = await Company.findOne({
      where: {
        slug: data.slug,
        id: { [Op.ne]: id },
      },
    });

    if (existing) {
      throw Object.assign(new Error("Company slug already exists"), {
        statusCode: 409,
      });
    }
  }

  if (data.email) {
    data.email = data.email.toLowerCase().trim();
  }

  await company.update(data);
  return company;
};

exports.updateCompanyStatus = async (id, status) => {
  if (!Object.values(RECORD_STATUS).includes(status)) {
    throw Object.assign(new Error("Invalid company status"), {
      statusCode: 400,
    });
  }

  const company = await exports.getCompanyById(id);

  await company.update({ status });
  return company;
};

exports.getCompanySettings = async (companyId) => {
  return CompanySetting.findAll({
    where: { companyId },
    order: [
      ["category", "ASC"],
      ["settingKey", "ASC"],
    ],
  });
};

exports.updateCompanySetting = async (
  companyId,
  settingKey,
  settingValue,
  updatedById
) => {
  if (!settingKey || settingValue === undefined) {
    throw Object.assign(
      new Error("Setting key and setting value are required"),
      { statusCode: 400 }
    );
  }

  const [setting, created] = await CompanySetting.findOrCreate({
    where: { companyId, settingKey },
    defaults: {
      companyId,
      settingKey,
      settingValue,
      updatedById,
    },
  });

  if (!created) {
    await setting.update({
      settingValue,
      updatedById,
    });
  }

  return setting;
};