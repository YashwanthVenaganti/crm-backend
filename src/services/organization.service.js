const { Organization, Lead, Contact } = require("../models");
const { RECORD_STATUS, PAGINATION } = require("../constants");

const createOrganization = async (data) => {
  return Organization.create(data);
};

const getAllOrganizations = async (companyId, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit) || PAGINATION.DEFAULT_LIMIT, 1),
    PAGINATION.MAX_LIMIT
  );

  const where = { companyId };

  if (query.search) {
    const { Op } = require("sequelize");

    where[Op.or] = [
      { name: { [Op.iLike]: `%${query.search}%` } },
      { email: { [Op.iLike]: `%${query.search}%` } },
      { phone: { [Op.iLike]: `%${query.search}%` } },
    ];
  }

  if (query.status) {
    where.status = query.status;
  }

  if (query.industry) {
    where.industry = query.industry;
  }

  const { count, rows } = await Organization.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    organizations: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getOrganizationById = async (id, companyId) => {
  const organization = await Organization.findOne({
    where: { id, companyId },
  });

  if (!organization) {
    const error = new Error("Organization not found.");
    error.statusCode = 404;
    throw error;
  }

  return organization;
};

const updateOrganization = async (id, companyId, data) => {
  const organization = await getOrganizationById(id, companyId);

  await organization.update(data);

  return organization;
};

const deleteOrganization = async (id, companyId) => {
  const organization = await getOrganizationById(id, companyId);

  const [leadCount, contactCount] = await Promise.all([
    Lead.count({
      where: { companyId, organizationId: id },
    }),
    Contact.count({
      where: { companyId, organizationId: id },
    }),
  ]);

  if (leadCount > 0 || contactCount > 0) {
    const error = new Error(
      "This organization is linked to leads or contacts. Deactivate it instead of deleting it."
    );
    error.statusCode = 409;
    throw error;
  }

  await organization.destroy();

  return { message: "Organization deleted successfully." };
};

module.exports = {
  createOrganization,
  getAllOrganizations,
  getOrganizationById,
  updateOrganization,
  deleteOrganization,
};