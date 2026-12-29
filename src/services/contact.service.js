const { Op } = require("sequelize");

const {
  Contact,
  Organization,
  Lead,
} = require("../models");

exports.createContact = async (data) => {
  if (data.organizationId) {
    const organization = await Organization.findOne({
      where: {
        id: data.organizationId,
        companyId: data.companyId,
      },
    });

    if (!organization) {
      throw Object.assign(new Error("Organization not found"), {
        statusCode: 404,
      });
    }
  }

  if (!data.firstName) {
    throw Object.assign(new Error("Contact first name is required"), {
      statusCode: 400,
    });
  }

  return Contact.create({
    ...data,
    email: data.email?.toLowerCase().trim() || null,
  });
};

exports.getAllContacts = async (companyId, filters = {}) => {
  const where = { companyId };

  if (filters.organizationId) {
    where.organizationId = filters.organizationId;
  }

  if (filters.search) {
    where[Op.or] = [
      { firstName: { [Op.iLike]: `%${filters.search}%` } },
      { lastName: { [Op.iLike]: `%${filters.search}%` } },
      { email: { [Op.iLike]: `%${filters.search}%` } },
      { phone: { [Op.iLike]: `%${filters.search}%` } },
    ];
  }

  return Contact.findAndCountAll({
    where,
    include: [
      { model: Organization, as: "organization" },
    ],
    order: [["createdAt", "DESC"]],
    limit: Math.min(Number(filters.limit) || 20, 100),
    offset: Math.max(Number(filters.offset) || 0, 0),
    distinct: true,
  });
};

exports.getContactById = async (id, companyId) => {
  const contact = await Contact.findOne({
    where: { id, companyId },
    include: [
      { model: Organization, as: "organization" },
      { model: Lead, as: "leads" },
    ],
  });

  if (!contact) {
    throw Object.assign(new Error("Contact not found"), {
      statusCode: 404,
    });
  }

  return contact;
};

exports.updateContact = async (id, companyId, data) => {
  const contact = await Contact.findOne({
    where: { id, companyId },
  });

  if (!contact) {
    throw Object.assign(new Error("Contact not found"), {
      statusCode: 404,
    });
  }

  if (data.organizationId) {
    const organization = await Organization.findOne({
      where: {
        id: data.organizationId,
        companyId,
      },
    });

    if (!organization) {
      throw Object.assign(new Error("Organization not found"), {
        statusCode: 404,
      });
    }
  }

  if (data.email) {
    data.email = data.email.toLowerCase().trim();
  }

  await contact.update(data);
  return contact;
};

exports.deleteContact = async (id, companyId) => {
  const contact = await Contact.findOne({
    where: { id, companyId },
  });

  if (!contact) {
    throw Object.assign(new Error("Contact not found"), {
      statusCode: 404,
    });
  }

  const leadCount = await Lead.count({
    where: { contactId: id, companyId },
  });

  if (leadCount > 0) {
    throw Object.assign(
      new Error("Contact is linked to leads. Remove those links first."),
      { statusCode: 400 }
    );
  }

  await contact.destroy();

  return { message: "Contact deleted successfully" };
};