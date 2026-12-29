
const express = require("express");
const router = express.Router();

const authController = require("../controllers/auth.controller");

const { authenticate } = require("../middlewares/auth.middleware");
const { authLimiter } = require("../middlewares/rateLimit.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  changePasswordValidator,
} = require("../validators/auth.validator");

// Public authentication routes
router.get("/super-admin-exists", authController.checkSuperAdminExists);

router.post("/register", authLimiter, registerValidator, validateRequest, authController.register);

router.post("/login", authLimiter, loginValidator, validateRequest, authController.login);

router.post("/forgot-password", authLimiter, forgotPasswordValidator, validateRequest, authController.forgotPassword);

router.post("/reset-password", authLimiter, resetPasswordValidator, validateRequest, authController.resetPassword);

// Protected authentication routes
router.get("/me", authenticate, authController.getMe);

router.post("/logout", authenticate, authController.logout);

router.post("/logout-all", authenticate, authController.logoutAllDevices);

router.post("/change-password", authenticate, changePasswordValidator, validateRequest, authController.changePassword);

module.exports = router;
