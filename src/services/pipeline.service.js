const {
  Pipeline,
  PipelineStage,
  Lead,
  sequelize,
} = require("../models");

const { PAGINATION } = require("../constants");

const createPipeline = async (data) => {
  const { stages, ...pipelineData } = data;

  return sequelize.transaction(async (transaction) => {
    if (pipelineData.isDefault) {
      await Pipeline.update(
        { isDefault: false },
        {
          where: { companyId: pipelineData.companyId },
          transaction,
        }
      );
    }

    const pipeline = await Pipeline.create(pipelineData, {
      transaction,
    });

    if (Array.isArray(stages) && stages.length > 0) {
      const stageRecords = stages.map((stage, index) => ({
        ...stage,
        pipelineId: pipeline.id,
        position: stage.position ?? index + 1,
      }));

      await PipelineStage.bulkCreate(stageRecords, {
        transaction,
      });
    }

    return Pipeline.findByPk(pipeline.id, {
      include: [
        {
          model: PipelineStage,
          as: "stages",
          separate: true,
          order: [["position", "ASC"]],
        },
      ],
      transaction,
    });
  });
};

const getAllPipelines = async (companyId, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit) || PAGINATION.DEFAULT_LIMIT, 1),
    PAGINATION.MAX_LIMIT
  );

  const where = { companyId };

  if (query.isActive !== undefined) {
    where.isActive =
      query.isActive === true || query.isActive === "true";
  }

  const { count, rows } = await Pipeline.findAndCountAll({
    where,
    include: [
      {
        model: PipelineStage,
        as: "stages",
        separate: true,
        order: [["position", "ASC"]],
      },
    ],
    order: [
      ["isDefault", "DESC"],
      ["createdAt", "DESC"],
    ],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    pipelines: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getPipelineById = async (id, companyId) => {
  const pipeline = await Pipeline.findOne({
    where: { id, companyId },
    include: [
      {
        model: PipelineStage,
        as: "stages",
        separate: true,
        order: [["position", "ASC"]],
      },
    ],
  });

  if (!pipeline) {
    const error = new Error("Pipeline not found.");
    error.statusCode = 404;
    throw error;
  }

  return pipeline;
};

const updatePipeline = async (id, companyId, data) => {
  const pipeline = await Pipeline.findOne({
    where: { id, companyId },
  });

  if (!pipeline) {
    const error = new Error("Pipeline not found.");
    error.statusCode = 404;
    throw error;
  }

  const { stages, ...pipelineData } = data;

  await sequelize.transaction(async (transaction) => {
    if (pipelineData.isDefault === true) {
      await Pipeline.update(
        { isDefault: false },
        {
          where: { companyId },
          transaction,
        }
      );
    }

    await pipeline.update(pipelineData, { transaction });
  });

  return getPipelineById(id, companyId);
};

const setDefaultPipeline = async (id, companyId) => {
  const pipeline = await Pipeline.findOne({
    where: { id, companyId },
  });

  if (!pipeline) {
    const error = new Error("Pipeline not found.");
    error.statusCode = 404;
    throw error;
  }

  await sequelize.transaction(async (transaction) => {
    await Pipeline.update(
      { isDefault: false },
      {
        where: { companyId },
        transaction,
      }
    );

    await pipeline.update(
      { isDefault: true },
      { transaction }
    );
  });

  return getPipelineById(id, companyId);
};

const deletePipeline = async (id, companyId) => {
  const pipeline = await Pipeline.findOne({
    where: { id, companyId },
  });

  if (!pipeline) {
    const error = new Error("Pipeline not found.");
    error.statusCode = 404;
    throw error;
  }

  const stageIds = await PipelineStage.findAll({
    where: { pipelineId: id },
    attributes: ["id"],
    raw: true,
  });

  const ids = stageIds.map((stage) => stage.id);

  const leadCount = ids.length
    ? await Lead.count({
        where: {
          companyId,
          stageId: ids,
        },
      })
    : 0;

  if (leadCount > 0) {
    const error = new Error(
      "This pipeline contains stages used by leads. Move those leads to another pipeline before deleting it."
    );
    error.statusCode = 409;
    throw error;
  }

  await pipeline.destroy();

  return { message: "Pipeline deleted successfully." };
};

module.exports = {
  createPipeline,
  getAllPipelines,
  getPipelineById,
  updatePipeline,
  setDefaultPipeline,
  deletePipeline,
};