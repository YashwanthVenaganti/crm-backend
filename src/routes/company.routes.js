
const express = require("express");
const router = express.Router();

const companyController = require("../controllers/company.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createCompanyValidator,
  updateCompanyValidator,
  companyIdValidator,
  getCompaniesValidator,
} = require("../validators/company.validator");

router.post(
  "/",
  requirePermission("companies.create"),
  createCompanyValidator,
  validateRequest,
  companyController.createCompany
);

router.get(
  "/",
  requirePermission("companies.view"),
  getCompaniesValidator,
  validateRequest,
  companyController.getAllCompanies
);

router.get(
  "/current",
  requirePermission("companies.view"),
  companyController.getCurrentCompany
);

router.put(
  "/current",
  requirePermission("companies.update"),
  companyController.updateCurrentCompany
);

router.get(
  "/settings",
  requirePermission("settings.view"),
  companyController.getCompanySettings
);

router.put(
  "/settings",
  requirePermission("settings.update"),
  companyController.updateCompanySetting
);

router.get(
  "/:id",
  requirePermission("companies.view"),
  companyIdValidator,
  validateRequest,
  companyController.getCompanyById
);

router.put(
  "/:id",
  requirePermission("companies.update"),
  updateCompanyValidator,
  validateRequest,
  companyController.updateCompany
);

router.patch(
  "/:id/status",
  requirePermission("companies.update"),
  companyIdValidator,
  validateRequest,
  companyController.updateCompanyStatus
);

module.exports = router;
