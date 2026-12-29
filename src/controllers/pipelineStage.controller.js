const pipelineStageService = require("../services/pipelineStage.service");

exports.createStage = async (req, res, next) => {
  try {
    const stage = await pipelineStageService.createStage({
      ...req.body,
      pipelineId: req.params.pipelineId,
      companyId: req.user.companyId,
    });

    res.status(201).json({
      success: true,
      message: "Pipeline stage created successfully",
      data: stage,
    });
  } catch (error) {
    next(error);
  }
};

exports.getStagesByPipeline = async (req, res, next) => {
  try {
    const stages = await pipelineStageService.getStagesByPipeline(
      req.params.pipelineId,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: stages,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateStage = async (req, res, next) => {
  try {
    const stage = await pipelineStageService.updateStage(
      req.params.id,
      req.params.pipelineId,
      req.user.companyId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Pipeline stage updated successfully",
      data: stage,
    });
  } catch (error) {
    next(error);
  }
};

exports.reorderStages = async (req, res, next) => {
  try {
    const stages = await pipelineStageService.reorderStages(
      req.params.pipelineId,
      req.user.companyId,
      req.body.stageIds
    );

    res.status(200).json({
      success: true,
      message: "Pipeline stages reordered successfully",
      data: stages,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteStage = async (req, res, next) => {
  try {
    const result = await pipelineStageService.deleteStage(
      req.params.id,
      req.params.pipelineId,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};