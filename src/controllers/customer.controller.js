const customerService = require("../services/customer.service");

exports.createCustomer = async (req, res, next) => {
  try {
    const customer = await customerService.createCustomer({
      ...req.body,
      companyId: req.user.companyId,
    });

    res.status(201).json({
      success: true,
      message: "Customer created successfully",
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllCustomers = async (req, res, next) => {
  try {
    const result = await customerService.getAllCustomers(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      data: result.rows,
      total: result.count,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCustomerById = async (req, res, next) => {
  try {
    const customer = await customerService.getCustomerById(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCustomer = async (req, res, next) => {
  try {
    const customer = await customerService.updateCustomer(
      req.params.id,
      req.user.companyId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteCustomer = async (req, res, next) => {
  try {
    const result = await customerService.deleteCustomer(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

exports.convertLeadToCustomer = async (req, res, next) => {
  try {
    const customer = await customerService.convertLeadToCustomer(
      req.params.leadId,
      req.user.companyId,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Lead converted to customer successfully",
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};