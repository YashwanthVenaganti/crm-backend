const {
  Op,
  fn,
  col,
  literal,
} = require("sequelize");

const {
  Lead,
  LeadSource,
  Deal,
  FollowUp,
  Campaign,
  CampaignExpense,
  User,
  Pipeline,
  PipelineStage,
} = require("../models");

const buildDateFilter = (query = {}, field = "createdAt") => {
  const filter = {};

  if (query.startDate || query.endDate) {
    filter[field] = {};

    if (query.startDate) {
      filter[field][Op.gte] = new Date(query.startDate);
    }

    if (query.endDate) {
      const endDate = new Date(query.endDate);
      endDate.setHours(23, 59, 59, 999);
      filter[field][Op.lte] = endDate;
    }
  }

  return filter;
};

const buildLeadWhere = async (companyId, query = {}) => {
  const where = {
    companyId,
    ...buildDateFilter(query, "createdAt"),
  };

  if (query.sourceId) {
    where.sourceId = query.sourceId;
  }

  if (query.assignedToId) {
    where.assignedToId = query.assignedToId;
  } else if (query.teamId) {
    const teamUsers = await User.findAll({
      where: { companyId, teamId: query.teamId },
      attributes: ["id"],
      raw: true,
    });
    const ids = teamUsers.map((u) => u.id);
    where.assignedToId = ids.length > 0 ? { [Op.in]: ids } : null;
  }

  return where;
};

const getLeadReport = async (companyId, query = {}) => {
  const where = await buildLeadWhere(companyId, query);

  const [totalLeads, assignedLeads, unassignedLeads, byStatus, byTemperature, byPriority, allLeadRows] =
    await Promise.all([
      Lead.count({ where }),
      Lead.count({ where: { ...where, assignedToId: { [Op.ne]: null } } }),
      Lead.count({ where: { ...where, assignedToId: null } }),

      Lead.findAll({
        where,
        attributes: [
          "status",
          [fn("COUNT", col("id")), "count"],
        ],
        group: ["status"],
        raw: true,
      }),

      Lead.findAll({
        where,
        attributes: [
          "temperature",
          [fn("COUNT", col("id")), "count"],
        ],
        group: ["temperature"],
        raw: true,
      }),

      Lead.findAll({
        where,
        attributes: [
          "priority",
          [fn("COUNT", col("id")), "count"],
        ],
        group: ["priority"],
        raw: true,
      }),

      Lead.findAll({
        where,
        attributes: ["id", "createdAt", "status", "lostReason"],
        raw: true,
      }),
    ]);

  const now = Date.now();
  const aging = { "0-7 days": 0, "8-14 days": 0, "15-30 days": 0, "30+ days": 0 };
  const dateMap = new Map();
  const lostReasonMap = new Map();

  allLeadRows.forEach((l) => {
    const created = new Date(l.createdAt);
    if (!Number.isNaN(created.getTime())) {
      const dateKey = created.toISOString().slice(0, 10);
      dateMap.set(dateKey, (dateMap.get(dateKey) || 0) + 1);
      const ageDays = Math.floor((now - created.getTime()) / (1000 * 60 * 60 * 24));
      if (ageDays <= 7) aging["0-7 days"] += 1;
      else if (ageDays <= 14) aging["8-14 days"] += 1;
      else if (ageDays <= 30) aging["15-30 days"] += 1;
      else aging["30+ days"] += 1;
    }
    if (l.status === "lost") {
      const r = l.lostReason || "Unspecified Reason";
      lostReasonMap.set(r, (lostReasonMap.get(r) || 0) + 1);
    }
  });

  const byDate = Array.from(dateMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({ date, count }));

  const lostReasons = Array.from(lostReasonMap.entries())
    .map(([reason, count]) => ({ reason, count }))
    .sort((a, b) => b.count - a.count);

  return {
    totalLeads,
    assignedLeads,
    unassignedLeads,
    byStatus,
    byTemperature,
    byPriority,
    byDate,
    aging,
    lostReasons,
  };
};

const getLeadSourceReport = async (companyId) => {
  const sources = await LeadSource.findAll({
    where: { companyId },
    attributes: ["id", "name", "sourceType"],
    include: [
      {
        model: Lead,
        as: "leads",
        attributes: [],
        required: false,
      },
    ],
    attributes: [
      "id",
      "name",
      "sourceType",
      [fn("COUNT", col("leads.id")), "leadCount"],
    ],
    group: ["LeadSource.id"],
    order: [[literal('"leadCount"'), "DESC"]],
  });

  return sources;
};

const getSalesReport = async (companyId, query = {}) => {
  const where = {
    companyId,
    ...buildDateFilter(query, "createdAt"),
  };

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

  const [dealCount, dealTotals, byStatus, companyLeads] = await Promise.all([
    Deal.count({ where }),

    Deal.findAll({
      where,
      attributes: [
        [fn("COALESCE", fn("SUM", col("value")), 0), "totalValue"],
        [
          fn(
            "COALESCE",
            fn(
              "SUM",
              literal(`CASE WHEN status = 'won' THEN value ELSE 0 END`)
            ),
            0
          ),
          "wonValue",
        ],
      ],
      raw: true,
    }),

    Deal.findAll({
      where,
      attributes: [
        "status",
        [fn("COUNT", col("id")), "count"],
        [
          fn("COALESCE", fn("SUM", col("value")), 0),
          "totalValue",
        ],
      ],
      group: ["status"],
      raw: true,
    }),

    Lead.findAll({
      where,
      attributes: ["id", "status", "stageId", "budget", "createdAt"],
      raw: true,
    }),
  ]);

  let wonLeads = 0;
  let lostLeads = 0;
  let openLeads = 0;
  let wonBudget = 0;
  let totalBudget = 0;
  const currentYear = new Date().getFullYear();
  const monthlyWon = Array(12).fill(0);

  companyLeads.forEach((l) => {
    const budget = Number(l.budget || 0);
    totalBudget += budget;
    const isLost = l.status === "lost" || lostStageIds.includes(l.stageId);
    const isWon = l.status === "won" || wonStageIds.includes(l.stageId);

    if (isLost) {
      lostLeads += 1;
    } else if (isWon) {
      wonLeads += 1;
      wonBudget += budget;
      const d = new Date(l.createdAt);
      if (!Number.isNaN(d.getTime()) && d.getFullYear() === currentYear) {
        monthlyWon[d.getMonth()] += 1;
      }
    } else {
      openLeads += 1;
    }
  });

  const totalLeads = companyLeads.length;
  const winRate =
    totalLeads > 0 ? Number(((wonLeads / totalLeads) * 100).toFixed(1)) : 0;

  return {
    dealCount,
    totals: dealTotals[0],
    byStatus,
    leadSales: {
      totalLeads,
      wonLeads,
      lostLeads,
      openLeads,
      winRate,
      totalBudget,
      wonBudget,
      monthlyWon,
    },
  };
};

const getTeamPerformanceReport = async (companyId, query = {}) => {
  const userWhere = { companyId };
  if (query.assignedToId) userWhere.id = query.assignedToId;
  if (query.teamId) userWhere.teamId = query.teamId;

  const leadFilter = buildDateFilter(query, "createdAt");
  if (query.sourceId) leadFilter.sourceId = query.sourceId;

  const [pipelineStages, users, followUps, deals] = await Promise.all([
    PipelineStage.findAll({
      include: [
        {
          model: Pipeline,
          as: "pipeline",
          where: { companyId, isActive: true },
          attributes: [],
        },
      ],
      where: { isActive: true },
      attributes: ["id", "name", "key", "position", "outcome"],
      order: [["position", "ASC"]],
    }),
    User.findAll({
      where: userWhere,
      attributes: ["id", "firstName", "lastName", "email"],
      include: [
        {
          model: Lead,
          as: "assignedLeads",
          where: Object.keys(leadFilter).length > 0 ? leadFilter : undefined,
          attributes: ["id", "status", "stageId", "budget", "createdAt", "updatedAt"],
          required: false,
        },
      ],
    }),
    FollowUp.findAll({
      where: { companyId },
      attributes: ["id", "assignedToId", "status", "scheduledAt"],
      raw: true,
    }),
    Deal.findAll({
      where: { companyId, status: "won" },
      attributes: ["id", "ownerId", "value"],
      raw: true,
    }),
  ]);

  const stageById = new Map(pipelineStages.map((s) => [s.id, s]));
  const openStages = pipelineStages.filter((s) => s.outcome !== "lost");
  const lastOpenStageId = openStages[openStages.length - 1]?.id;
  const qualifiedStage = pipelineStages.find(
    (s) => s.key === "qualified" || String(s.name || "").toLowerCase() === "qualified"
  );
  const qualifiedMinPos = qualifiedStage ? Number(qualifiedStage.position) : 3;
  const now = new Date();

  return users.map((user) => {
    const leads = user.assignedLeads || [];
    let stageChangedCount = 0;
    let contactedLeads = 0;
    let qualifiedLeads = 0;
    let wonLeads = 0;
    let lostLeads = 0;
    let openLeads = 0;
    let responseHoursSum = 0;
    let responseCount = 0;

    leads.forEach((lead) => {
      const st = stageById.get(lead.stageId);
      const outcome = st?.outcome || "open";
      const key = String(st?.key || "").toLowerCase();
      const pos = Number(st?.position ?? 0);

      if (pos > 2) {
        stageChangedCount += 1;
        contactedLeads += 1;
      }

      if (lead.createdAt && lead.updatedAt && pos > 1) {
        const diffHrs =
          (new Date(lead.updatedAt).getTime() - new Date(lead.createdAt).getTime()) /
          (1000 * 60 * 60);
        if (diffHrs >= 0) {
          responseHoursSum += diffHrs;
          responseCount += 1;
        }
      }

      const isLost =
        lead.status === "lost" || outcome === "lost" || key === "closed_lost";
      const isWon =
        lead.status === "won" ||
        outcome === "won" ||
        key === "closed_won" ||
        (lastOpenStageId && lead.stageId === lastOpenStageId);

      if (isLost) {
        lostLeads += 1;
      } else if (isWon) {
        wonLeads += 1;
        qualifiedLeads += 1;
      } else {
        openLeads += 1;
        if (pos >= qualifiedMinPos) {
          qualifiedLeads += 1;
        }
      }
    });

    const empFollowUps = followUps.filter((f) => f.assignedToId === user.id);
    const completedFollowUps = empFollowUps.filter(
      (f) => f.status === "completed"
    ).length;
    const missedFollowUps = empFollowUps.filter(
      (f) =>
        f.status !== "completed" &&
        f.status !== "cancelled" &&
        f.scheduledAt &&
        new Date(f.scheduledAt) < now
    ).length;

    const wonDealValue = deals
      .filter((d) => d.ownerId === user.id)
      .reduce((sum, d) => sum + Number(d.value || 0), 0);

    const avgResponseTimeHours =
      responseCount > 0 ? Number((responseHoursSum / responseCount).toFixed(1)) : 0;

    const totalAssignedLeads = leads.length;
    const wonPercent =
      totalAssignedLeads > 0
        ? Number(((wonLeads / totalAssignedLeads) * 100).toFixed(1))
        : 0;

    return {
      user: {
        id: user.id,
        name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
        email: user.email,
      },
      totalAssignedLeads,
      contactedLeads,
      completedFollowUps,
      missedFollowUps,
      stageChangedCount,
      qualifiedLeads,
      convertedLeads: wonLeads,
      openLeads,
      wonLeads,
      lostLeads,
      avgResponseTimeHours,
      wonDealValue,
      wonPercent,
    };
  });
};

const getCampaignExpenseReport = async (companyId) => {
  return Campaign.findAll({
    where: { companyId },
    attributes: [
      "id",
      "name",
      "budget",
      "actualSpend",
      "status",
    ],
    include: [
      {
        model: CampaignExpense,
        as: "expenses",
        attributes: [
          "id",
          "category",
          "amount",
          "expenseDate",
        ],
        required: false,
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

const getFollowUpReport = async (companyId, query = {}) => {
  const where = {
    companyId,
    ...buildDateFilter(query, "scheduledAt"),
  };

  const [total, byStatus, overdue] = await Promise.all([
    FollowUp.count({ where }),

    FollowUp.findAll({
      where,
      attributes: [
        "status",
        [fn("COUNT", col("id")), "count"],
      ],
      group: ["status"],
      raw: true,
    }),

    FollowUp.count({
      where: {
        companyId,
        status: "pending",
        scheduledAt: { [Op.lt]: new Date() },
      },
    }),
  ]);

  return {
    total,
    byStatus,
    overdue,
  };
};

module.exports = {
  getLeadReport,
  getLeadSourceReport,
  getSalesReport,
  getTeamPerformanceReport,
  getCampaignExpenseReport,
  getFollowUpReport,
};