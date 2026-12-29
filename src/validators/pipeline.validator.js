
const { body, param, paginationRules } = require("./common.validator");

const createPipelineValidator = [
  body("name").trim().notEmpty().withMessage("Pipeline name is required."),
  body("description").optional().trim(),
  body("isDefault").optional().isBoolean().toBoolean(),
  body("isActive").optional().isBoolean().toBoolean(),
  body("stages").optional().isArray(),
];

const updatePipelineValidator = [
  param("id").isUUID(),
  body("name").optional().trim().notEmpty(),
  body("description").optional().trim(),
  body("isActive").optional().isBoolean().toBoolean(),
];

const pipelineIdValidator = [param("id").isUUID()];
const getPipelinesValidator = [...paginationRules];

module.exports = {
  createPipelineValidator,
  updatePipelineValidator,
  pipelineIdValidator,
  getPipelinesValidator,
};
