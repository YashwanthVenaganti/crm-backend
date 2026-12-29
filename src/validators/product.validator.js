
const { body, param, paginationRules } = require("./common.validator");

const createProductValidator = [
  body("name").trim().notEmpty().withMessage("Product name is required."),
  body("code").optional().trim(),
  body("type").isIn(["product", "service"]),
  body("unitPrice").isFloat({ min: 0 }),
  body("currency").optional().isLength({ min: 3, max: 3 }),
  body("taxRate").optional().isFloat({ min: 0, max: 100 }),
  body("isActive").optional().isBoolean().toBoolean(),
];

const updateProductValidator = [
  param("id").isUUID(),
  body("name").optional().trim().notEmpty(),
  body("type").optional().isIn(["product", "service"]),
  body("unitPrice").optional().isFloat({ min: 0 }),
  body("taxRate").optional().isFloat({ min: 0, max: 100 }),
  body("isActive").optional().isBoolean().toBoolean(),
];

const productIdValidator = [param("id").isUUID()];
const getProductsValidator = [...paginationRules];

module.exports = {
  createProductValidator,
  updateProductValidator,
  productIdValidator,
  getProductsValidator,
};
