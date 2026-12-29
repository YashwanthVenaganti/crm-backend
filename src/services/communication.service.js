const { Op } = require("sequelize");

const {
  Communication,
  Lead,
  Contact,
  Deal,
  Activity,
  sequelize,
} = require("../models");

const {
  COMMUNICATION_CHANNEL,
  COMMUNICATION_DIRECTION,
  COMMUNICATION_STATUS,
  LEAD_ACTIVITY_TYPE,
} = require("../constants");

const activityTypeMap = {
  [COMMUNICATION_CHANNEL.CALL]: LEAD_ACTIVITY_TYPE.CALL,
  [COMMUNICATION_CHANNEL.EMAIL]: LEAD_ACTIVITY_TYPE.EMAIL,
  [COMMUNICATION_CHANNEL.MEETING]: LEAD_ACTIVITY_TYPE.MEETING,
  [COMMUNICATION_CHANNEL.WHATSAPP]: LEAD_ACTIVITY_TYPE.OTHER,
  [COMMUNICATION_CHANNEL.SMS]: LEAD_ACTIVITY_TYPE.OTHER,
  [COMMUNICATION_CHANNEL.OTHER]: LEAD_ACTIVITY_TYPE.OTHER,
};

exports.createCommunication = async (data) => {
  if (!Object.values(COMMUNICATION_CHANNEL).includes(data.channel)) {
    throw Object.assign(new Error("Invalid communication channel"), {
      statusCode: 400,
    });
  }

  if (
    data.direction &&
    !Object.values(COMMUNICATION_DIRECTION).includes(data.direction)
  ) {
    throw Object.assign(new Error("Invalid communication direction"), {
      statusCode: 400,
    });
  }

  return sequelize.transaction(async (transaction) => {
    const communication = await Communication.create(
      {
        ...data,
        direction: data.direction || COMMUNICATION_DIRECTION.OUTBOUND,
        status: data.status || COMMUNICATION_STATUS.PENDING,
      },
      { transaction }
    );

    if (data.leadId) {
      const lead = await Lead.findOne({
        where: {
          id: data.leadId,
          companyId: data.companyId,
        },
        transaction,
      });

      if (!lead) {
        throw Object.assign(new Error("Lead not found"), {
          statusCode: 404,
        });
      }

      await Activity.create(
        {
          companyId: data.companyId,
          leadId: data.leadId,
          userId: data.userId,
          activityType:
            activityTypeMap[data.channel] || LEAD_ACTIVITY_TYPE.OTHER,
          title: data.subject || `${data.channel} communication`,
          description: data.message || null,
          occurredAt: data.occurredAt || new Date(),
        },
        { transaction }
      );
    }

    return communication;
  });
};

exports.getCommunications = async (companyId, filters = {}) => {
  const where = { companyId };

  if (filters.leadId) where.leadId = filters.leadId;
  if (filters.contactId) where.contactId = filters.contactId;
  if (filters.dealId) where.dealId = filters.dealId;
  if (filters.channel) where.channel = filters.channel;
  if (filters.direction) where.direction = filters.direction;
  if (filters.status) where.status = filters.status;

  if (filters.search) {
    where[Op.or] = [
      { subject: { [Op.iLike]: `%${filters.search}%` } },
      { message: { [Op.iLike]: `%${filters.search}%` } },
    ];
  }

  return Communication.findAndCountAll({
    where,
    include: [
      { model: Lead, as: "lead" },
      { model: Contact, as: "contact" },
      { model: Deal, as: "deal" },
    ],
    order: [["occurredAt", "DESC"]],
    limit: Math.min(Number(filters.limit) || 20, 100),
    offset: Math.max(Number(filters.offset) || 0, 0),
    distinct: true,
  });
};

exports.getCommunicationById = async (id, companyId) => {
  const communication = await Communication.findOne({
    where: { id, companyId },
    include: [
      { model: Lead, as: "lead" },
      { model: Contact, as: "contact" },
      { model: Deal, as: "deal" },
    ],
  });

  if (!communication) {
    throw Object.assign(new Error("Communication not found"), {
      statusCode: 404,
    });
  }

  return communication;
};

exports.updateCommunication = async (id, companyId, data) => {
  const communication = await Communication.findOne({
    where: { id, companyId },
  });

  if (!communication) {
    throw Object.assign(new Error("Communication not found"), {
      statusCode: 404,
    });
  }

  if (
    data.status &&
    !Object.values(COMMUNICATION_STATUS).includes(data.status)
  ) {
    throw Object.assign(new Error("Invalid communication status"), {
      statusCode: 400,
    });
  }

  await communication.update(data);
  return communication;
};

exports.deleteCommunication = async (id, companyId) => {
  const communication = await Communication.findOne({
    where: { id, companyId },
  });

  if (!communication) {
    throw Object.assign(new Error("Communication not found"), {
      statusCode: 404,
    });
  }

  await communication.destroy();

  return { message: "Communication deleted successfully" };
};