
const express = require("express");
const router = express.Router();

const customerController = require("../controllers/customer.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createCustomerValidator,
  updateCustomerValidator,
  customerIdValidator,
  getCustomersValidator,
  convertLeadValidator,
} = require("../validators/customer.validator");

router.post("/", requirePermission("customers.create"), createCustomerValidator, validateRequest, customerController.createCustomer);

router.post("/convert-lead/:leadId", requirePermission("customers.create"), convertLeadValidator, validateRequest, customerController.convertLeadToCustomer);

router.get("/", requirePermission("customers.view"), getCustomersValidator, validateRequest, customerController.getAllCustomers);

router.get("/:id", requirePermission("customers.view"), customerIdValidator, validateRequest, customerController.getCustomerById);

router.put("/:id", requirePermission("customers.update"), updateCustomerValidator, validateRequest, customerController.updateCustomer);

router.delete("/:id", requirePermission("customers.delete"), customerIdValidator, validateRequest, customerController.deleteCustomer);

module.exports = router;
