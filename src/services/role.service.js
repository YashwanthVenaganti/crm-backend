const { Op } = require("sequelize");
const {
  Role,
  Permission,
  RolePermission,
  User,
  sequelize,
} = require("../models");

const { PAGINATION } = require("../constants");

const createRole = async (data) => {
  const trimmedName = data.name?.trim();
  if (trimmedName?.toLowerCase() === "super admin") {
    const error = new Error("Super Admin role cannot be created.");
    error.statusCode = 403;
    throw error;
  }

  const existingRole = await Role.findOne({
    where: {
      companyId: data.companyId,
      name: { [Op.iLike]: trimmedName },
    },
  });

  if (existingRole) {
    const error = new Error(
      "A role with this name already exists."
    );
    error.statusCode = 409;
    throw error;
  }

  return Role.create({
    ...data,
    name: trimmedName,
    isSystemRole: false,
  });
};

const getAllRoles = async (companyId, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit) || PAGINATION.DEFAULT_LIMIT, 1),
    PAGINATION.MAX_LIMIT
  );

  const where = { companyId };

  if (query.search) {
    const { Op } = require("sequelize");

    where.name = {
      [Op.iLike]: `%${query.search}%`,
    };
  }

  if (query.status) {
    where.status = query.status;
  }

  const { count, rows } = await Role.findAndCountAll({
    where,
    include: [
      {
        model: Permission,
        as: "permissions",
        through: { attributes: [] },
      },
    ],
    distinct: true,
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
  });

  const userCounts = await User.findAll({
    where: { companyId },
    attributes: [
      "roleId",
      [sequelize.fn("COUNT", sequelize.col("id")), "count"],
    ],
    group: ["roleId"],
    raw: true,
  });

  const countMap = userCounts.reduce((acc, row) => {
    acc[row.roleId] = Number(row.count) || 0;
    return acc;
  }, {});

  const rolesWithCounts = rows.map((r) => {
    const json = r.toJSON();
    json.membersCount = countMap[r.id] || 0;
    return json;
  });

  return {
    roles: rolesWithCounts,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getRoleById = async (id, companyId) => {
  const role = await Role.findOne({
    where: { id, companyId },
    include: [
      {
        model: Permission,
        as: "permissions",
        through: { attributes: [] },
      },
    ],
  });

  if (!role) {
    const error = new Error("Role not found.");
    error.statusCode = 404;
    throw error;
  }

  const membersCount = await User.count({
    where: { companyId, roleId: id },
  });

  const json = role.toJSON();
  json.membersCount = membersCount;
  return json;
};

const updateRole = async (id, companyId, data) => {
  const role = await Role.findOne({
    where: { id, companyId },
  });

  if (!role) {
    const error = new Error("Role not found.");
    error.statusCode = 404;
    throw error;
  }

  if (role.isSystemRole) {
    const error = new Error(
      "System roles cannot be modified."
    );
    error.statusCode = 403;
    throw error;
  }

  if (data.name && data.name.trim() !== role.name) {
    const trimmedName = data.name.trim();
    if (trimmedName.toLowerCase() === "super admin") {
      const error = new Error("Role cannot be renamed to Super Admin.");
      error.statusCode = 403;
      throw error;
    }

    const duplicate = await Role.findOne({
      where: {
        companyId,
        id: { [Op.ne]: id },
        name: { [Op.iLike]: trimmedName },
      },
    });

    if (duplicate) {
      const error = new Error(
        "A role with this name already exists."
      );
      error.statusCode = 409;
      throw error;
    }
  }

  const updatePayload = { ...data };
  delete updatePayload.isSystemRole;
  if (updatePayload.name) {
    updatePayload.name = updatePayload.name.trim();
  }

  await role.update(updatePayload);

  return role;
};

const deleteRole = async (id, companyId) => {
  const role = await Role.findOne({
    where: { id, companyId },
  });

  if (!role) {
    const error = new Error("Role not found.");
    error.statusCode = 404;
    throw error;
  }

  if (role.isSystemRole) {
    const error = new Error(
      "System roles cannot be deleted."
    );
    error.statusCode = 403;
    throw error;
  }

  const assignedUsers = await User.count({
    where: {
      companyId,
      roleId: id,
    },
  });

  if (assignedUsers > 0) {
    const error = new Error(
      "This role is assigned to users. Reassign those users before deleting it."
    );
    error.statusCode = 409;
    throw error;
  }

  await sequelize.transaction(async (transaction) => {
    await RolePermission.destroy({
      where: { roleId: id },
      transaction,
    });

    await role.destroy({ transaction });
  });

  return { message: "Role deleted successfully." };
};

const assignPermissions = async (
  id,
  companyId,
  permissionIds
) => {
  const role = await Role.findOne({
    where: { id, companyId },
  });

  if (!role) {
    const error = new Error("Role not found.");
    error.statusCode = 404;
    throw error;
  }

  if (!Array.isArray(permissionIds)) {
    const error = new Error("permissionIds must be an array.");
    error.statusCode = 400;
    throw error;
  }

  const uniqueIds = [...new Set(permissionIds)];

  const permissions = await Permission.findAll({
    where: { id: uniqueIds },
  });

  if (permissions.length !== uniqueIds.length) {
    const error = new Error(
      "One or more permissions do not exist."
    );
    error.statusCode = 400;
    throw error;
  }

  await sequelize.transaction(async (transaction) => {
    await RolePermission.destroy({
      where: { roleId: id },
      transaction,
    });

    if (uniqueIds.length > 0) {
      await RolePermission.bulkCreate(
        uniqueIds.map((permissionId) => ({
          roleId: id,
          permissionId,
        })),
        { transaction }
      );
    }
  });

  return getRoleById(id, companyId);
};

module.exports = {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
  assignPermissions,
};