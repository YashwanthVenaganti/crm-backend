
const { body, param, paginationRules } = require("./common.validator");

const providers = [
  "meta", "facebook", "instagram", "google_ads",
  "whatsapp", "smtp", "other"
];

const createIntegrationValidator = [
  body("provider").isIn(providers).withMessage("Invalid integration provider."),
  body("accountName").trim().notEmpty().withMessage("Account name is required."),
  body("externalAccountId").optional({ nullable: true }).trim(),
  body("configuration").optional().isObject(),
];

const updateIntegrationValidator = [
  param("id").isUUID(),
  body("accountName").optional().trim().notEmpty(),
  body("externalAccountId").optional({ nullable: true }).trim(),
  body("configuration").optional().isObject(),
];

const integrationIdValidator = [param("id").isUUID()];
const getIntegrationsValidator = [...paginationRules];

module.exports = {
  createIntegrationValidator,
  updateIntegrationValidator,
  integrationIdValidator,
  getIntegrationsValidator,
};
