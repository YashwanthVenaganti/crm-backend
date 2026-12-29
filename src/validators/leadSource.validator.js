
const { body, param, paginationRules } = require("./common.validator");

const sourceTypes = [
  "website", "social", "advertisement", "referral",
  "phone", "walk_in", "manual", "other"
];

const createLeadSourceValidator = [
  body("name").trim().notEmpty().withMessage("Source name is required."),
  body("sourceType").optional().isIn(sourceTypes).withMessage("Invalid source type."),
  body("description").optional().trim(),
  body("isActive").optional().isBoolean().toBoolean(),
];

const updateLeadSourceValidator = [
  param("id").isUUID(),
  body("name").optional().trim().notEmpty(),
  body("sourceType").optional().isIn(sourceTypes),
  body("description").optional().trim(),
  body("isActive").optional().isBoolean().toBoolean(),
];

const leadSourceIdValidator = [param("id").isUUID()];
const getLeadSourcesValidator = [...paginationRules];

module.exports = {
  createLeadSourceValidator,
  updateLeadSourceValidator,
  leadSourceIdValidator,
  getLeadSourcesValidator,
};
