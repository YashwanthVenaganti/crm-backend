const bcrypt = require("bcrypt");
const sendEmail = require("../utils/sendEmail");

const {
  User,
  Role,
  Company,
  Department,
  Team,
  Session,
} = require("../models");

const {
  PAGINATION,
  AUTH,
  USER_STATUS,
} = require("../constants");

const { Op } = require("sequelize");

const SAFE_USER_ATTRIBUTES = {
  exclude: ["password"],
};

const isSuperAdminRole = (role) =>
  Boolean(
    role &&
      (role.isSystemRole ||
        role.name?.trim().toLowerCase() === "super admin")
  );

const findExistingSuperAdminUser = async (companyId, excludeUserId = null) => {
  const where = { companyId };
  if (excludeUserId) {
    where.id = { [Op.ne]: excludeUserId };
  }

  return User.findOne({
    where,
    include: [
      {
        model: Role,
        as: "role",
        where: {
          [Op.or]: [
            { isSystemRole: true },
            { name: { [Op.iLike]: "super admin" } },
          ],
        },
        required: true,
      },
    ],
  });
};

const validateUserReferences = async (data, companyId) => {
  if (data.roleId) {
    const role = await Role.findOne({
      where: {
        id: data.roleId,
        companyId,
      },
    });

    if (!role) {
      const error = new Error(
        "Role not found in this company."
      );
      error.statusCode = 400;
      throw error;
    }

    if (isSuperAdminRole(role)) {
      const existingSuperAdmin = await findExistingSuperAdminUser(
        companyId,
        data.id || null
      );
      if (existingSuperAdmin) {
        const error = new Error(
          "Super Admin already exists and cannot be created twice."
        );
        error.statusCode = 403;
        throw error;
      }
    }
  }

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

  if (data.teamId) {
    const team = await Team.findOne({
      where: {
        id: data.teamId,
        companyId,
      },
    });

    if (!team) {
      const error = new Error(
        "Team not found in this company."
      );
      error.statusCode = 400;
      throw error;
    }

    if (
      data.departmentId &&
      team.departmentId &&
      team.departmentId !== data.departmentId
    ) {
      const error = new Error(
        "The selected team does not belong to the selected department."
      );
      error.statusCode = 400;
      throw error;
    }
  }

  if (data.reportingManagerId) {
    if (data.reportingManagerId === data.id) {
      const error = new Error(
        "A user cannot report to themselves."
      );
      error.statusCode = 400;
      throw error;
    }

    const manager = await User.findOne({
      where: {
        id: data.reportingManagerId,
        companyId,
        status: USER_STATUS.ACTIVE,
      },
    });

    if (!manager) {
      const error = new Error(
        "Reporting manager not found or inactive."
      );
      error.statusCode = 400;
      throw error;
    }
  }
};

const createUser = async (data) => {
  if (!data.companyId) {
    const error = new Error("Company ID is required.");
    error.statusCode = 400;
    throw error;
  }

  if (!data.email) {
    const error = new Error("Email is required.");
    error.statusCode = 400;
    throw error;
  }

  if (!data.password) {
    const error = new Error("Password is required.");
    error.statusCode = 400;
    throw error;
  }

  if (
    data.password.length < AUTH.PASSWORD_MIN_LENGTH ||
    data.password.length > AUTH.PASSWORD_MAX_LENGTH
  ) {
    const error = new Error(
      `Password must be between ${AUTH.PASSWORD_MIN_LENGTH} and ${AUTH.PASSWORD_MAX_LENGTH} characters.`
    );
    error.statusCode = 400;
    throw error;
  }

  const email = data.email.trim().toLowerCase();

  const existingUser = await User.findOne({
    where: {
      companyId: data.companyId,
      email,
    },
  });

  if (existingUser) {
    const error = new Error(
      "A user with this email already exists in this company."
    );
    error.statusCode = 409;
    throw error;
  }

  await validateUserReferences(data, data.companyId);

  const hashedPassword = await bcrypt.hash(
    data.password,
    AUTH.PASSWORD_SALT_ROUNDS
  );

  const emailPrefix = email.split("@")[0] || "User";
  const userData = {
    ...data,
    firstName: (data.firstName && data.firstName.trim()) || emailPrefix,
    lastName: (data.lastName && data.lastName.trim()) || null,
    email,
    password: hashedPassword,
    passwordChangedAt: new Date(),
    status: data.status || USER_STATUS.ACTIVE,
  };

  const user = await User.create(userData);

  const [role, company] = await Promise.all([
    Role.findByPk(user.roleId, { attributes: ["name"] }),
    Company.findByPk(data.companyId, { attributes: ["name"] }),
  ]);

  try {
    await sendEmail({
      to: email,
      subject: `Welcome to ${company?.name || "Waytowebs CRM"} - Your Login Credentials`,
      text: `Your account has been created.\nRole: ${role?.name || "User"}\nEmail: ${email}\nPassword: ${data.password}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 10px;">
          <h2 style="color: #0F172A; margin-top: 0;">Welcome to ${company?.name || "Waytowebs CRM"}</h2>
          <p style="color: #475569; font-size: 14px;">Your CRM account has been created with the following details:</p>
          <div style="margin: 16px 0; padding: 14px; background: #F8FAFC; border-radius: 8px; font-size: 14px; color: #0F172A;">
            <p style="margin: 4px 0;"><strong>Role:</strong> ${role?.name || "User"}</p>
            <p style="margin: 4px 0;"><strong>Email:</strong> ${email}</p>
            <p style="margin: 4px 0;"><strong>Password:</strong> ${data.password}</p>
          </div>
          <p style="color: #94A3B8; font-size: 12px;">Please log in and change your password after your first login.</p>
        </div>
      `,
    });
  } catch (mailErr) {
    console.error("Failed to send user credentials email:", mailErr.message);
  }

  return User.findByPk(user.id, {
    attributes: SAFE_USER_ATTRIBUTES,
  });
};

const getAllUsers = async (companyId, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit) || PAGINATION.DEFAULT_LIMIT, 1),
    PAGINATION.MAX_LIMIT
  );

  const where = { companyId };

  if (query.search) {
    where[Op.or] = [
      { firstName: { [Op.iLike]: `%${query.search}%` } },
      { lastName: { [Op.iLike]: `%${query.search}%` } },
      { email: { [Op.iLike]: `%${query.search}%` } },
      { employeeId: { [Op.iLike]: `%${query.search}%` } },
    ];
  }

  if (query.status) {
    where.status = query.status;
  }

  if (query.roleId) {
    where.roleId = query.roleId;
  }

  if (query.departmentId) {
    where.departmentId = query.departmentId;
  }

  if (query.teamId) {
    where.teamId = query.teamId;
  }

  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: SAFE_USER_ATTRIBUTES,
    include: [
      {
        model: Role,
        as: "role",
      },
      {
        model: Department,
        as: "department",
      },
      {
        model: Team,
        as: "team",
      },
    ],
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });

  return {
    users: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getUserById = async (id, companyId) => {
  const user = await User.findOne({
    where: { id, companyId },
    attributes: SAFE_USER_ATTRIBUTES,
    include: [
      {
        model: Role,
        as: "role",
      },
      {
        model: Department,
        as: "department",
      },
      {
        model: Team,
        as: "team",
      },
    ],
  });

  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

const updateUser = async (id, companyId, data) => {
  const user = await User.findOne({
    where: { id, companyId },
    include: [{ model: Role, as: "role" }],
  });

  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  const updatedData = { ...data };

  // Password changes must use the dedicated password workflow.
  if (updatedData.password !== undefined) {
    delete updatedData.password;
  }

  if (
    isSuperAdminRole(user.role) &&
    updatedData.roleId &&
    updatedData.roleId !== user.roleId
  ) {
    const error = new Error("Super Admin role cannot be changed.");
    error.statusCode = 403;
    throw error;
  }

  // Email must remain unique within this company.
  if (updatedData.email) {
    updatedData.email = updatedData.email.trim().toLowerCase();

    const duplicate = await User.findOne({
      where: {
        companyId,
        email: updatedData.email,
        id: { [Op.ne]: id },
      },
    });

    if (duplicate) {
      const error = new Error(
        "This email is already used by another user."
      );
      error.statusCode = 409;
      throw error;
    }
  }

  await validateUserReferences(
    {
      ...user.toJSON(),
      ...updatedData,
    },
    companyId
  );

  await user.update(updatedData);

  return getUserById(id, companyId);
};

const updateUserStatus = async (
  id,
  companyId,
  status
) => {
  const allowedStatuses = Object.values(USER_STATUS);

  if (!allowedStatuses.includes(status)) {
    const error = new Error("Invalid user status.");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({
    where: { id, companyId },
    include: [{ model: Role, as: "role" }],
  });

  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  if (user.role?.isSystemRole || user.role?.name === "Super Admin") {
    const error = new Error("Super Admin status cannot be changed.");
    error.statusCode = 403;
    throw error;
  }

  await user.update({ status });

  // Revoke active sessions when a user is deactivated or suspended.
  if (status !== USER_STATUS.ACTIVE) {
    await Session.update(
      { revokedAt: new Date() },
      {
        where: {
          userId: id,
          revokedAt: null,
        },
      }
    );
  }

  return getUserById(id, companyId);
};

const deleteUser = async (id, companyId) => {
  const user = await User.findOne({
    where: { id, companyId },
    include: [{ model: Role, as: "role" }],
  });

  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = 404;
    throw error;
  }

  if (user.role?.isSystemRole || user.role?.name === "Super Admin") {
    const error = new Error("Super Admin status cannot be changed.");
    error.statusCode = 403;
    throw error;
  }

  if (user.status === USER_STATUS.INACTIVE) {
    const error = new Error("User is already inactive.");
    error.statusCode = 409;
    throw error;
  }

  await user.update({
    status: USER_STATUS.INACTIVE,
  });

  await Session.update(
    { revokedAt: new Date() },
    {
      where: {
        userId: id,
        revokedAt: null,
      },
    }
  );

  return {
    message:
      "User deactivated successfully. Existing sessions have been revoked.",
  };
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus,
  deleteUser,
};