const {
  Pipeline,
  PipelineStage,
  Lead,
  sequelize,
} = require("../models");

const getPipeline = async (pipelineId, companyId) => {
  const pipeline = await Pipeline.findOne({
    where: { id: pipelineId, companyId },
  });

  if (!pipeline) {
    const error = new Error("Pipeline not found.");
    error.statusCode = 404;
    throw error;
  }

  return pipeline;
};

const createStage = async (data) => {
  const pipeline = await getPipeline(
    data.pipelineId,
    data.companyId
  );

  const existingStage = await PipelineStage.findOne({
    where: {
      pipelineId: pipeline.id,
      key: data.key,
    },
  });

  if (existingStage) {
    const error = new Error(
      "A stage with this key already exists in the pipeline."
    );
    error.statusCode = 409;
    throw error;
  }

  let position = data.position;

  if (!position) {
    const lastStage = await PipelineStage.findOne({
      where: { pipelineId: pipeline.id },
      order: [["position", "DESC"]],
    });

    position = lastStage ? lastStage.position + 1 : 1;
  }

  return PipelineStage.create({
    ...data,
    position,
  });
};

const getStagesByPipeline = async (pipelineId, companyId) => {
  await getPipeline(pipelineId, companyId);

  return PipelineStage.findAll({
    where: { pipelineId },
    order: [["position", "ASC"]],
  });
};

const updateStage = async (
  id,
  pipelineId,
  companyId,
  data
) => {
  await getPipeline(pipelineId, companyId);

  const stage = await PipelineStage.findOne({
    where: { id, pipelineId },
  });

  if (!stage) {
    const error = new Error("Pipeline stage not found.");
    error.statusCode = 404;
    throw error;
  }

  if (data.key && data.key !== stage.key) {
    const duplicate = await PipelineStage.findOne({
      where: {
        pipelineId,
        key: data.key,
      },
    });

    if (duplicate) {
      const error = new Error(
        "A stage with this key already exists in the pipeline."
      );
      error.statusCode = 409;
      throw error;
    }
  }

  await stage.update(data);

  return stage;
};

const reorderStages = async (
  pipelineId,
  companyId,
  stageIds
) => {
  await getPipeline(pipelineId, companyId);

  if (!Array.isArray(stageIds) || stageIds.length === 0) {
    const error = new Error("stageIds must be a non-empty array.");
    error.statusCode = 400;
    throw error;
  }

  const uniqueIds = [...new Set(stageIds)];

  if (uniqueIds.length !== stageIds.length) {
    const error = new Error("Duplicate stage IDs are not allowed.");
    error.statusCode = 400;
    throw error;
  }

  const stages = await PipelineStage.findAll({
    where: { pipelineId },
    attributes: ["id"],
  });

  const existingIds = stages.map((stage) => stage.id);

  if (
    existingIds.length !== uniqueIds.length ||
    !uniqueIds.every((id) => existingIds.includes(id))
  ) {
    const error = new Error(
      "The supplied stage IDs must contain every stage in this pipeline exactly once."
    );
    error.statusCode = 400;
    throw error;
  }

  await sequelize.transaction(async (transaction) => {
    for (const [index, stageId] of uniqueIds.entries()) {
      await PipelineStage.update(
        { position: index + 1 },
        {
          where: {
            id: stageId,
            pipelineId,
          },
          transaction,
        }
      );
    }
  });

  return getStagesByPipeline(pipelineId, companyId);
};

const deleteStage = async (
  id,
  pipelineId,
  companyId
) => {
  await getPipeline(pipelineId, companyId);

  const stage = await PipelineStage.findOne({
    where: { id, pipelineId },
  });

  if (!stage) {
    const error = new Error("Pipeline stage not found.");
    error.statusCode = 404;
    throw error;
  }

  const leadCount = await Lead.count({
    where: { stageId: id },
  });

  if (leadCount > 0) {
    const error = new Error(
      "This stage is assigned to leads. Move those leads to another stage before deleting it."
    );
    error.statusCode = 409;
    throw error;
  }

  await stage.destroy();

  return { message: "Pipeline stage deleted successfully." };
};

module.exports = {
  createStage,
  getStagesByPipeline,
  updateStage,
  reorderStages,
  deleteStage,
};