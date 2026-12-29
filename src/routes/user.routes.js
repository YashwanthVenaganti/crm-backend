
const express = require("express");
const router = express.Router();

const userController = require("../controllers/user.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createUserValidator,
  updateUserValidator,
  updateUserStatusValidator,
  userIdValidator,
  getUsersValidator,
} = require("../validators/user.validator");

router.post("/", requirePermission("users.create"), createUserValidator, validateRequest, userController.createUser);

router.get("/", requirePermission("users.view"), getUsersValidator, validateRequest, userController.getAllUsers);

router.get("/:id", requirePermission("users.view"), userIdValidator, validateRequest, userController.getUserById);

router.put("/:id", requirePermission("users.update"), updateUserValidator, validateRequest, userController.updateUser);

router.patch("/:id/status", requirePermission("users.update"), updateUserStatusValidator, validateRequest, userController.updateUserStatus);

router.delete("/:id", requirePermission("users.delete"), userIdValidator, validateRequest, userController.deleteUser);

module.exports = router;
