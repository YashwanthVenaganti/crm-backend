const roleService = require("../services/role.service");

exports.createRole = async (req, res, next) => {
  try {
    const role = await roleService.createRole({
      ...req.body,
      companyId: req.user.companyId,
    });

    res.status(201).json({
      success: true,
      message: "Role created successfully",
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllRoles = async (req, res, next) => {
  try {
    const result = await roleService.getAllRoles(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      data: result.roles,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

exports.getRoleById = async (req, res, next) => {
  try {
    const role = await roleService.getRoleById(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateRole = async (req, res, next) => {
  try {
    const role = await roleService.updateRole(
      req.params.id,
      req.user.companyId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Role updated successfully",
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteRole = async (req, res, next) => {
  try {
    const result = await roleService.deleteRole(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

exports.assignPermissions = async (req, res, next) => {
  try {
    const permissions = await roleService.assignPermissions(
      req.params.id,
      req.user.companyId,
      req.body.permissionIds
    );

    res.status(200).json({
      success: true,
      message: "Permissions assigned successfully",
      data: permissions,
    });
  } catch (error) {
    next(error);
  }
};