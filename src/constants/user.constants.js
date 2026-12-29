const USER_STATUS = Object.freeze({
  ACTIVE: "active",
  INACTIVE: "inactive",
  SUSPENDED: "suspended",
});

const SESSION_STATUS = Object.freeze({
  ACTIVE: "active",
  REVOKED: "revoked",
  EXPIRED: "expired",
});

const AUTH = Object.freeze({
  JWT_EXPIRES_IN: "30d",
  PASSWORD_SALT_ROUNDS: 12,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 128,
  SESSION_DURATION_MS: 30 * 24 * 60 * 60 * 1000,
});

const USER_ROLES = Object.freeze({
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  MANAGER: "manager",
  TEAM_LEADER: "team_leader",
  SALES_EXECUTIVE: "sales_executive",
});

module.exports = {
  USER_STATUS,
  SESSION_STATUS,
  AUTH,
  USER_ROLES,
};