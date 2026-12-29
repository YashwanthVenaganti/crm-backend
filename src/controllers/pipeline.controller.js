const pipelineService = require("../services/pipeline.service");

exports.createPipeline = async (req, res, next) => {
  try {
    const pipeline = await pipelineService.createPipeline({
      ...req.body,
      companyId: req.user.companyId,
    });

    res.status(201).json({
      success: true,
      message: "Pipeline created successfully",
      data: pipeline,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllPipelines = async (req, res, next) => {
  try {
    const result = await pipelineService.getAllPipelines(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      data: result.pipelines,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

exports.getPipelineById = async (req, res, next) => {
  try {
    const pipeline = await pipelineService.getPipelineById(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: pipeline,
    });
  } catch (error) {
    next(error);
  }
};

exports.updatePipeline = async (req, res, next) => {
  try {
    const pipeline = await pipelineService.updatePipeline(
      req.params.id,
      req.user.companyId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Pipeline updated successfully",
      data: pipeline,
    });
  } catch (error) {
    next(error);
  }
};

exports.setDefaultPipeline = async (req, res, next) => {
  try {
    const pipeline = await pipelineService.setDefaultPipeline(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      message: "Default pipeline updated successfully",
      data: pipeline,
    });
  } catch (error) {
    next(error);
  }
};

exports.deletePipeline = async (req, res, next) => {
  try {
    const result = await pipelineService.deletePipeline(
      req.params.id,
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