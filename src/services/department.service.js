const { Op } = require("sequelize");

const {
  Department,
  Team,
  User,
} = require("../models");

const {
  RECORD_STATUS,
} = require("../constants");

exports.createDepartment = async (data) => {
  if (data.managerId) {
    const manager = await User.findOne({
      where: {
        id: data.managerId,
        companyId: data.companyId,
      },
    });

    if (!manager) {
      throw Object.assign(new Error("Department manager not found"), {
        statusCode: 404,
      });
    }
  }

  const existing = await Department.findOne({
    where: {
      companyId: data.companyId,
      name: data.name,
    },
  });

  if (existing) {
    throw Object.assign(new Error("Department already exists"), {
      statusCode: 409,
    });
  }

  return Department.create({
    ...data,
    status: data.status || RECORD_STATUS.ACTIVE,
  });
};

exports.getAllDepartments = async (companyId, filters = {}) => {
  const where = { companyId };

  if (filters.status) where.status = filters.status;

  if (filters.search) {
    where.name = {
      [Op.iLike]: `%${filters.search}%`,
    };
  }

  return Department.findAndCountAll({
    where,
    include: [
      { model: User, as: "manager" },
      { model: Team, as: "teams" },
    ],
    order: [["name", "ASC"]],
    limit: Math.min(Number(filters.limit) || 20, 100),
    offset: Math.max(Number(filters.offset) || 0, 0),
    distinct: true,
  });
};

exports.getDepartmentById = async (id, companyId) => {
  const department = await Department.findOne({
    where: { id, companyId },
    include: [
      { model: User, as: "manager" },
      { model: Team, as: "teams" },
      { model: User, as: "users" },
    ],
  });

  if (!department) {
    throw Object.assign(new Error("Department not found"), {
      statusCode: 404,
    });
  }

  return department;
};

exports.updateDepartment = async (id, companyId, data) => {
  const department = await Department.findOne({
    where: { id, companyId },
  });

  if (!department) {
    throw Object.assign(new Error("Department not found"), {
      statusCode: 404,
    });
  }

  if (data.managerId) {
    const manager = await User.findOne({
      where: {
        id: data.managerId,
        companyId,
      },
    });

    if (!manager) {
      throw Object.assign(new Error("Department manager not found"), {
        statusCode: 404,
      });
    }
  }

  await department.update(data);
  return department;
};

exports.deleteDepartment = async (id, companyId) => {
  const department = await Department.findOne({
    where: { id, companyId },
  });

  if (!department) {
    throw Object.assign(new Error("Department not found"), {
      statusCode: 404,
    });
  }

  const [teamCount, userCount] = await Promise.all([
    Team.count({
      where: { departmentId: id, companyId },
    }),
    User.count({
      where: { departmentId: id, companyId },
    }),
  ]);

  if (teamCount > 0 || userCount > 0) {
    throw Object.assign(
      new Error("Department has teams or users. Reassign them before deleting."),
      { statusCode: 400 }
    );
  }

  await department.destroy();

  return { message: "Department deleted successfully" };
};