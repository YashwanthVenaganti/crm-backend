const { Op } = require("sequelize");
const {
  Notification,
  CompanySetting,
  Company,
  User,
  Role,
  Lead,
  FollowUp,
  Task,
  Activity,
} = require("../models");
const {
  PAGINATION,
  USER_STATUS,
  NOTIFICATION_TYPE,
  NOTIFICATION_CHANNEL,
  DEFAULT_NOTIFICATION_SETTINGS,
} = require("../constants");
const { sendEmail } = require("../utils/sendEmail");

const NOTIFICATION_SETTINGS_KEY = "notification_settings";

const mergeNotificationSettings = (raw = {}) => ({
  channels: {
    ...DEFAULT_NOTIFICATION_SETTINGS.channels,
    ...(raw?.channels || {}),
  },
  intervals: {
    ...DEFAULT_NOTIFICATION_SETTINGS.intervals,
    ...(raw?.intervals || {}),
    upcomingFollowUpMinutes: Math.max(
      Number(raw?.intervals?.upcomingFollowUpMinutes ?? DEFAULT_NOTIFICATION_SETTINGS.intervals.upcomingFollowUpMinutes) || 30,
      5
    ),
    leadNotContactedHours: Math.max(
      Number(raw?.intervals?.leadNotContactedHours ?? DEFAULT_NOTIFICATION_SETTINGS.intervals.leadNotContactedHours) || 24,
      1
    ),
    leadInactiveDays: Math.max(
      Number(raw?.intervals?.leadInactiveDays ?? DEFAULT_NOTIFICATION_SETTINGS.intervals.leadInactiveDays) || 7,
      1
    ),
    escalationCheckMinutes: Math.max(
      Number(raw?.intervals?.escalationCheckMinutes ?? DEFAULT_NOTIFICATION_SETTINGS.intervals.escalationCheckMinutes) || 15,
      1
    ),
  },
  events: {
    ...DEFAULT_NOTIFICATION_SETTINGS.events,
    ...(raw?.events || {}),
  },
});

const getNotificationSettings = async (companyId) => {
  if (!companyId) return mergeNotificationSettings();
  const setting = await CompanySetting.findOne({
    where: { companyId, settingKey: NOTIFICATION_SETTINGS_KEY },
  });
  return mergeNotificationSettings(setting?.settingValue || {});
};

const updateNotificationSettings = async (companyId, payload = {}, updatedById = null) => {
  const merged = mergeNotificationSettings(payload);
  const existing = await CompanySetting.findOne({
    where: { companyId, settingKey: NOTIFICATION_SETTINGS_KEY },
  });

  if (existing) {
    await existing.update({
      settingValue: merged,
      updatedById,
    });
  } else {
    await CompanySetting.create({
      companyId,
      settingKey: NOTIFICATION_SETTINGS_KEY,
      settingValue: merged,
      category: "notifications",
      description: "CRM notification channels, reminder intervals, and escalation durations",
      updatedById,
    });
  }

  return merged;
};

const getManagersAndAdmins = async (companyId, transaction = null) => {
  const users = await User.findAll({
    where: { companyId, status: USER_STATUS.ACTIVE },
    include: [
      {
        model: Role,
        as: "role",
        required: true,
        attributes: ["id", "name", "isSystemRole"],
      },
    ],
    attributes: ["id", "firstName", "lastName", "email", "mobile"],
    transaction,
  });

  return users.filter((u) => {
    const roleName = String(u.role?.name || "").toLowerCase();
    return (
      Boolean(u.role?.isSystemRole) ||
      roleName.includes("admin") ||
      roleName.includes("manager")
    );
  });
};

const getManagersAndAdminIds = async (companyId, transaction = null) => {
  const users = await getManagersAndAdmins(companyId, transaction);
  return users.map((u) => u.id);
};

const dispatchExternalChannels = async ({
  users,
  settings,
  type,
  title,
  message,
}) => {
  if (!Array.isArray(users) || users.length === 0) return;

  if (settings.channels?.email) {
    const emailTargets = users.filter((u) => u.email);
    await Promise.allSettled(
      emailTargets.map((u) =>
        sendEmail({
          to: u.email,
          subject: `[CRM] ${title}`,
          text: `${title}\n\n${message}\n\nEvent: ${type}`,
          html: `
            <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
              <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#2563eb;margin-bottom:6px;">CRM Notification</div>
              <h2 style="margin:0 0 10px;font-size:18px;color:#0f172a;">${title}</h2>
              <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#334155;">${message}</p>
              <div style="font-size:12px;color:#64748b;border-top:1px solid #f1f5f9;padding-top:10px;">Event: ${type}</div>
            </div>
          `,
        })
      )
    );
  }
};

const notifyUsers = async ({
  companyId,
  userIds = [],
  type,
  title,
  message,
  entityType = null,
  entityId = null,
  metadata = {},
  transaction = null,
}) => {
  if (!companyId || !type || !title || !message) return [];

  const uniqueUserIds = Array.from(
    new Set((userIds || []).filter(Boolean))
  );
  if (uniqueUserIds.length === 0) return [];

  const settings = await getNotificationSettings(companyId);
  if (settings.events?.[type] === false) {
    return [];
  }

  const activeChannels = [];
  if (settings.channels?.inApp !== false) activeChannels.push(NOTIFICATION_CHANNEL.IN_APP);
  if (settings.channels?.email) activeChannels.push(NOTIFICATION_CHANNEL.EMAIL);
  if (settings.channels?.whatsapp) activeChannels.push(NOTIFICATION_CHANNEL.WHATSAPP);
  if (settings.channels?.sms) activeChannels.push(NOTIFICATION_CHANNEL.SMS);

  const enrichedMetadata = {
    ...(metadata || {}),
    channelsRequested: activeChannels,
    browserPush: Boolean(settings.channels?.browserPush),
  };

  let created = [];
  if (settings.channels?.inApp !== false) {
    created = await Notification.bulkCreate(
      uniqueUserIds.map((userId) => ({
        companyId,
        userId,
        type,
        title,
        message,
        entityType,
        entityId,
        channel: NOTIFICATION_CHANNEL.IN_APP,
        metadata: enrichedMetadata,
      })),
      { transaction }
    );
  }

  if (settings.channels?.email) {
    const recipients = await User.findAll({
      where: { id: { [Op.in]: uniqueUserIds }, companyId },
      attributes: ["id", "email", "firstName", "lastName", "mobile"],
      transaction,
    });
    // Fire email dispatch asynchronously without blocking DB transaction
    Promise.resolve().then(() =>
      dispatchExternalChannels({
        users: recipients,
        settings,
        type,
        title,
        message,
      }).catch(() => {})
    );
  }

  return created;
};

const hasExistingNotification = async ({ companyId, type, entityType, entityId, since = null }) => {
  const where = {
    companyId,
    type,
    entityType,
    entityId,
  };
  if (since) {
    where.createdAt = { [Op.gte]: since };
  }
  const existing = await Notification.findOne({
    where,
    attributes: ["id"],
    paranoid: false,
  });
  return Boolean(existing);
};

const processScheduledNotificationChecksForCompany = async (companyId) => {
  const settings = await getNotificationSettings(companyId);
  const now = new Date();
  const upcomingMinutes = settings.intervals.upcomingFollowUpMinutes || 30;
  const upcomingWindowEnd = new Date(now.getTime() + upcomingMinutes * 60 * 1000);
  const notContactedCutoff = new Date(
    now.getTime() - (settings.intervals.leadNotContactedHours || 24) * 60 * 60 * 1000
  );
  const inactiveCutoff = new Date(
    now.getTime() - (settings.intervals.leadInactiveDays || 7) * 24 * 60 * 60 * 1000
  );

  const managerAdminIds = await getManagersAndAdminIds(companyId);
  let generatedCount = 0;

  // 1. Upcoming Follow-ups -> Assigned Executive
  if (settings.events?.[NOTIFICATION_TYPE.UPCOMING_FOLLOW_UP] !== false) {
    const upcomingFollowUps = await FollowUp.findAll({
      where: {
        companyId,
        status: { [Op.in]: ["pending", "rescheduled"] },
        scheduledAt: { [Op.between]: [now, upcomingWindowEnd] },
      },
      include: [{ model: Lead, as: "lead", attributes: ["id", "firstName", "lastName", "leadNumber", "assignedToId"] }],
    });

    for (const fu of upcomingFollowUps) {
      const targetUserId = fu.assignedToId || fu.lead?.assignedToId;
      if (!targetUserId) continue;
      const alreadySent = await hasExistingNotification({
        companyId,
        type: NOTIFICATION_TYPE.UPCOMING_FOLLOW_UP,
        entityType: "FollowUp",
        entityId: fu.id,
      });
      if (alreadySent) continue;

      const leadLabel =
        `${fu.lead?.firstName || ""} ${fu.lead?.lastName || ""}`.trim() ||
        fu.lead?.leadNumber ||
        "Lead";
      await notifyUsers({
        companyId,
        userIds: [targetUserId],
        type: NOTIFICATION_TYPE.UPCOMING_FOLLOW_UP,
        title: "Upcoming Follow-up Reminder",
        message: `Follow-up (${fu.type}) for ${leadLabel} is scheduled at ${new Date(fu.scheduledAt).toLocaleString()}.`,
        entityType: "FollowUp",
        entityId: fu.id,
        metadata: { leadId: fu.leadId, scheduledAt: fu.scheduledAt },
      });
      generatedCount += 1;
    }
  }

  // 2. Overdue Follow-ups -> Executive / Manager
  if (settings.events?.[NOTIFICATION_TYPE.OVERDUE_FOLLOW_UP] !== false) {
    const overdueFollowUps = await FollowUp.findAll({
      where: {
        companyId,
        status: { [Op.in]: ["pending", "rescheduled"] },
        scheduledAt: { [Op.lt]: now },
      },
      include: [{ model: Lead, as: "lead", attributes: ["id", "firstName", "lastName", "leadNumber", "assignedToId"] }],
    });

    for (const fu of overdueFollowUps) {
      const alreadySent = await hasExistingNotification({
        companyId,
        type: NOTIFICATION_TYPE.OVERDUE_FOLLOW_UP,
        entityType: "FollowUp",
        entityId: fu.id,
      });
      if (alreadySent) continue;

      const execId = fu.assignedToId || fu.lead?.assignedToId;
      const recipients = [
        ...(execId ? [execId] : []),
        ...(settings.intervals.escalateOverdueToManager ? managerAdminIds : []),
      ];
      if (recipients.length === 0) continue;

      const leadLabel =
        `${fu.lead?.firstName || ""} ${fu.lead?.lastName || ""}`.trim() ||
        fu.lead?.leadNumber ||
        "Lead";
      await notifyUsers({
        companyId,
        userIds: recipients,
        type: NOTIFICATION_TYPE.OVERDUE_FOLLOW_UP,
        title: "Overdue Follow-up Alert",
        message: `Follow-up (${fu.type}) for ${leadLabel} was due on ${new Date(fu.scheduledAt).toLocaleString()} and is overdue.`,
        entityType: "FollowUp",
        entityId: fu.id,
        metadata: { leadId: fu.leadId, scheduledAt: fu.scheduledAt },
      });
      generatedCount += 1;
    }
  }

  // 3. Task Overdue -> User / Manager
  if (settings.events?.[NOTIFICATION_TYPE.TASK_OVERDUE] !== false) {
    const overdueTasks = await Task.findAll({
      where: {
        companyId,
        status: { [Op.notIn]: ["completed", "cancelled"] },
        dueAt: { [Op.lt]: now },
      },
    });

    for (const task of overdueTasks) {
      const alreadySent = await hasExistingNotification({
        companyId,
        type: NOTIFICATION_TYPE.TASK_OVERDUE,
        entityType: "Task",
        entityId: task.id,
      });
      if (alreadySent) continue;

      const recipients = [
        ...(task.assignedToId ? [task.assignedToId] : []),
        ...(settings.intervals.escalateOverdueToManager ? managerAdminIds : []),
      ];
      if (recipients.length === 0) continue;

      await notifyUsers({
        companyId,
        userIds: recipients,
        type: NOTIFICATION_TYPE.TASK_OVERDUE,
        title: "Task Overdue Alert",
        message: `Task "${task.title}" was due on ${new Date(task.dueAt).toLocaleString()} and is overdue.`,
        entityType: "Task",
        entityId: task.id,
        metadata: { dueAt: task.dueAt },
      });
      generatedCount += 1;
    }
  }

  // 4. Lead Not Contacted SLA -> Executive / Manager
  if (settings.events?.[NOTIFICATION_TYPE.LEAD_NOT_CONTACTED] !== false) {
    const candidateLeads = await Lead.findAll({
      where: {
        companyId,
        status: "open",
        createdAt: { [Op.lt]: notContactedCutoff },
      },
      attributes: ["id", "firstName", "lastName", "leadNumber", "assignedToId", "createdAt"],
    });

    for (const lead of candidateLeads) {
      const alreadySent = await hasExistingNotification({
        companyId,
        type: NOTIFICATION_TYPE.LEAD_NOT_CONTACTED,
        entityType: "Lead",
        entityId: lead.id,
      });
      if (alreadySent) continue;

      const contactActivity = await Activity.findOne({
        where: {
          companyId,
          leadId: lead.id,
          activityType: { [Op.in]: ["call", "email", "meeting", "follow_up"] },
        },
        attributes: ["id"],
      });
      if (contactActivity) continue;

      const recipients = [
        ...(lead.assignedToId ? [lead.assignedToId] : []),
        ...managerAdminIds,
      ];
      if (recipients.length === 0) continue;

      const leadLabel =
        `${lead.firstName || ""} ${lead.lastName || ""}`.trim() || lead.leadNumber;
      await notifyUsers({
        companyId,
        userIds: recipients,
        type: NOTIFICATION_TYPE.LEAD_NOT_CONTACTED,
        title: "Lead Not Contacted SLA Alert",
        message: `Lead ${leadLabel} (${lead.leadNumber}) has not been contacted within ${settings.intervals.leadNotContactedHours} hours.`,
        entityType: "Lead",
        entityId: lead.id,
        metadata: { slaHours: settings.intervals.leadNotContactedHours },
      });
      generatedCount += 1;
    }
  }

  // 5. Lead Inactive for Specified Days -> Executive / Manager
  if (settings.events?.[NOTIFICATION_TYPE.LEAD_INACTIVE] !== false) {
    const inactiveLeads = await Lead.findAll({
      where: {
        companyId,
        status: "open",
        updatedAt: { [Op.lt]: inactiveCutoff },
      },
      attributes: ["id", "firstName", "lastName", "leadNumber", "assignedToId", "updatedAt"],
    });

    for (const lead of inactiveLeads) {
      const alreadySent = await hasExistingNotification({
        companyId,
        type: NOTIFICATION_TYPE.LEAD_INACTIVE,
        entityType: "Lead",
        entityId: lead.id,
        since: inactiveCutoff,
      });
      if (alreadySent) continue;

      const recipients = [
        ...(lead.assignedToId ? [lead.assignedToId] : []),
        ...managerAdminIds,
      ];
      if (recipients.length === 0) continue;

      const leadLabel =
        `${lead.firstName || ""} ${lead.lastName || ""}`.trim() || lead.leadNumber;
      await notifyUsers({
        companyId,
        userIds: recipients,
        type: NOTIFICATION_TYPE.LEAD_INACTIVE,
        title: "Inactive Lead Alert",
        message: `Lead ${leadLabel} (${lead.leadNumber}) has been inactive for over ${settings.intervals.leadInactiveDays} days.`,
        entityType: "Lead",
        entityId: lead.id,
        metadata: { inactiveDays: settings.intervals.leadInactiveDays },
      });
      generatedCount += 1;
    }
  }

  return { generatedCount };
};

const processScheduledNotificationChecks = async (companyId = null) => {
  if (companyId) {
    return processScheduledNotificationChecksForCompany(companyId);
  }
  const companies = await Company.findAll({ attributes: ["id"] });
  let totalGenerated = 0;
  for (const company of companies) {
    const res = await processScheduledNotificationChecksForCompany(company.id);
    totalGenerated += res.generatedCount || 0;
  }
  return { generatedCount: totalGenerated };
};

const createNotification = async (data) => {
  return Notification.create(data);
};

const getUserNotifications = async (companyId, userId, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit) || PAGINATION.DEFAULT_LIMIT, 1),
    PAGINATION.MAX_LIMIT
  );

  const where = {
    companyId,
    userId,
  };

  if (query.isRead !== undefined) {
    where.isRead = query.isRead === "true" || query.isRead === true;
  }

  if (query.type) {
    where.type = query.type;
  }

  const { count, rows } = await Notification.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    notifications: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getUnreadCount = async (companyId, userId) => {
  return Notification.count({
    where: {
      companyId,
      userId,
      isRead: false,
    },
  });
};

const markAsRead = async (id, companyId, userId) => {
  const notification = await Notification.findOne({
    where: { id, companyId, userId },
  });

  if (!notification) {
    const error = new Error("Notification not found.");
    error.statusCode = 404;
    throw error;
  }

  if (!notification.isRead) {
    await notification.update({
      isRead: true,
      readAt: new Date(),
    });
  }

  return notification;
};

const markAllAsRead = async (companyId, userId) => {
  await Notification.update(
    {
      isRead: true,
      readAt: new Date(),
    },
    {
      where: {
        companyId,
        userId,
        isRead: false,
      },
    }
  );

  return { message: "All notifications marked as read." };
};

const deleteNotification = async (id, companyId, userId) => {
  const notification = await Notification.findOne({
    where: { id, companyId, userId },
  });

  if (!notification) {
    const error = new Error("Notification not found.");
    error.statusCode = 404;
    throw error;
  }

  await notification.destroy();

  return { message: "Notification deleted successfully." };
};

module.exports = {
  createNotification,
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getNotificationSettings,
  updateNotificationSettings,
  getManagersAndAdminIds,
  notifyUsers,
  processScheduledNotificationChecks,
};
