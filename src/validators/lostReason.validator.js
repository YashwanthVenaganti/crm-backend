const { body, param, paginationRules } = require("./common.validator");

const createLostReasonValidator = [
  body("name").trim().notEmpty().withMessage("Lost reason name is required."),
  body("description").optional().trim(),
  body("isActive").optional().isBoolean().toBoolean(),
];

const updateLostReasonValidator = [
  param("id").isUUID(),
  body("name").optional().trim().notEmpty(),
  body("description").optional().trim(),
  body("isActive").optional().isBoolean().toBoolean(),
];

const lostReasonIdValidator = [param("id").isUUID()];
const getLostReasonsValidator = [...paginationRules];

module.exports = {
  createLostReasonValidator,
  updateLostReasonValidator,
  lostReasonIdValidator,
  getLostReasonsValidator,
};
