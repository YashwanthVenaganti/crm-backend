const {
  Permission,
  Role,
  RolePermission,
} = require("../models");

const createPermission = async (data) => {
  const existingPermission = await Permission.findOne({
    where: { permissionKey: data.permissionKey },
  });

  if (existingPermission) {
    const error = new Error("A permission with this key already exists.");
    error.statusCode = 409;
    throw error;
  }

  return Permission.create(data);
};

const getAllPermissions = async (query = {}) => {
  const where = {};

  if (query.module) {
    where.module = query.module;
  }

  if (query.search) {
    const { Op } = require("sequelize");

    where[Op.or] = [
      { name: { [Op.iLike]: `%${query.search}%` } },
      { permissionKey: { [Op.iLike]: `%${query.search}%` } },
    ];
  }

  return Permission.findAll({
    where,
    order: [
      ["module", "ASC"],
      ["name", "ASC"],
    ],
  });
};

const getPermissionById = async (id) => {
  const permission = await Permission.findByPk(id);

  if (!permission) {
    const error = new Error("Permission not found.");
    error.statusCode = 404;
    throw error;
  }

  return permission;
};

const getPermissionsByRole = async (roleId, companyId) => {
  const role = await Role.findOne({
    where: { id: roleId, companyId },
  });

  if (!role) {
    const error = new Error("Role not found.");
    error.statusCode = 404;
    throw error;
  }

  const assignments = await RolePermission.findAll({
    where: { roleId },
    include: [
      {
        model: Permission,
        as: "permission",
      },
    ],
  });

  return assignments.map((assignment) => assignment.permission);
};

const assignPermissionsToRole = async (
  roleId,
  companyId,
  permissionIds
) => {
  const role = await Role.findOne({
    where: { id: roleId, companyId },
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

  const uniquePermissionIds = [...new Set(permissionIds)];

  const permissions = await Permission.findAll({
    where: {
      id: uniquePermissionIds,
    },
  });

  if (permissions.length !== uniquePermissionIds.length) {
    const error = new Error("One or more permissions do not exist.");
    error.statusCode = 400;
    throw error;
  }

  const { sequelize } = require("../models");

  await sequelize.transaction(async (transaction) => {
    await RolePermission.destroy({
      where: { roleId },
      transaction,
    });

    if (uniquePermissionIds.length > 0) {
      await RolePermission.bulkCreate(
        uniquePermissionIds.map((permissionId) => ({
          roleId,
          permissionId,
        })),
        { transaction }
      );
    }
  });

  return getPermissionsByRole(roleId, companyId);
};

module.exports = {
  createPermission,
  getAllPermissions,
  getPermissionById,
  getPermissionsByRole,
  assignPermissionsToRole,
};