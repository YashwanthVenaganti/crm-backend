const permissionService = require("../services/permission.service");

exports.createPermission = async (req, res, next) => {
  try {
    const permission = await permissionService.createPermission(req.body);

    res.status(201).json({
      success: true,
      message: "Permission created successfully",
      data: permission,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllPermissions = async (req, res, next) => {
  try {
    const permissions = await permissionService.getAllPermissions(
      req.query
    );

    res.status(200).json({
      success: true,
      data: permissions,
    });
  } catch (error) {
    next(error);
  }
};

exports.getPermissionById = async (req, res, next) => {
  try {
    const permission = await permissionService.getPermissionById(
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: permission,
    });
  } catch (error) {
    next(error);
  }
};

exports.getPermissionsByRole = async (req, res, next) => {
  try {
    const permissions = await permissionService.getPermissionsByRole(
      req.params.roleId,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: permissions,
    });
  } catch (error) {
    next(error);
  }
};

exports.assignPermissionsToRole = async (req, res, next) => {
  try {
    const permissions = await permissionService.assignPermissionsToRole(
      req.params.roleId,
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