const { Op } = require("sequelize");
const { LostReason } = require("../models");

const DEFAULT_LOST_REASONS = [
  "Budget Issue",
  "Not Interested",
  "Competitor Selected",
  "No Response",
  "Requirement Cancelled",
  "Pricing Issue",
  "Product Not Suitable",
  "Timeline Issue",
  "Other",
];

exports.createLostReason = async (data) => {
  const name = data.name.trim();
  const existing = await LostReason.findOne({
    where: {
      companyId: data.companyId,
      name,
    },
  });

  if (existing) {
    throw Object.assign(new Error("Lost reason already exists"), {
      statusCode: 409,
    });
  }

  return LostReason.create({
    companyId: data.companyId,
    name,
    description: data.description || null,
    isActive: data.isActive !== undefined ? data.isActive : true,
  });
};

exports.getAllLostReasons = async (companyId, filters = {}) => {
  const existingCount = await LostReason.count({ where: { companyId } });
  if (existingCount === 0) {
    await LostReason.bulkCreate(
      DEFAULT_LOST_REASONS.map((name) => ({
        companyId,
        name,
        isActive: true,
      })),
      { ignoreDuplicates: true }
    );
  }

  const where = { companyId };

  if (filters.isActive !== undefined) {
    where.isActive = filters.isActive === "true" || filters.isActive === true;
  }

  if (filters.search) {
    where.name = { [Op.iLike]: `%${filters.search}%` };
  }

  return LostReason.findAndCountAll({
    where,
    order: [["name", "ASC"]],
    limit: Math.min(Number(filters.limit) || 50, 100),
    offset: Math.max(Number(filters.offset) || 0, 0),
  });
};

exports.updateLostReason = async (id, companyId, data) => {
  const reason = await LostReason.findOne({ where: { id, companyId } });
  if (!reason) {
    throw Object.assign(new Error("Lost reason not found"), { statusCode: 404 });
  }
  await reason.update({
    ...(data.name !== undefined && { name: data.name.trim() }),
    ...(data.description !== undefined && { description: data.description }),
    ...(data.isActive !== undefined && { isActive: data.isActive }),
  });
  return reason;
};

exports.deleteLostReason = async (id, companyId) => {
  const reason = await LostReason.findOne({ where: { id, companyId } });
  if (!reason) {
    throw Object.assign(new Error("Lost reason not found"), { statusCode: 404 });
  }
  await reason.destroy();
  return { message: "Lost reason deleted successfully" };
};
