const { Product } = require("../models");
const { PAGINATION } = require("../constants");
const { Op } = require("sequelize");

const createProduct = async (data) => {
  return Product.create(data);
};

const getAllProducts = async (companyId, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit) || PAGINATION.DEFAULT_LIMIT, 1),
    PAGINATION.MAX_LIMIT
  );

  const where = { companyId };

  if (query.search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${query.search}%` } },
      { code: { [Op.iLike]: `%${query.search}%` } },
      { description: { [Op.iLike]: `%${query.search}%` } },
    ];
  }

  if (query.type) {
    where.type = query.type;
  }

  if (query.isActive !== undefined) {
    where.isActive =
      query.isActive === true || query.isActive === "true";
  }

  const { count, rows } = await Product.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    products: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getProductById = async (id, companyId) => {
  const product = await Product.findOne({
    where: { id, companyId },
  });

  if (!product) {
    const error = new Error("Product not found.");
    error.statusCode = 404;
    throw error;
  }

  return product;
};

const updateProduct = async (id, companyId, data) => {
  const product = await getProductById(id, companyId);

  await product.update(data);

  return product;
};

const deleteProduct = async (id, companyId) => {
  const product = await getProductById(id, companyId);

  await product.destroy();

  return { message: "Product deleted successfully." };
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};