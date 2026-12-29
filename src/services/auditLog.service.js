const { AuditLog, User } = require("../models");
const { PAGINATION } = require("../constants");

exports.logAudit = async (
  {
    companyId,
    userId = null,
    action,
    entityType,
    entityId = null,
    oldValues = null,
    newValues = null,
    ipAddress = null,
    userAgent = null,
  },
  transaction
) => {
  return AuditLog.create(
    {
      companyId,
      userId,
      action,
      entityType,
      entityId,
      oldValues,
      newValues,
      ipAddress,
      userAgent,
      occurredAt: new Date(),
    },
    { transaction }
  );
};

exports.getAuditLogs = async (companyId, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit) || PAGINATION.DEFAULT_LIMIT, 1),
    100
  );

  const where = { companyId };
  if (query.entityType) where.entityType = query.entityType;
  if (query.action) where.action = query.action;

  const { count, rows } = await AuditLog.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id", "firstName", "lastName", "email"],
        required: false,
      },
    ],
    order: [["occurredAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    auditLogs: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};
