const { CompanySetting, User } = require("../models");
const { USER_STATUS } = require("../constants");

const SETTING_KEY = "lead_assignment_rule";

const DEFAULT_RULE = {
  mode: "manual",
  eligibleUserIds: [],
  lastAssignedIndex: -1,
  lastAssignedUserId: null,
};

const getRuleRecord = async (companyId, transaction) => {
  return CompanySetting.findOne({
    where: { companyId, settingKey: SETTING_KEY },
    transaction,
  });
};

const getEligibleUsers = async (companyId, eligibleUserIds = [], transaction) => {
  const where = {
    companyId,
    status: USER_STATUS.ACTIVE,
  };

  if (Array.isArray(eligibleUserIds) && eligibleUserIds.length > 0) {
    where.id = eligibleUserIds;
  }

  return User.findAll({
    where,
    attributes: ["id", "firstName", "lastName", "email", "designation", "status"],
    order: [
      ["createdAt", "ASC"],
      ["id", "ASC"],
    ],
    transaction,
  });
};

exports.getAssignmentRule = async (companyId) => {
  const record = await getRuleRecord(companyId);
  const value = { ...DEFAULT_RULE, ...(record?.settingValue || {}) };
  const eligibleUsers = await getEligibleUsers(companyId, value.eligibleUserIds);

  return {
    mode: value.mode,
    eligibleUserIds: value.eligibleUserIds || [],
    lastAssignedIndex: value.lastAssignedIndex ?? -1,
    lastAssignedUserId: value.lastAssignedUserId || null,
    eligibleUsers,
  };
};

exports.updateAssignmentRule = async (companyId, data, updatedById) => {
  const eligibleUserIds = Array.isArray(data.eligibleUserIds)
    ? [...new Set(data.eligibleUserIds)]
    : [];

  if (eligibleUserIds.length > 0) {
    const activeUsers = await User.findAll({
      where: {
        id: eligibleUserIds,
        companyId,
        status: USER_STATUS.ACTIVE,
      },
      attributes: ["id"],
    });

    if (activeUsers.length !== eligibleUserIds.length) {
      throw Object.assign(
        new Error("One or more selected employees are invalid or inactive."),
        { statusCode: 400 }
      );
    }
  }

  const existing = await getRuleRecord(companyId);
  const prevValue = existing?.settingValue || DEFAULT_RULE;

  const nextValue = {
    mode: data.mode,
    eligibleUserIds,
    lastAssignedIndex:
      data.mode === "round_robin" ? prevValue.lastAssignedIndex ?? -1 : -1,
    lastAssignedUserId:
      data.mode === "round_robin" ? prevValue.lastAssignedUserId || null : null,
  };

  if (existing) {
    await existing.update({
      settingValue: nextValue,
      category: "leads",
      updatedById,
    });
  } else {
    await CompanySetting.create({
      companyId,
      settingKey: SETTING_KEY,
      settingValue: nextValue,
      category: "leads",
      description: "Lead assignment rule (manual or round_robin)",
      updatedById,
    });
  }

  const eligibleUsers = await getEligibleUsers(companyId, eligibleUserIds);

  return {
    ...nextValue,
    eligibleUsers,
  };
};

exports.getNextRoundRobinUser = async (companyId, transaction) => {
  const record = await getRuleRecord(companyId, transaction);
  const rule = { ...DEFAULT_RULE, ...(record?.settingValue || {}) };

  if (rule.mode !== "round_robin") {
    return null;
  }

  const users = await getEligibleUsers(
    companyId,
    rule.eligibleUserIds,
    transaction
  );

  if (!users || users.length === 0) {
    return null;
  }

  const lastIndex = Number.isInteger(rule.lastAssignedIndex)
    ? rule.lastAssignedIndex
    : -1;
  const nextIndex = (lastIndex + 1) % users.length;
  const selectedUser = users[nextIndex];

  const updatedValue = {
    ...rule,
    lastAssignedIndex: nextIndex,
    lastAssignedUserId: selectedUser.id,
  };

  if (record) {
    await record.update({ settingValue: updatedValue }, { transaction });
  } else {
    await CompanySetting.create(
      {
        companyId,
        settingKey: SETTING_KEY,
        settingValue: updatedValue,
        category: "leads",
        description: "Lead assignment rule (manual or round_robin)",
      },
      { transaction }
    );
  }

  return selectedUser;
};
