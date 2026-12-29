const env = require("./env");

const appConfig = {
  appName: "Lead Management CRM",

  environment: env.NODE_ENV,

  port: env.PORT,

  frontendUrl: env.FRONTEND_URL,

  apiPrefix: "/api/v1",

  pagination: {
    defaultPage: 1,
    defaultLimit: 10,
    maxLimit: 100,
  },

  security: {
    passwordMinLength: 8,
    passwordMaxLength: 128,
  },
};

module.exports = appConfig;