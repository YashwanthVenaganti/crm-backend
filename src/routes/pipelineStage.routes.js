
const express = require("express");
const router = express.Router();

const pipelineStageController = require("../controllers/pipelineStage.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createStageValidator,
  updateStageValidator,
  reorderStagesValidator,
  deleteStageValidator,
} = require("../validators/pipelineStage.validator");

router.post(
  "/:pipelineId/stages",
  requirePermission("pipelines.update"),
  createStageValidator,
  validateRequest,
  pipelineStageController.createStage
);

router.get(
  "/:pipelineId/stages",
  requirePermission("pipelines.view"),
  pipelineStageController.getStagesByPipeline
);

router.put(
  "/:pipelineId/stages/reorder",
  requirePermission("pipelines.update"),
  reorderStagesValidator,
  validateRequest,
  pipelineStageController.reorderStages
);

router.put(
  "/:pipelineId/stages/:id",
  requirePermission("pipelines.update"),
  updateStageValidator,
  validateRequest,
  pipelineStageController.updateStage
);

router.delete(
  "/:pipelineId/stages/:id",
  requirePermission("pipelines.update"),
  deleteStageValidator,
  validateRequest,
  pipelineStageController.deleteStage
);

module.exports = router;
