const {
  Team,
  Department,
  User,
} = require("../models");

const { PAGINATION } = require("../constants");

const validateTeamReferences = async (data, companyId) => {
  if (data.departmentId) {
    const department = await Department.findOne({
      where: {
        id: data.departmentId,
        companyId,
      },
    });

    if (!department) {
      const error = new Error(
        "Department not found in this company."
      );
      error.statusCode = 400;
      throw error;
    }
  }

  if (data.teamLeaderId) {
    const leader = await User.findOne({
      where: {
        id: data.teamLeaderId,
        companyId,
        status: "active",
      },
    });

    if (!leader) {
      const error = new Error(
        "Team leader does not exist or is inactive."
      );
      error.statusCode = 400;
      throw error;
    }
  }
};

const createTeam = async (data) => {
  if (!data.companyId) {
    const error = new Error("Company ID is required.");
    error.statusCode = 400;
    throw error;
  }

  if (!data.name || !data.name.trim()) {
    const error = new Error("Team name is required.");
    error.statusCode = 400;
    throw error;
  }

  await validateTeamReferences(data, data.companyId);

  const existingTeam = await Team.findOne({
    where: {
      companyId: data.companyId,
      name: data.name,
    },
  });

  if (existingTeam) {
    const error = new Error(
      "A team with this name already exists."
    );
    error.statusCode = 409;
    throw error;
  }

  return Team.create(data);
};

const getAllTeams = async (companyId, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit) || PAGINATION.DEFAULT_LIMIT, 1),
    PAGINATION.MAX_LIMIT
  );

  const where = { companyId };

  if (query.departmentId) {
    where.departmentId = query.departmentId;
  }

  if (query.status) {
    where.status = query.status;
  }

  const { count, rows } = await Team.findAndCountAll({
    where,
    include: [
      {
        model: Department,
        as: "department",
      },
      {
        model: User,
        as: "teamLeader",
        attributes: ["id", "firstName", "lastName", "email"],
      },
      {
        model: User,
        as: "users",
        attributes: ["id", "firstName", "lastName", "email"],
      },
    ],
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });

  return {
    teams: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getTeamById = async (id, companyId) => {
  const team = await Team.findOne({
    where: { id, companyId },
    include: [
      { model: Department, as: "department" },
      {
        model: User,
        as: "teamLeader",
        attributes: ["id", "firstName", "lastName", "email"],
      },
      {
        model: User,
        as: "users",
        attributes: ["id", "firstName", "lastName", "email"],
      },
    ],
  });

  if (!team) {
    const error = new Error("Team not found.");
    error.statusCode = 404;
    throw error;
  }

  return team;
};

const updateTeam = async (id, companyId, data) => {
  const team = await Team.findOne({
    where: { id, companyId },
  });

  if (!team) {
    const error = new Error("Team not found.");
    error.statusCode = 404;
    throw error;
  }

  await validateTeamReferences(
    {
      ...team.toJSON(),
      ...data,
    },
    companyId
  );

  if (data.name && data.name !== team.name) {
    const duplicate = await Team.findOne({
      where: {
        companyId,
        name: data.name,
      },
    });

    if (duplicate) {
      const error = new Error(
        "A team with this name already exists."
      );
      error.statusCode = 409;
      throw error;
    }
  }

  await team.update(data);

  return getTeamById(id, companyId);
};

const deleteTeam = async (id, companyId) => {
  const team = await Team.findOne({
    where: { id, companyId },
  });

  if (!team) {
    const error = new Error("Team not found.");
    error.statusCode = 404;
    throw error;
  }

  const userCount = await User.count({
    where: {
      companyId,
      teamId: id,
    },
  });

  if (userCount > 0) {
    const error = new Error(
      "This team has users assigned. Reassign those users before deleting it."
    );
    error.statusCode = 409;
    throw error;
  }

  await team.destroy();

  return { message: "Team deleted successfully." };
};

module.exports = {
  createTeam,
  getAllTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
};