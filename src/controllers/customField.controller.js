const customFieldService = require("../services/customField.service");

exports.createCustomField = async (req, res, next) => {
  try {
    const field = await customFieldService.createCustomField({
      ...req.body,
      companyId: req.user.companyId,
    });

    res.status(201).json({
      success: true,
      message: "Custom field created successfully",
      data: field,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCustomFields = async (req, res, next) => {
  try {
    const fields = await customFieldService.getCustomFields(
      req.user.companyId,
      req.query.entityType
    );

    res.status(200).json({
      success: true,
      data: fields,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCustomFieldById = async (req, res, next) => {
  try {
    const field = await customFieldService.getCustomFieldById(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: field,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCustomField = async (req, res, next) => {
  try {
    const field = await customFieldService.updateCustomField(
      req.params.id,
      req.user.companyId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Custom field updated successfully",
      data: field,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteCustomField = async (req, res, next) => {
  try {
    const result = await customFieldService.deleteCustomField(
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

exports.saveCustomFieldValues = async (req, res, next) => {
  try {
    const values = await customFieldService.saveCustomFieldValues({
      companyId: req.user.companyId,
      entityType: req.params.entityType,
      entityId: req.params.entityId,
      values: req.body.values,
    });

    res.status(200).json({
      success: true,
      message: "Custom field values saved successfully",
      data: values,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCustomFieldValues = async (req, res, next) => {
  try {
    const values = await customFieldService.getCustomFieldValues(
      req.params.entityType,
      req.params.entityId
    );

    res.status(200).json({
      success: true,
      data: values,
    });
  } catch (error) {
    next(error);
  }
};