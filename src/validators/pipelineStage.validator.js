
const { body, param } = require("./common.validator");

const createStageValidator = [
  param("pipelineId").isUUID(),
  body("name").trim().notEmpty().withMessage("Stage name is required."),
  body("key").trim().notEmpty().withMessage("Stage key is required."),
  body("position").optional().isInt({ min: 0 }).toInt(),
  body("color").optional().isString(),
  body("isClosed").optional().isBoolean().toBoolean(),
  body("outcome").optional().isIn(["open", "won", "lost"]),
  body("requiredFields").optional().isArray(),
];

const updateStageValidator = [
  param("pipelineId").isUUID(),
  param("id").isUUID(),
  body("name").optional().trim().notEmpty(),
  body("key").optional().trim().notEmpty(),
  body("position").optional().isInt({ min: 0 }).toInt(),
  body("outcome").optional().isIn(["open", "won", "lost"]),
  body("isActive").optional().isBoolean().toBoolean(),
];

const reorderStagesValidator = [
  param("pipelineId").isUUID(),
  body("stageIds").isArray({ min: 1 }),
  body("stageIds.*").isUUID(),
];

const deleteStageValidator = [
  param("pipelineId").isUUID(),
  param("id").isUUID(),
];

module.exports = {
  createStageValidator,
  updateStageValidator,
  reorderStagesValidator,
  deleteStageValidator,
};
