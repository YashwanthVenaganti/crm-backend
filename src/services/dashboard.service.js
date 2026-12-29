const { Op, fn, col } = require("sequelize");

const {
  Lead,
  Deal,
  FollowUp,
  Task,
  Activity,
  LeadSource,
  Pipeline,
  PipelineStage,
  User,
} = require("../models");

const {
  LEAD_STATUS,
  LEAD_TEMPERATURE,
  FOLLOW_UP_STATUS,
  TASK_STATUS,
  USER_STATUS,
} = require("../constants");

const getDateFilter = (startDate, endDate) => {
  if (!startDate || !endDate) return {};

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start > end
  ) {
    throw Object.assign(new Error("Invalid date range"), {
      statusCode: 400,
    });
  }

  return {
    [Op.between]: [start, end],
  };
};

exports.getDashboardSummary = async ({
  companyId,
  userId,
  startDate,
  endDate,
}) => {
  const leadWhere = { companyId };
  const dealWhere = { companyId };
  const followUpWhere = { companyId };
  const taskWhere = { companyId };

  if (userId) {
    leadWhere.assignedToId = userId;
    dealWhere.ownerId = userId;
    followUpWhere.assignedToId = userId;
    taskWhere.assignedToId = userId;
  }

  if (startDate && endDate) {
    const dateRange = getDateFilter(startDate, endDate);

    leadWhere.createdAt = dateRange;
    dealWhere.createdAt = dateRange;
  }

  const baseLeadWhere = { companyId };
  if (userId) {
    baseLeadWhere.assignedToId = userId;
  }

  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const nextYearStart = new Date(now.getFullYear() + 1, 0, 1);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  const pipelineStages = await PipelineStage.findAll({
    include: [
      {
        model: Pipeline,
        as: "pipeline",
        where: { companyId, isActive: true },
        attributes: [],
      },
    ],
    where: { isActive: true },
    attributes: ["id", "outcome", "key", "position"],
    order: [["position", "ASC"]],
  });

  const lastOpenStage = pipelineStages
    .filter((s) => s.outcome !== "lost")
    .slice(-1)[0];

  const wonStageIds = pipelineStages
    .filter(
      (s) =>
        s.outcome === "won" ||
        s.key === "closed_won" ||
        (lastOpenStage && s.id === lastOpenStage.id)
    )
    .map((s) => s.id);
  const lostStageIds = pipelineStages
    .filter((s) => s.outcome === "lost" || s.key === "closed_lost")
    .map((s) => s.id);

  const wonWhere =
    wonStageIds.length > 0
      ? {
          [Op.or]: [
            { status: LEAD_STATUS.WON },
            { stageId: { [Op.in]: wonStageIds } },
          ],
        }
      : { status: LEAD_STATUS.WON };

  const lostWhere =
    lostStageIds.length > 0
      ? {
          [Op.or]: [
            { status: LEAD_STATUS.LOST },
            { stageId: { [Op.in]: lostStageIds } },
          ],
        }
      : { status: LEAD_STATUS.LOST };

  const [
    totalLeads,
    newLeads,
    qualifiedLeads,
    hotLeads,
    warmLeads,
    coldLeads,
    convertedLeads,
    lostLeads,
    unassignedLeads,
    thisMonthLeads,
    lastMonthLeads,
    thisMonthLeadsList,
    currentYearLeads,
    totalDeals,
    wonDeals,
    totalRevenue,
    pendingFollowUps,
    todayFollowUps,
    overdueFollowUps,
    pendingTasks,
  ] = await Promise.all([
    Lead.count({ where: leadWhere }),

    Lead.count({
      where: {
        ...leadWhere,
        status: LEAD_STATUS.OPEN,
      },
    }),

    Lead.count({
      where: {
        ...leadWhere,
        ...wonWhere,
      },
    }),

    Lead.count({
      where: {
        ...leadWhere,
        temperature: LEAD_TEMPERATURE.HOT,
      },
    }),

    Lead.count({
      where: {
        ...leadWhere,
        temperature: LEAD_TEMPERATURE.WARM,
      },
    }),

    Lead.count({
      where: {
        ...leadWhere,
        temperature: LEAD_TEMPERATURE.COLD,
      },
    }),

    Lead.count({
      where: {
        ...leadWhere,
        ...wonWhere,
      },
    }),

    Lead.count({
      where: {
        ...leadWhere,
        ...lostWhere,
      },
    }),

    Lead.count({
      where: {
        ...leadWhere,
        assignedToId: null,
      },
    }),

    Lead.count({
      where: {
        ...baseLeadWhere,
        createdAt: {
          [Op.gte]: thisMonthStart,
          [Op.lt]: nextMonthStart,
        },
      },
    }),

    Lead.count({
      where: {
        ...baseLeadWhere,
        createdAt: {
          [Op.gte]: lastMonthStart,
          [Op.lt]: thisMonthStart,
        },
      },
    }),

    Lead.findAll({
      where: {
        ...baseLeadWhere,
        createdAt: {
          [Op.gte]: thisMonthStart,
          [Op.lt]: nextMonthStart,
        },
      },
      attributes: [
        "id",
        "leadNumber",
        "firstName",
        "lastName",
        "temperature",
        "status",
        "createdAt",
      ],
      order: [["createdAt", "DESC"]],
      limit: 10,
    }),

    Lead.findAll({
      where: {
        ...baseLeadWhere,
        createdAt: {
          [Op.gte]: yearStart,
          [Op.lt]: nextYearStart,
        },
      },
      attributes: ["createdAt"],
      raw: true,
    }),

    Deal.count({ where: dealWhere }),

    Deal.count({
      where: {
        ...dealWhere,
        status: LEAD_STATUS.WON,
      },
    }),

    Deal.sum("value", {
      where: {
        ...dealWhere,
        status: LEAD_STATUS.WON,
      },
    }),

    FollowUp.count({
      where: {
        ...followUpWhere,
        status: {
          [Op.in]: [FOLLOW_UP_STATUS.PENDING, FOLLOW_UP_STATUS.RESCHEDULED],
        },
      },
    }),

    FollowUp.count({
      where: {
        ...followUpWhere,
        status: {
          [Op.in]: [FOLLOW_UP_STATUS.PENDING, FOLLOW_UP_STATUS.RESCHEDULED],
        },
        scheduledAt: {
          [Op.gte]: todayStart,
          [Op.lt]: tomorrowStart,
        },
      },
    }),

    FollowUp.count({
      where: {
        ...followUpWhere,
        status: {
          [Op.in]: [FOLLOW_UP_STATUS.PENDING, FOLLOW_UP_STATUS.RESCHEDULED],
        },
        scheduledAt: { [Op.lt]: new Date() },
      },
    }),

    Task.count({
      where: {
        ...taskWhere,
        status: {
          [Op.in]: [
            TASK_STATUS.PENDING,
            TASK_STATUS.IN_PROGRESS,
          ],
        },
      },
    }),
  ]);

  const conversionRate =
    totalLeads > 0
      ? Number(((convertedLeads / totalLeads) * 100).toFixed(1))
      : 0;

  let monthlyGrowthPercent = 0;
  if (lastMonthLeads > 0) {
    monthlyGrowthPercent = Number(
      (((thisMonthLeads - lastMonthLeads) / lastMonthLeads) * 100).toFixed(1)
    );
  } else if (thisMonthLeads > 0) {
    monthlyGrowthPercent = 100;
  }

  const monthlyTrend = Array(12).fill(0);
  currentYearLeads.forEach((row) => {
    const d = new Date(row.createdAt);
    if (!Number.isNaN(d.getTime())) {
      monthlyTrend[d.getMonth()] += 1;
    }
  });

  return {
    leads: {
      total: totalLeads,
      new: newLeads,
      qualified: qualifiedLeads,
      unassigned: unassignedLeads,
      hot: hotLeads,
      warm: warmLeads,
      cold: coldLeads,
      converted: convertedLeads,
      lost: lostLeads,
      conversionRate,
      thisMonth: thisMonthLeads,
      lastMonth: lastMonthLeads,
      monthlyGrowthPercent,
      thisMonthList: thisMonthLeadsList,
      monthlyTrend,
    },
    deals: {
      total: totalDeals,
      won: wonDeals,
      revenue: Number(totalRevenue || 0),
    },
    followUps: {
      pending: pendingFollowUps,
      today: todayFollowUps,
      overdue: overdueFollowUps,
    },
    tasks: {
      pending: pendingTasks,
    },
  };
};

exports.getLeadPipelineSummary = async (companyId) => {
  return Pipeline.findAll({
    where: {
      companyId,
      isActive: true,
    },
    include: [
      {
        model: PipelineStage,
        as: "stages",
        include: [
          {
            model: Lead,
            as: "leads",
            attributes: ["id"],
          },
        ],
      },
    ],
    order: [
      ["createdAt", "ASC"],
      [{ model: PipelineStage, as: "stages" }, "position", "ASC"],
    ],
  });
};

exports.getLeadSourceSummary = async (companyId) => {
  return LeadSource.findAll({
    where: {
      companyId,
      isActive: true,
    },
    include: [
      {
        model: Lead,
        as: "leads",
        attributes: ["id"],
      },
    ],
  });
};

exports.getRecentActivities = async (companyId, limit = 10) => {
  return Activity.findAll({
    where: { companyId },
    include: [
      { model: Lead, as: "lead" },
      { model: User, as: "user" },
    ],
    order: [["occurredAt", "DESC"]],
    limit: Math.min(Math.max(Number(limit) || 10, 1), 50),
  });
};

exports.getUpcomingFollowUps = async (companyId, userId) => {
  const where = {
    companyId,
    status: FOLLOW_UP_STATUS.PENDING,
    scheduledAt: {
      [Op.gte]: new Date(),
    },
  };

  if (userId) {
    where.assignedToId = userId;
  }

  return FollowUp.findAll({
    where,
    include: [
      { model: Lead, as: "lead" },
      { model: User, as: "assignedTo" },
    ],
    order: [["scheduledAt", "ASC"]],
    limit: 20,
  });
};