
const express = require("express");
const router = express.Router();

const pipelineController = require("../controllers/pipeline.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createPipelineValidator,
  updatePipelineValidator,
  pipelineIdValidator,
  getPipelinesValidator,
} = require("../validators/pipeline.validator");

router.post("/", requirePermission("pipelines.create"), createPipelineValidator, validateRequest, pipelineController.createPipeline);

router.get("/", requirePermission("pipelines.view"), getPipelinesValidator, validateRequest, pipelineController.getAllPipelines);

router.patch("/:id/default", requirePermission("pipelines.update"), pipelineIdValidator, validateRequest, pipelineController.setDefaultPipeline);

router.get("/:id", requirePermission("pipelines.view"), pipelineIdValidator, validateRequest, pipelineController.getPipelineById);

router.put("/:id", requirePermission("pipelines.update"), updatePipelineValidator, validateRequest, pipelineController.updatePipeline);

router.delete("/:id", requirePermission("pipelines.delete"), pipelineIdValidator, validateRequest, pipelineController.deletePipeline);

module.exports = router;
