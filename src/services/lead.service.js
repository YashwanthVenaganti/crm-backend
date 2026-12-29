const { Op } = require("sequelize");

const {
  Lead,
  LeadSource,
  Pipeline,
  PipelineStage,
  User,
  Role,
  Organization,
  Contact,
  LeadAssignmentHistory,
  LeadStatusHistory,
  Activity,
  AuditLog,
  Notification,
  sequelize,
} = require("../models");

const {
  LEAD_STATUS,
  LEAD_ACTIVITY_TYPE,
  USER_STATUS,
  NOTIFICATION_TYPE,
} = require("../constants");

const assignmentRuleService = require("./assignmentRule.service");
const notificationService = require("./notification.service");

const notifySuperAdmins = async (
  companyId,
  { type, title, message, entityType = "Lead", entityId = null },
  transaction
) => {
  const superAdmins = await User.findAll({
    where: { companyId, status: USER_STATUS.ACTIVE },
    include: [
      {
        model: Role,
        as: "role",
        where: {
          [Op.or]: [{ isSystemRole: true }, { name: "Super Admin" }],
        },
        required: true,
      },
    ],
    attributes: ["id"],
    transaction,
  });

  if (superAdmins.length === 0) return;

  await Notification.bulkCreate(
    superAdmins.map((admin) => ({
      companyId,
      userId: admin.id,
      type,
      title,
      message,
      entityType,
      entityId,
    })),
    { transaction }
  );
};

exports.createLead = async (data) => {
  return sequelize.transaction(async (transaction) => {
    if (!data.skipContactCheck && !data.email && !data.phone) {
      throw Object.assign(
        new Error("Lead must have an email address or phone number"),
        { statusCode: 400 }
      );
    }

    if (data.sourceId) {
      const source = await LeadSource.findOne({
        where: {
          id: data.sourceId,
          companyId: data.companyId,
          isActive: true,
        },
        transaction,
      });

      if (!source) {
        throw Object.assign(new Error("Lead source not found"), {
          statusCode: 404,
        });
      }
    }

    if (data.pipelineId) {
      const pipeline = await Pipeline.findOne({
        where: {
          id: data.pipelineId,
          companyId: data.companyId,
          isActive: true,
        },
        transaction,
      });

      if (!pipeline) {
        throw Object.assign(new Error("Pipeline not found"), {
          statusCode: 404,
        });
      }
    }

    if (data.stageId) {
      const stage = await PipelineStage.findOne({
        where: {
          id: data.stageId,
          pipelineId: data.pipelineId,
          isActive: true,
        },
        transaction,
      });

      if (!stage) {
        throw Object.assign(new Error("Invalid pipeline stage"), {
          statusCode: 400,
        });
      }
    }

    if (data.assignedToId) {
      const user = await User.findOne({
        where: {
          id: data.assignedToId,
          companyId: data.companyId,
          status: USER_STATUS.ACTIVE,
        },
        transaction,
      });

      if (!user) {
        throw Object.assign(new Error("Assigned user not found"), {
          statusCode: 404,
        });
      }
    }

    let autoAssignedUser = null;
    if (!data.assignedToId) {
      autoAssignedUser = await assignmentRuleService.getNextRoundRobinUser(
        data.companyId,
        transaction
      );
    }

    const lead = await Lead.create(
      {
        ...data,
        leadNumber:
          data.leadNumber ||
          `LD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`,
        assignedToId: data.assignedToId || autoAssignedUser?.id || null,
        status: data.status || LEAD_STATUS.OPEN,
        email: data.email?.toLowerCase().trim() || null,
      },
      { transaction }
    );

    const leadDisplayName = `${lead.firstName || ""} ${lead.lastName || ""}`.trim();

    await AuditLog.create(
      {
        companyId: data.companyId,
        userId: data.createdById || null,
        action: "lead.created",
        entityType: "Lead",
        entityId: lead.id,
        newValues: {
          leadNumber: lead.leadNumber,
          leadName: leadDisplayName,
          assignedToId: lead.assignedToId,
          stageId: lead.stageId,
        },
        occurredAt: new Date(),
      },
      { transaction }
    );

    if (autoAssignedUser) {
      await LeadAssignmentHistory.create(
        {
          leadId: lead.id,
          previousUserId: null,
          assignedUserId: autoAssignedUser.id,
          assignedById: data.createdById || autoAssignedUser.id,
          assignedAt: new Date(),
          reason: "Round-robin automatic assignment",
        },
        { transaction }
      );

      await AuditLog.create(
        {
          companyId: data.companyId,
          userId: data.createdById || autoAssignedUser.id,
          action: "lead.assigned",
          entityType: "Lead",
          entityId: lead.id,
          oldValues: { assignedToId: null },
          newValues: {
            leadNumber: lead.leadNumber,
            leadName: leadDisplayName,
            assignedToId: autoAssignedUser.id,
            assignedToName: `${autoAssignedUser.firstName || ""} ${autoAssignedUser.lastName || ""}`.trim(),
            mode: "round_robin",
          },
          occurredAt: new Date(),
        },
        { transaction }
      );
    }

    await Activity.create(
      {
        companyId: data.companyId,
        leadId: lead.id,
        userId: data.createdById,
        activityType: LEAD_ACTIVITY_TYPE.CREATED,
        title: "Lead created",
        occurredAt: new Date(),
      },
      { transaction }
    );

    if (lead.stageId) {
      await LeadStatusHistory.create(
        {
          leadId: lead.id,
          fromStageId: null,
          toStageId: lead.stageId,
          changedById: data.createdById,
          changedAt: new Date(),
          reason: "Initial lead stage",
        },
        { transaction }
      );
    }

    const managerAdminIds = await notificationService.getManagersAndAdminIds(
      data.companyId,
      transaction
    );
    await notificationService.notifyUsers({
      companyId: data.companyId,
      userIds: managerAdminIds,
      type: NOTIFICATION_TYPE.NEW_LEAD_RECEIVED,
      title: "New Lead Received",
      message: `${leadDisplayName || "New lead"} (${lead.leadNumber}) was added.`,
      entityType: "Lead",
      entityId: lead.id,
      transaction,
    });

    if (lead.assignedToId) {
      await notificationService.notifyUsers({
        companyId: data.companyId,
        userIds: [lead.assignedToId],
        type: NOTIFICATION_TYPE.LEAD_ASSIGNED,
        title: "New Lead Assigned",
        message: `Lead ${leadDisplayName || lead.leadNumber} (${lead.leadNumber}) has been assigned to you.`,
        entityType: "Lead",
        entityId: lead.id,
        transaction,
      });
    }

    return lead;
  });
};

exports.getAllLeads = async (companyId, filters = {}) => {
  const where = { companyId };

  if (filters.status) where.status = filters.status;
  if (filters.temperature) where.temperature = filters.temperature;
  if (filters.priority) where.priority = filters.priority;
  if (filters.assignedToId) where.assignedToId = filters.assignedToId;
  if (filters.pipelineId) where.pipelineId = filters.pipelineId;
  if (filters.stageId) where.stageId = filters.stageId;
  if (filters.sourceId) where.sourceId = filters.sourceId;

  if (filters.search) {
    where[Op.or] = [
      { firstName: { [Op.iLike]: `%${filters.search}%` } },
      { lastName: { [Op.iLike]: `%${filters.search}%` } },
      { email: { [Op.iLike]: `%${filters.search}%` } },
      { phone: { [Op.iLike]: `%${filters.search}%` } },
      { leadNumber: { [Op.iLike]: `%${filters.search}%` } },
    ];
  }

  return Lead.findAndCountAll({
    where,
    include: [
      { model: LeadSource, as: "source" },
      { model: Pipeline, as: "pipeline" },
      { model: PipelineStage, as: "stage" },
      { model: User, as: "assignedTo" },
      { model: Organization, as: "organization" },
      { model: Contact, as: "contact" },
    ],
    order: [["createdAt", "DESC"]],
    limit: Math.min(Number(filters.limit) || 20, 100),
    offset: Math.max(Number(filters.offset) || 0, 0),
    distinct: true,
  });
};

exports.getLeadById = async (id, companyId) => {
  const lead = await Lead.findOne({
    where: { id, companyId },
    include: [
      { model: LeadSource, as: "source" },
      { model: Pipeline, as: "pipeline" },
      { model: PipelineStage, as: "stage" },
      { model: User, as: "assignedTo" },
      { model: User, as: "createdBy" },
      { model: Organization, as: "organization" },
      { model: Contact, as: "contact" },
    ],
  });

  if (!lead) {
    throw Object.assign(new Error("Lead not found"), {
      statusCode: 404,
    });
  }

  return lead;
};

exports.updateLead = async (id, companyId, data, changedById) => {
  return sequelize.transaction(async (transaction) => {
    const lead = await Lead.findOne({
      where: { id, companyId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!lead) {
      throw Object.assign(new Error("Lead not found"), {
        statusCode: 404,
      });
    }

    if (data.pipelineId) {
      const pipeline = await Pipeline.findOne({
        where: {
          id: data.pipelineId,
          companyId,
          isActive: true,
        },
        transaction,
      });

      if (!pipeline) {
        throw Object.assign(new Error("Pipeline not found"), {
          statusCode: 404,
        });
      }
    }

    if (data.stageId && data.stageId !== lead.stageId) {
      const targetPipelineId = data.pipelineId || lead.pipelineId;

      const stage = await PipelineStage.findOne({
        where: {
          id: data.stageId,
          pipelineId: targetPipelineId,
          isActive: true,
        },
        transaction,
      });

      if (!stage) {
        throw Object.assign(new Error("Invalid pipeline stage"), {
          statusCode: 400,
        });
      }

      const oldStage = lead.stageId
        ? await PipelineStage.findByPk(lead.stageId, { transaction })
        : null;

      await LeadStatusHistory.create(
        {
          leadId: lead.id,
          fromStageId: lead.stageId,
          toStageId: data.stageId,
          changedById,
          changedAt: new Date(),
          reason: data.stageChangeReason || null,
        },
        { transaction }
      );

      await Activity.create(
        {
          companyId,
          leadId: lead.id,
          userId: changedById,
          activityType: LEAD_ACTIVITY_TYPE.STAGE_CHANGED,
          title: "Lead stage changed",
          description: `Stage changed from ${oldStage?.name || lead.stageId || "none"} to ${stage.name}`,
          occurredAt: new Date(),
        },
        { transaction }
      );

      await AuditLog.create(
        {
          companyId,
          userId: changedById || null,
          action: "lead.stage_changed",
          entityType: "Lead",
          entityId: lead.id,
          oldValues: {
            stageId: lead.stageId || null,
            stageName: oldStage?.name || null,
          },
          newValues: {
            leadNumber: lead.leadNumber,
            leadName: `${lead.firstName || ""} ${lead.lastName || ""}`.trim(),
            stageId: stage.id,
            stageName: stage.name,
          },
          occurredAt: new Date(),
        },
        { transaction }
      );
      const actor = changedById
        ? await User.findByPk(changedById, {
            attributes: ["id", "firstName", "lastName", "email"],
            transaction,
          })
        : null;
      const actorName = actor
        ? `${actor.firstName || ""} ${actor.lastName || ""}`.trim() ||
          actor.email
        : "An employee";
      const leadName =
        `${lead.firstName || ""} ${lead.lastName || ""}`.trim() ||
        lead.leadNumber;

      await notifySuperAdmins(
        companyId,
        {
          type: "lead_stage_changed",
          title: "Pipeline Stage Updated",
          message: `${actorName} moved ${leadName} from ${oldStage?.name || "Previous"} to ${stage.name}.`,
          entityType: "Lead",
          entityId: lead.id,
        },
        transaction
      );
    }

    const previousStatus = lead.status;
    delete data.stageChangeReason;

    await lead.update(data, { transaction });

    if (
      data.status === LEAD_STATUS.WON &&
      previousStatus !== LEAD_STATUS.WON
    ) {
      const managerAdminIds = await notificationService.getManagersAndAdminIds(
        companyId,
        transaction
      );
      const leadLabel =
        `${lead.firstName || ""} ${lead.lastName || ""}`.trim() ||
        lead.leadNumber;
      await notificationService.notifyUsers({
        companyId,
        userIds: managerAdminIds,
        type: NOTIFICATION_TYPE.LEAD_CONVERTED,
        title: "Lead Converted",
        message: `Lead ${leadLabel} (${lead.leadNumber}) has been marked as Won / Converted.`,
        entityType: "Lead",
        entityId: lead.id,
        transaction,
      });
    }

    return lead;
  });
};

exports.assignLead = async (
  leadId,
  companyId,
  assignedUserId,
  assignedById,
  reason
) => {
  return sequelize.transaction(async (transaction) => {
    const lead = await Lead.findOne({
      where: { id: leadId, companyId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!lead) {
      throw Object.assign(new Error("Lead not found"), {
        statusCode: 404,
      });
    }

    const user = await User.findOne({
      where: {
        id: assignedUserId,
        companyId,
        status: USER_STATUS.ACTIVE,
      },
      transaction,
    });

    if (!user) {
      throw Object.assign(new Error("Active assigned user not found"), {
        statusCode: 404,
      });
    }

    const previousUserId = lead.assignedToId;

    await lead.update(
      { assignedToId: assignedUserId },
      { transaction }
    );

    await LeadAssignmentHistory.create(
      {
        leadId,
        previousUserId,
        assignedUserId,
        assignedById,
        assignedAt: new Date(),
        reason: reason || null,
      },
      { transaction }
    );

    await Activity.create(
      {
        companyId,
        leadId,
        userId: assignedById,
        activityType: LEAD_ACTIVITY_TYPE.ASSIGNED,
        title: "Lead assigned",
        description: `Lead assigned to ${user.firstName} ${user.lastName || ""}`,
        occurredAt: new Date(),
      },
      { transaction }
    );

    await AuditLog.create(
      {
        companyId,
        userId: assignedById || null,
        action: "lead.assigned",
        entityType: "Lead",
        entityId: lead.id,
        oldValues: { assignedToId: previousUserId || null },
        newValues: {
          leadNumber: lead.leadNumber,
          leadName: `${lead.firstName || ""} ${lead.lastName || ""}`.trim(),
          assignedToId: assignedUserId,
          assignedToName: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
          reason: reason || null,
        },
        occurredAt: new Date(),
      },
      { transaction }
    );

    const leadLabel =
      `${lead.firstName || ""} ${lead.lastName || ""}`.trim() ||
      lead.leadNumber;

    if (previousUserId && previousUserId !== assignedUserId) {
      await notificationService.notifyUsers({
        companyId,
        userIds: [previousUserId, assignedUserId],
        type: NOTIFICATION_TYPE.LEAD_REASSIGNED,
        title: "Lead Reassigned",
        message: `Lead ${leadLabel} (${lead.leadNumber}) was reassigned to ${user.firstName || ""} ${user.lastName || ""}`.trim() + ".",
        entityType: "Lead",
        entityId: lead.id,
        metadata: { previousUserId, assignedUserId },
        transaction,
      });
    } else {
      await notificationService.notifyUsers({
        companyId,
        userIds: [assignedUserId],
        type: NOTIFICATION_TYPE.LEAD_ASSIGNED,
        title: "New Lead Assigned",
        message: `Lead ${leadLabel} (${lead.leadNumber}) has been assigned to you.`,
        entityType: "Lead",
        entityId: lead.id,
        transaction,
      });
    }

    return lead;
  });
};

exports.deleteLead = async (id, companyId) => {
  const lead = await Lead.findOne({
    where: { id, companyId },
  });

  if (!lead) {
    throw Object.assign(new Error("Lead not found"), {
      statusCode: 404,
    });
  }

  await lead.destroy();

  return { message: "Lead deleted successfully" };
};

exports.getLeadActivities = async (leadId, companyId) => {
  const lead = await Lead.findOne({
    where: { id: leadId, companyId },
    attributes: ["id"],
  });

  if (!lead) {
    throw Object.assign(new Error("Lead not found"), {
      statusCode: 404,
    });
  }

  return Activity.findAll({
    where: { leadId, companyId },
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id", "firstName", "lastName", "email"],
        required: false,
      },
    ],
    order: [["occurredAt", "DESC"]],
  });
};

exports.createLeadActivity = async (leadId, companyId, userId, payload = {}) => {
  const lead = await Lead.findOne({
    where: { id: leadId, companyId },
    attributes: ["id"],
  });

  if (!lead) {
    throw Object.assign(new Error("Lead not found"), {
      statusCode: 404,
    });
  }

  const outcome = payload.outcome ? String(payload.outcome).trim() : "";
  const notes = payload.notes ? String(payload.notes).trim() : "";

  if (!notes) {
    throw Object.assign(new Error("Notes are required."), {
      statusCode: 400,
    });
  }

  const activity = await Activity.create({
    companyId,
    leadId,
    userId,
    activityType: payload.activityType || LEAD_ACTIVITY_TYPE.CALL || "call",
    title: outcome ? `Call Outcome: ${outcome}` : "Interaction logged",
    description: notes,
    metadata: { outcome: outcome || null },
    occurredAt: new Date(),
  });

  return Activity.findByPk(activity.id, {
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id", "firstName", "lastName", "email"],
        required: false,
      },
    ],
  });
};

const pickRowField = (row, keys) => {
  const entries = Object.entries(row || {});
  for (const key of keys) {
    const found = entries.find(
      ([k]) => k.trim().toLowerCase() === key.toLowerCase()
    );
    if (found && String(found[1] ?? "").trim() !== "") {
      return String(found[1]).trim();
    }
  }
  return "";
};

exports.importLeads = async (companyId, createdById, rows = []) => {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw Object.assign(new Error("No rows found in uploaded file."), {
      statusCode: 400,
    });
  }

  let defaultPipelineId = null;
  let defaultStageId = null;
  const defaultPipeline = await Pipeline.findOne({
    where: { companyId, isActive: true },
    order: [["createdAt", "ASC"]],
  });
  if (defaultPipeline) {
    defaultPipelineId = defaultPipeline.id;
    const firstStage = await PipelineStage.findOne({
      where: { pipelineId: defaultPipeline.id, isActive: true },
      order: [["position", "ASC"]],
    });
    if (firstStage) defaultStageId = firstStage.id;
  }

  const createdIds = [];
  let skippedCount = 0;

  for (const row of rows) {
    let firstName = pickRowField(row, ["firstName", "first_name", "first name"]);
    let lastName = pickRowField(row, ["lastName", "last_name", "last name"]);
    const fullName = pickRowField(row, ["fullName", "full_name", "full name", "name", "lead name"]);

    if (!firstName && fullName) {
      const parts = fullName.split(/\s+/).filter(Boolean);
      firstName = parts[0] || "";
      if (!lastName && parts.length > 1) {
        lastName = parts.slice(1).join(" ");
      }
    }

    const email = pickRowField(row, ["email", "email address", "e-mail"]).toLowerCase();
    const phone = pickRowField(row, ["phone", "mobile", "phone number", "mobile number", "contact"]);
    const companyName = pickRowField(row, ["company", "companyName", "company_name", "company name", "organization"]);
    const city = pickRowField(row, ["city", "location"]);
    const rawBudget = pickRowField(row, ["budget", "estimatedBudget", "estimated budget", "amount"]);
    const sourceName = pickRowField(row, ["source", "leadSource", "lead source"]) || "Excel / CSV";
    const tempRaw = pickRowField(row, ["temperature", "temp"]).toLowerCase();
    const priorityRaw = pickRowField(row, ["priority"]).toLowerCase();
    const notes = pickRowField(row, ["notes", "requirement", "description", "comments"]);

    if (!firstName && !email && !phone) {
      continue;
    }

    if (email || phone) {
      const dupWhere = { companyId, [Op.or]: [] };
      if (email) dupWhere[Op.or].push({ email });
      if (phone) dupWhere[Op.or].push({ phone });
      const existing = await Lead.findOne({ where: dupWhere, attributes: ["id"] });
      if (existing) {
        skippedCount += 1;
        continue;
      }
    }

    let organizationId = null;
    if (companyName) {
      const [org] = await Organization.findOrCreate({
        where: { companyId, name: companyName },
        defaults: { companyId, name: companyName },
      });
      organizationId = org.id;
    }

    const [leadSource] = await LeadSource.findOrCreate({
      where: { companyId, name: sourceName },
      defaults: {
        companyId,
        name: sourceName,
        sourceType: "other",
        isActive: true,
      },
    });

    const parsedBudget =
      rawBudget && !Number.isNaN(Number(rawBudget)) ? Number(rawBudget) : null;

    const lead = await exports.createLead({
      companyId,
      createdById,
      sourceId: leadSource.id,
      organizationId,
      pipelineId: defaultPipelineId,
      stageId: defaultStageId,
      firstName: firstName || "Imported Lead",
      lastName: lastName || null,
      email: email || null,
      phone: phone || null,
      city: city || null,
      budget: parsedBudget,
      temperature: ["hot", "warm", "cold"].includes(tempRaw) ? tempRaw : "warm",
      priority: ["low", "medium", "high", "urgent"].includes(priorityRaw)
        ? priorityRaw
        : "medium",
      requirement: notes || null,
      sourceDetails: { importedFromSheet: true },
      skipContactCheck: true,
    });

    createdIds.push(lead.id);
  }

  const leads =
    createdIds.length > 0
      ? await Lead.findAll({
          where: { id: { [Op.in]: createdIds }, companyId },
          include: [
            { model: LeadSource, as: "source" },
            { model: Pipeline, as: "pipeline" },
            { model: PipelineStage, as: "stage" },
            { model: User, as: "assignedTo" },
            { model: Organization, as: "organization" },
          ],
          order: [["createdAt", "DESC"]],
        })
      : [];

  return {
    importedCount: leads.length,
    skippedCount,
    leads,
  };
};