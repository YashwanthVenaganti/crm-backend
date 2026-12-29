
const express = require("express");
const router = express.Router();

const productController = require("../controllers/product.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createProductValidator,
  updateProductValidator,
  productIdValidator,
  getProductsValidator,
} = require("../validators/product.validator");

router.post("/", requirePermission("products.create"), createProductValidator, validateRequest, productController.createProduct);

router.get("/", requirePermission("products.view"), getProductsValidator, validateRequest, productController.getAllProducts);

router.get("/:id", requirePermission("products.view"), productIdValidator, validateRequest, productController.getProductById);

router.put("/:id", requirePermission("products.update"), updateProductValidator, validateRequest, productController.updateProduct);

router.delete("/:id", requirePermission("products.delete"), productIdValidator, validateRequest, productController.deleteProduct);

module.exports = router;
