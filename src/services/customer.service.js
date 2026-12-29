const { Op } = require("sequelize");

const {
  Customer,
  Contact,
  Organization,
  Lead,
  Deal,
  User,
  sequelize,
} = require("../models");

const {
  CUSTOMER_TYPE,
  CUSTOMER_STATUS,
  LEAD_STATUS,
} = require("../constants");

exports.createCustomer = async (data) => {
  if (
    data.customerType &&
    !Object.values(CUSTOMER_TYPE).includes(data.customerType)
  ) {
    throw Object.assign(new Error("Invalid customer type"), {
      statusCode: 400,
    });
  }

  if (
    data.status &&
    !Object.values(CUSTOMER_STATUS).includes(data.status)
  ) {
    throw Object.assign(new Error("Invalid customer status"), {
      statusCode: 400,
    });
  }

  if (data.contactId) {
    const contact = await Contact.findOne({
      where: {
        id: data.contactId,
        companyId: data.companyId,
      },
    });

    if (!contact) {
      throw Object.assign(new Error("Contact not found"), {
        statusCode: 404,
      });
    }
  }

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

  return Customer.create({
    ...data,
    customerType: data.customerType || CUSTOMER_TYPE.INDIVIDUAL,
    status: data.status || CUSTOMER_STATUS.ACTIVE,
  });
};

exports.getAllCustomers = async (companyId, filters = {}) => {
  const where = { companyId };

  if (filters.status) where.status = filters.status;
  if (filters.customerType) where.customerType = filters.customerType;

  if (filters.search) {
    where[Op.or] = [
      { customerNumber: { [Op.iLike]: `%${filters.search}%` } },
    ];
  }

  return Customer.findAndCountAll({
    where,
    include: [
      { model: Contact, as: "contact" },
      { model: Organization, as: "organization" },
      {
        model: Lead,
        as: "convertedFromLead",
        include: [
          {
            model: User,
            as: "assignedTo",
            attributes: ["id", "firstName", "lastName", "email"],
          },
          {
            model: Deal,
            as: "deals",
            include: [
              {
                model: User,
                as: "owner",
                attributes: ["id", "firstName", "lastName", "email"],
              },
            ],
            required: false,
          },
        ],
        required: false,
      },
    ],
    order: [["createdAt", "DESC"]],
    limit: Math.min(Number(filters.limit) || 20, 100),
    offset: Math.max(Number(filters.offset) || 0, 0),
    distinct: true,
  });
};

exports.getCustomerById = async (id, companyId) => {
  const customer = await Customer.findOne({
    where: { id, companyId },
    include: [
      { model: Contact, as: "contact" },
      { model: Organization, as: "organization" },
      { model: Lead, as: "convertedFromLead" },
    ],
  });

  if (!customer) {
    throw Object.assign(new Error("Customer not found"), {
      statusCode: 404,
    });
  }

  return customer;
};

exports.updateCustomer = async (id, companyId, data) => {
  const customer = await Customer.findOne({
    where: { id, companyId },
  });

  if (!customer) {
    throw Object.assign(new Error("Customer not found"), {
      statusCode: 404,
    });
  }

  if (
    data.customerType &&
    !Object.values(CUSTOMER_TYPE).includes(data.customerType)
  ) {
    throw Object.assign(new Error("Invalid customer type"), {
      statusCode: 400,
    });
  }

  if (
    data.status &&
    !Object.values(CUSTOMER_STATUS).includes(data.status)
  ) {
    throw Object.assign(new Error("Invalid customer status"), {
      statusCode: 400,
    });
  }

  await customer.update(data);
  return customer;
};

exports.deleteCustomer = async (id, companyId) => {
  const customer = await Customer.findOne({
    where: { id, companyId },
  });

  if (!customer) {
    throw Object.assign(new Error("Customer not found"), {
      statusCode: 404,
    });
  }

  await customer.destroy();

  return { message: "Customer deleted successfully" };
};

exports.convertLeadToCustomer = async (
  leadId,
  companyId,
  data = {}
) => {
  return sequelize.transaction(async (transaction) => {
    const lead = await Lead.findOne({
      where: {
        id: leadId,
        companyId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!lead) {
      throw Object.assign(new Error("Lead not found"), {
        statusCode: 404,
      });
    }

    if (lead.status === LEAD_STATUS.WON) {
      throw Object.assign(new Error("Lead is already converted"), {
        statusCode: 409,
      });
    }

    let customer = await Customer.findOne({
      where: {
        companyId,
        convertedFromLeadId: lead.id,
      },
      transaction,
    });

    if (customer) {
      throw Object.assign(new Error("Lead already has a customer record"), {
        statusCode: 409,
      });
    }

    customer = await Customer.create(
      {
        companyId,
        customerNumber: data.customerNumber,
        contactId: data.contactId || lead.contactId,
        organizationId: data.organizationId || lead.organizationId,
        convertedFromLeadId: lead.id,
        customerType:
          data.customerType || CUSTOMER_TYPE.INDIVIDUAL,
        status: CUSTOMER_STATUS.ACTIVE,
        notes: data.notes || lead.description,
      },
      { transaction }
    );

    await lead.update(
      { status: LEAD_STATUS.WON },
      { transaction }
    );

    return customer;
  });
};