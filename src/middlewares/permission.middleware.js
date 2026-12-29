const {
  Role,
  Permission,
  RolePermission,
} = require("../models");

const requirePermission = (permissionKey) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required.",
        });
      }

      if (!req.user.roleId) {
        return res.status(403).json({
          success: false,
          message: "User does not have an assigned role.",
        });
      }

      const role = await Role.findOne({
        where: {
          id: req.user.roleId,
          companyId: req.user.companyId,
          status: "active",
        },
      });

      if (!role) {
        return res.status(403).json({
          success: false,
          message: "User role is inactive or unavailable.",
        });
      }

      const permission = await Permission.findOne({
        where: { permissionKey },
        include: [
          {
            model: Role,
            as: "roles",
            where: {
              id: role.id,
              companyId: req.user.companyId,
            },
            through: { attributes: [] },
            required: true,
          },
        ],
      });

      if (!permission) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action.",
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = { requirePermission };