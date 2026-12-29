const {
  Task,
  Lead,
  Deal,
  User,
  Notification,
} = require("../models");

const {
  PAGINATION,
  TASK_STATUS,
  NOTIFICATION_TYPE,
} = require("../constants");
const notificationService = require("./notification.service");

const validateTaskReferences = async (
  data,
  companyId
) => {
  if (data.leadId) {
    const lead = await Lead.findOne({
      where: {
        id: data.leadId,
        companyId,
      },
    });

    if (!lead) {
      const error = new Error("Lead not found.");
      error.statusCode = 400;
      throw error;
    }
  }

  if (data.dealId) {
    const deal = await Deal.findOne({
      where: {
        id: data.dealId,
        companyId,
      },
    });

    if (!deal) {
      const error = new Error("Deal not found.");
      error.statusCode = 400;
      throw error;
    }
  }

  if (data.assignedToId) {
    const user = await User.findOne({
      where: {
        id: data.assignedToId,
        companyId,
        status: "active",
      },
    });

    if (!user) {
      const error = new Error(
        "Assigned user does not exist or is inactive."
      );
      error.statusCode = 400;
      throw error;
    }
  }

  if (data.createdById) {
    const user = await User.findOne({
      where: {
        id: data.createdById,
        companyId,
      },
    });

    if (!user) {
      const error = new Error("Creator does not exist.");
      error.statusCode = 400;
      throw error;
    }
  }

  if (data.leadId && data.dealId) {
    const deal = await Deal.findOne({
      where: {
        id: data.dealId,
        companyId,
      },
    });

    if (deal.leadId && deal.leadId !== data.leadId) {
      const error = new Error(
        "The selected lead and deal are not related."
      );
      error.statusCode = 400;
      throw error;
    }
  }
};

const createTask = async (data) => {
  if (!data.companyId) {
    const error = new Error("Company ID is required.");
    error.statusCode = 400;
    throw error;
  }

  if (!data.title || !data.title.trim()) {
    const error = new Error("Task title is required.");
    error.statusCode = 400;
    throw error;
  }

  await validateTaskReferences(data, data.companyId);

  const task = await Task.create(data);

  if (data.assignedToId) {
    await notificationService.notifyUsers({
      companyId: data.companyId,
      userIds: [data.assignedToId],
      type: NOTIFICATION_TYPE.TASK_ASSIGNED,
      title: "New Task Assigned",
      message: `Task "${task.title}" has been assigned to you.`,
      entityType: "Task",
      entityId: task.id,
    });
  }

  return task;
};

const getAllTasks = async (companyId, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit) || PAGINATION.DEFAULT_LIMIT, 1),
    PAGINATION.MAX_LIMIT
  );

  const where = { companyId };

  if (query.status) {
    where.status = query.status;
  }

  if (query.priority) {
    where.priority = query.priority;
  }

  if (query.assignedToId) {
    where.assignedToId = query.assignedToId;
  }

  if (query.leadId) {
    where.leadId = query.leadId;
  }

  if (query.dealId) {
    where.dealId = query.dealId;
  }

  const { count, rows } = await Task.findAndCountAll({
    where,
    include: [
      { model: Lead, as: "lead" },
      { model: Deal, as: "deal" },
      {
        model: User,
        as: "assignedTo",
        attributes: ["id", "firstName", "lastName", "email"],
      },
      {
        model: User,
        as: "createdBy",
        attributes: ["id", "firstName", "lastName", "email"],
      },
    ],
    order: [["dueAt", "ASC"]],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    tasks: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getTaskById = async (id, companyId) => {
  const task = await Task.findOne({
    where: { id, companyId },
    include: [
      { model: Lead, as: "lead" },
      { model: Deal, as: "deal" },
      {
        model: User,
        as: "assignedTo",
        attributes: ["id", "firstName", "lastName", "email"],
      },
      {
        model: User,
        as: "createdBy",
        attributes: ["id", "firstName", "lastName", "email"],
      },
    ],
  });

  if (!task) {
    const error = new Error("Task not found.");
    error.statusCode = 404;
    throw error;
  }

  return task;
};

const updateTask = async (id, companyId, data) => {
  const task = await Task.findOne({
    where: { id, companyId },
  });

  if (!task) {
    const error = new Error("Task not found.");
    error.statusCode = 404;
    throw error;
  }

  const updatedData = { ...data };

  await validateTaskReferences(
    {
      ...task.toJSON(),
      ...updatedData,
    },
    companyId
  );

  if (
    updatedData.status === TASK_STATUS.COMPLETED ||
    updatedData.status === "completed"
  ) {
    updatedData.completedAt =
      updatedData.completedAt || new Date();
  }

  const previousAssignee = task.assignedToId;
  await task.update(updatedData);

  if (
    updatedData.assignedToId &&
    updatedData.assignedToId !== previousAssignee
  ) {
    await notificationService.notifyUsers({
      companyId,
      userIds: [updatedData.assignedToId],
      type: NOTIFICATION_TYPE.TASK_ASSIGNED,
      title: "New Task Assigned",
      message: `Task "${task.title}" has been assigned to you.`,
      entityType: "Task",
      entityId: task.id,
    });
  }

  return getTaskById(id, companyId);
};

const completeTask = async (id, companyId) => {
  const task = await Task.findOne({
    where: { id, companyId },
  });

  if (!task) {
    const error = new Error("Task not found.");
    error.statusCode = 404;
    throw error;
  }

  if (
    task.status === TASK_STATUS.COMPLETED ||
    task.status === "completed"
  ) {
    return task;
  }

  await task.update({
    status: TASK_STATUS.COMPLETED || "completed",
    completedAt: new Date(),
  });

  return task;
};

const deleteTask = async (id, companyId) => {
  const task = await Task.findOne({
    where: { id, companyId },
  });

  if (!task) {
    const error = new Error("Task not found.");
    error.statusCode = 404;
    throw error;
  }

  await task.destroy();

  return { message: "Task deleted successfully." };
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  completeTask,
  deleteTask,
};