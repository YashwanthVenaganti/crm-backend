const { Op } = require("sequelize");

const {
  FollowUp,
  Lead,
  User,
  Role,
  Activity,
  AuditLog,
  sequelize,
} = require("../models");

const {
  FOLLOW_UP_STATUS,
  FOLLOW_UP_TYPE,
  LEAD_ACTIVITY_TYPE,
  PRIORITY,
} = require("../constants");

exports.createFollowUp = async (data) => {
  if (
    data.type &&
    !Object.values(FOLLOW_UP_TYPE).includes(data.type)
  ) {
    throw Object.assign(new Error("Invalid follow-up type"), {
      statusCode: 400,
    });
  }

  if (
    data.priority &&
    !Object.values(PRIORITY).includes(data.priority)
  ) {
    throw Object.assign(new Error("Invalid follow-up priority"), {
      statusCode: 400,
    });
  }

  return sequelize.transaction(async (transaction) => {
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

    const followUp = await FollowUp.create(
      {
        ...data,
        status: FOLLOW_UP_STATUS.PENDING,
      },
      { transaction }
    );

    await Activity.create(
      {
        companyId: data.companyId,
        leadId: data.leadId,
        userId: data.createdById,
        activityType: LEAD_ACTIVITY_TYPE.FOLLOW_UP,
        title: "Follow-up scheduled",
        description: data.description || null,
        occurredAt: new Date(),
      },
      { transaction }
    );

    return followUp;
  });
};

exports.getAllFollowUps = async (companyId, filters = {}) => {
  const where = { companyId };

  if (filters.status) where.status = filters.status;
  if (filters.type) where.type = filters.type;
  if (filters.assignedToId) {
    where.assignedToId = filters.assignedToId;
  }
  if (filters.leadId) where.leadId = filters.leadId;

  if (filters.fromDate && filters.toDate) {
    where.scheduledAt = {
      [Op.between]: [
        new Date(filters.fromDate),
        new Date(filters.toDate),
      ],
    };
  }

  const result = await FollowUp.findAndCountAll({
    where,
    include: [
      { model: Lead, as: "lead" },
      {
        model: User,
        as: "assignedTo",
        include: [{ model: Role, as: "role", attributes: ["id", "name"] }],
      },
      {
        model: User,
        as: "createdBy",
        include: [{ model: Role, as: "role", attributes: ["id", "name"] }],
      },
    ],
    order: [["scheduledAt", "ASC"]],
    limit: Math.min(Number(filters.limit) || 20, 100),
    offset: Math.max(Number(filters.offset) || 0, 0),
    distinct: true,
  });

  const followUpIds = result.rows.map((r) => r.id);
  const updatedByMap = {};
  if (followUpIds.length > 0) {
    const logs = await AuditLog.findAll({
      where: {
        companyId,
        entityType: "FollowUp",
        entityId: { [Op.in]: followUpIds },
      },
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "firstName", "lastName", "email"],
          include: [{ model: Role, as: "role", attributes: ["id", "name"] }],
          required: false,
        },
      ],
      order: [["occurredAt", "DESC"]],
    });
    for (const log of logs) {
      if (log.entityId && !updatedByMap[log.entityId] && log.user) {
        updatedByMap[log.entityId] = log.user;
      }
    }
  }

  result.rows = result.rows.map((row) => {
    const plain = row.toJSON();
    plain.updatedBy = updatedByMap[row.id] || plain.createdBy || null;
    return plain;
  });

  return result;
};

exports.getFollowUpById = async (id, companyId) => {
  const followUp = await FollowUp.findOne({
    where: { id, companyId },
    include: [
      { model: Lead, as: "lead" },
      { model: User, as: "assignedTo" },
      { model: User, as: "createdBy" },
    ],
  });

  if (!followUp) {
    throw Object.assign(new Error("Follow-up not found"), {
      statusCode: 404,
    });
  }

  return followUp;
};

exports.updateFollowUp = async (id, companyId, data, changedById = null) => {
  const followUp = await FollowUp.findOne({
    where: { id, companyId },
  });

  if (!followUp) {
    throw Object.assign(new Error("Follow-up not found"), {
      statusCode: 404,
    });
  }

  if (
    data.status &&
    !Object.values(FOLLOW_UP_STATUS).includes(data.status)
  ) {
    throw Object.assign(new Error("Invalid follow-up status"), {
      statusCode: 400,
    });
  }

  if (
    data.type &&
    !Object.values(FOLLOW_UP_TYPE).includes(data.type)
  ) {
    throw Object.assign(new Error("Invalid follow-up type"), {
      statusCode: 400,
    });
  }

  await followUp.update(data);

  if (changedById) {
    await AuditLog.create({
      companyId,
      userId: changedById,
      action: "follow_up.updated",
      entityType: "FollowUp",
      entityId: followUp.id,
      newValues: {
        status: followUp.status,
        type: followUp.type,
        scheduledAt: followUp.scheduledAt,
      },
      occurredAt: new Date(),
    });
  }

  return followUp;
};

exports.completeFollowUp = async (id, companyId, outcome, changedById = null) => {
  return sequelize.transaction(async (transaction) => {
    const followUp = await FollowUp.findOne({
      where: { id, companyId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!followUp) {
      throw Object.assign(new Error("Follow-up not found"), {
        statusCode: 404,
      });
    }

    if (followUp.status === FOLLOW_UP_STATUS.COMPLETED) {
      throw Object.assign(new Error("Follow-up is already completed"), {
        statusCode: 409,
      });
    }

    await followUp.update(
      {
        status: FOLLOW_UP_STATUS.COMPLETED,
        completedAt: new Date(),
        outcome: outcome || null,
      },
      { transaction }
    );

    await Activity.create(
      {
        companyId,
        leadId: followUp.leadId,
        userId: changedById || followUp.assignedToId,
        activityType: LEAD_ACTIVITY_TYPE.FOLLOW_UP,
        title: "Follow-up completed",
        description: outcome || null,
        occurredAt: new Date(),
      },
      { transaction }
    );

    if (changedById) {
      await AuditLog.create(
        {
          companyId,
          userId: changedById,
          action: "follow_up.completed",
          entityType: "FollowUp",
          entityId: followUp.id,
          newValues: {
            status: FOLLOW_UP_STATUS.COMPLETED,
            outcome: outcome || null,
          },
          occurredAt: new Date(),
        },
        { transaction }
      );
    }

    return followUp;
  });
};

exports.deleteFollowUp = async (id, companyId) => {
  const followUp = await FollowUp.findOne({
    where: { id, companyId },
  });

  if (!followUp) {
    throw Object.assign(new Error("Follow-up not found"), {
      statusCode: 404,
    });
  }

  await followUp.destroy();

  return { message: "Follow-up deleted successfully" };
};