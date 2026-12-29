const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");

const { Op } = require("sequelize");
const {
  User,
  Company,
  Role,
  Permission,
  RolePermission,
  Session,
  AuditLog,
  sequelize,
} = require("../models");

const SUPER_ADMIN_ROLE_WHERE = {
  [Op.or]: [
    { isSystemRole: true },
    { name: { [Op.iLike]: "super admin" } },
  ],
};

const {
  AUTH,
  USER_STATUS,
} = require("../constants");

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// In-memory OTP store keyed by normalized email
const otpStore = new Map();

const generateToken = (user, sessionId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: user.id,
      userId: user.id,
      companyId: user.companyId,
      roleId: user.roleId,
      sessionId,
    },
    process.env.JWT_SECRET,
    { expiresIn: AUTH.JWT_EXPIRES_IN }
  );
};

exports.checkSuperAdminExists = async () => {
  const existing = await Role.findOne({ where: SUPER_ADMIN_ROLE_WHERE });
  return { exists: Boolean(existing) };
};

exports.register = async ({
  companyName,
  firstName,
  lastName,
  email,
  password,
  mobile,
  ipAddress,
  userAgent,
}) => {
  const existingSuperAdmin = await Role.findOne({
    where: SUPER_ADMIN_ROLE_WHERE,
  });
  if (existingSuperAdmin) {
    throw Object.assign(
      new Error("Super Admin is already registered. Please log in."),
      { statusCode: 403 }
    );
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ where: { email: normalizedEmail } });
  if (existingUser) {
    throw Object.assign(new Error("An account with this email already exists"), {
      statusCode: 409,
    });
  }

  const baseSlug = companyName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "company";
  const slug = `${baseSlug}-${crypto.randomBytes(3).toString("hex")}`;
  const hashedPassword = await bcrypt.hash(password, 10);

  const { user, role } = await sequelize.transaction(async (transaction) => {
    // Serialize concurrent Super Admin registration attempts across requests
    await sequelize.query("SELECT pg_advisory_xact_lock(987654321)", {
      transaction,
    });

    const lockedSuperAdmin = await Role.findOne({
      where: SUPER_ADMIN_ROLE_WHERE,
      transaction,
    });
    if (lockedSuperAdmin) {
      throw Object.assign(
        new Error("Super Admin is already registered. Please log in."),
        { statusCode: 403 }
      );
    }

    const company = await Company.create(
      {
        name: companyName.trim(),
        slug,
        email: normalizedEmail,
        status: "active",
      },
      { transaction }
    );

    // By default there is only one role: Super Admin
    const superAdminRole = await Role.create(
      {
        companyId: company.id,
        name: "Super Admin",
        description: "Full access over the company CRM",
        isSystemRole: true,
        status: "active",
      },
      { transaction }
    );

    const permissions = await Permission.findAll({ transaction });
    if (permissions.length > 0) {
      await RolePermission.bulkCreate(
        permissions.map((perm) => ({
          roleId: superAdminRole.id,
          permissionId: perm.id,
        })),
        { ignoreDuplicates: true, transaction }
      );
    }

    const createdUser = await User.create(
      {
        companyId: company.id,
        employeeId: "EMP-001",
        firstName: firstName.trim(),
        lastName: lastName ? lastName.trim() : null,
        email: normalizedEmail,
        mobile: mobile || null,
        password: hashedPassword,
        roleId: superAdminRole.id,
        designation: "Super Admin",
        status: "active",
      },
      { transaction }
    );

    return { user: createdUser, role: superAdminRole };
  });

  const sessionId = crypto.randomUUID();
  const token = generateToken(user, sessionId);
  const expiresAt = new Date(Date.now() + AUTH.SESSION_DURATION_MS);

  await Session.create({
    id: sessionId,
    userId: user.id,
    tokenHash: hashToken(token),
    ipAddress: ipAddress || null,
    userAgent: userAgent || null,
    expiresAt,
  });

  await AuditLog.create({
    companyId: user.companyId,
    userId: user.id,
    action: "auth.registered",
    entityType: "User",
    entityId: user.id,
    newValues: {
      email: user.email,
      name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
      companyName: companyName.trim(),
      role: "Super Admin",
    },
    ipAddress: ipAddress || null,
    userAgent: userAgent || null,
    occurredAt: new Date(),
  });

  const userData = user.toJSON();
  delete userData.password;
  userData.role = role;

  return {
    token,
    expiresAt,
    user: userData,
  };
};

exports.login = async ({ email, password, companyId, ipAddress, userAgent }) => {
  const where = {
    email: email.toLowerCase().trim(),
  };

  if (companyId) {
    where.companyId = companyId;
  }

  const user = await User.findOne({
    where,
    include: [
      {
        model: Role,
        as: "role",
        attributes: ["id", "name", "isSystemRole", "status"],
        include: [
          {
            model: Permission,
            as: "permissions",
            attributes: ["permissionKey"],
            through: { attributes: [] },
          },
        ],
      },
    ],
  });

  if (!user) {
    throw Object.assign(new Error("Invalid email or password"), {
      statusCode: 401,
    });
  }

  if (user.status !== USER_STATUS.ACTIVE) {
    throw Object.assign(new Error("Your account is not active"), {
      statusCode: 403,
    });
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    throw Object.assign(new Error("Invalid email or password"), {
      statusCode: 401,
    });
  }

  const resolvedCompanyId = companyId || user.companyId;
  const company = await Company.findByPk(resolvedCompanyId);

  if (!company || company.status !== "active") {
    throw Object.assign(new Error("Company account is inactive"), {
      statusCode: 403,
    });
  }

  const sessionId = crypto.randomUUID();
  const token = generateToken(user, sessionId);
  const expiresAt = new Date(Date.now() + AUTH.SESSION_DURATION_MS);

  await Session.create({
    id: sessionId,
    userId: user.id,
    tokenHash: hashToken(token),
    ipAddress: ipAddress || null,
    userAgent: userAgent || null,
    expiresAt,
  });

  await AuditLog.create({
    companyId: user.companyId,
    userId: user.id,
    action: "auth.login",
    entityType: "User",
    entityId: user.id,
    newValues: {
      email: user.email,
      name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
    },
    ipAddress: ipAddress || null,
    userAgent: userAgent || null,
    occurredAt: new Date(),
  });

  const userData = user.toJSON();
  delete userData.password;
  userData.permissions = Array.isArray(userData.role?.permissions)
    ? userData.role.permissions.map((p) => p.permissionKey)
    : [];

  return {
    token,
    expiresAt,
    user: userData,
  };
};

exports.getMe = async (userId, companyId) => {
  const user = await User.findOne({
    where: { id: userId, companyId },
    include: [
      {
        model: Role,
        as: "role",
        attributes: ["id", "name", "isSystemRole", "status"],
        include: [
          {
            model: Permission,
            as: "permissions",
            attributes: ["permissionKey"],
            through: { attributes: [] },
          },
        ],
      },
    ],
  });

  if (!user) {
    throw Object.assign(new Error("User not found"), { statusCode: 404 });
  }

  const userData = user.toJSON();
  delete userData.password;
  userData.permissions = Array.isArray(userData.role?.permissions)
    ? userData.role.permissions.map((p) => p.permissionKey)
    : [];

  return userData;
};

exports.logout = async (token, currentUser = null, meta = {}) => {
  if (!token) {
    throw Object.assign(new Error("Authentication token is required"), {
      statusCode: 400,
    });
  }

  await Session.update(
    { revokedAt: new Date() },
    {
      where: {
        tokenHash: hashToken(token),
        revokedAt: null,
      },
    }
  );

  if (currentUser?.companyId) {
    await AuditLog.create({
      companyId: currentUser.companyId,
      userId: currentUser.id,
      action: "auth.logout",
      entityType: "User",
      entityId: currentUser.id,
      newValues: {
        email: currentUser.email,
      },
      ipAddress: meta.ipAddress || null,
      userAgent: meta.userAgent || null,
      occurredAt: new Date(),
    });
  }

  return { message: "Logged out successfully" };
};

exports.logoutAllDevices = async (userId) => {
  await Session.update(
    { revokedAt: new Date() },
    {
      where: {
        userId,
        revokedAt: null,
      },
    }
  );

  return { message: "Logged out from all devices successfully" };
};

exports.changePassword = async ({
  userId,
  currentPassword,
  newPassword,
}) => {
  if (!newPassword || newPassword.length < AUTH.PASSWORD_MIN_LENGTH) {
    throw Object.assign(
      new Error(
        `Password must contain at least ${AUTH.PASSWORD_MIN_LENGTH} characters`
      ),
      { statusCode: 400 }
    );
  }

  if (newPassword.length > AUTH.PASSWORD_MAX_LENGTH) {
    throw Object.assign(
      new Error(
        `Password cannot exceed ${AUTH.PASSWORD_MAX_LENGTH} characters`
      ),
      { statusCode: 400 }
    );
  }

  const user = await User.findByPk(userId);

  if (!user) {
    throw Object.assign(new Error("User not found"), {
      statusCode: 404,
    });
  }

  const matches = await bcrypt.compare(currentPassword, user.password);

  if (!matches) {
    throw Object.assign(new Error("Current password is incorrect"), {
      statusCode: 400,
    });
  }

  const samePassword = await bcrypt.compare(newPassword, user.password);

  if (samePassword) {
    throw Object.assign(
      new Error("New password must be different from current password"),
      { statusCode: 400 }
    );
  }

  const hashedPassword = await bcrypt.hash(
    newPassword,
    AUTH.PASSWORD_SALT_ROUNDS
  );

  await user.update({
    password: hashedPassword,
    passwordChangedAt: new Date(),
  });

  // Revoke existing sessions so the user must log in again.
  await Session.update(
    { revokedAt: new Date() },
    {
      where: {
        userId,
        revokedAt: null,
      },
    }
  );

  return { message: "Password changed successfully. Please log in again." };
};

exports.forgotPassword = async (email) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ where: { email: normalizedEmail } });

  if (!user) {
    throw Object.assign(new Error("No account found with this email"), {
      statusCode: 404,
    });
  }

  const otp = crypto.randomInt(100000, 999999).toString();
  otpStore.set(normalizedEmail, {
    otpHash: hashToken(otp),
    expiresAt: Date.now() + 10 * 60 * 1000,
  });

  await sendEmail({
    to: normalizedEmail,
    subject: "Waytowebs CRM - Password Reset OTP",
    text: `Your password reset OTP is ${otp}. It is valid for 10 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 10px;">
        <h2 style="color: #0F172A; margin-top: 0;">Password Reset OTP</h2>
        <p style="color: #475569; font-size: 14px;">Use the 6-digit OTP below to reset your Waytowebs CRM password. This code expires in 10 minutes.</p>
        <div style="margin: 20px 0; padding: 14px; background: #F1F5F9; border-radius: 8px; text-align: center; font-size: 26px; font-weight: bold; letter-spacing: 6px; color: #0066CC;">
          ${otp}
        </div>
        <p style="color: #94A3B8; font-size: 12px;">If you did not request a password reset, please ignore this email.</p>
      </div>
    `,
  });

  return {
    message: "OTP sent to your email.",
  };
};

exports.resetPassword = async ({ email, otp, newPassword }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const record = otpStore.get(normalizedEmail);

  if (!record || record.expiresAt < Date.now() || record.otpHash !== hashToken(String(otp).trim())) {
    throw Object.assign(new Error("Invalid or expired OTP"), {
      statusCode: 400,
    });
  }

  const user = await User.findOne({ where: { email: normalizedEmail } });
  if (!user) {
    throw Object.assign(new Error("User not found"), {
      statusCode: 404,
    });
  }

  const hashedPassword = await bcrypt.hash(
    newPassword,
    AUTH.PASSWORD_SALT_ROUNDS || 10
  );

  await user.update({
    password: hashedPassword,
    passwordChangedAt: new Date(),
  });

  await Session.update(
    { revokedAt: new Date() },
    {
      where: {
        userId: user.id,
        revokedAt: null,
      },
    }
  );

  otpStore.delete(normalizedEmail);

  return { message: "Password reset successfully. Please log in." };
};