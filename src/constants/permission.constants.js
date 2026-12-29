const PERMISSION_ACTIONS = Object.freeze({
  CREATE: "create",
  READ: "read",
  UPDATE: "update",
  DELETE: "delete",
  ASSIGN: "assign",
  EXPORT: "export",
  IMPORT: "import",
  APPROVE: "approve",
  MANAGE: "manage",
});

const PERMISSION_MODULES = Object.freeze({
  DASHBOARD: "dashboard",
  LEADS: "leads",
  CONTACTS: "contacts",
  ORGANIZATIONS: "organizations",
  CUSTOMERS: "customers",
  DEALS: "deals",
  PIPELINES: "pipelines",
  FOLLOW_UPS: "follow_ups",
  TASKS: "tasks",
  CAMPAIGNS: "campaigns",
  COMMUNICATIONS: "communications",
  QUOTATIONS: "quotations",
  PRODUCTS: "products",
  REPORTS: "reports",
  USERS: "users",
  ROLES: "roles",
  PERMISSIONS: "permissions",
  DEPARTMENTS: "departments",
  TEAMS: "teams",
  SETTINGS: "settings",
  INTEGRATIONS: "integrations",
  NOTIFICATIONS: "notifications",
});

const buildPermissionKey = (module, action) => {
  return `${module}.${action}`;
};

module.exports = {
  PERMISSION_ACTIONS,
  PERMISSION_MODULES,
  buildPermissionKey,
};