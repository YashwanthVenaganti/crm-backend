
const { body, param, paginationRules } = require("./common.validator");

const entityTypes = [
  "lead", "contact", "deal", "customer", "organization", "task"
];

const fieldTypes = [
  "text", "textarea", "number", "email", "phone",
  "date", "datetime", "dropdown", "multi_select",
  "checkbox", "radio", "url", "file"
];

const createCustomFieldValidator = [
  body("entityType").isIn(entityTypes).withMessage("Invalid entity type."),
  body("name").trim().notEmpty().withMessage("Field name is required."),
  body("fieldKey")
    .trim()
    .notEmpty()
    .matches(/^[a-z][a-z0-9_]*$/)
    .withMessage("Field key must start with a lowercase letter and contain only lowercase letters, numbers and underscores."),
  body("label").trim().notEmpty().withMessage("Field label is required."),
  body("fieldType").isIn(fieldTypes).withMessage("Invalid field type."),
  body("isRequired").optional().isBoolean().toBoolean(),
  body("displayOrder").optional().isInt({ min: 0 }).toInt(),
  body("options").optional().isArray(),
];

const updateCustomFieldValidator = [
  param("id").isUUID(),
  body("name").optional().trim().notEmpty(),
  body("label").optional().trim().notEmpty(),
  body("fieldType").optional().isIn(fieldTypes),
  body("isRequired").optional().isBoolean().toBoolean(),
  body("isActive").optional().isBoolean().toBoolean(),
  body("displayOrder").optional().isInt({ min: 0 }).toInt(),
  body("options").optional().isArray(),
];

const saveCustomFieldValuesValidator = [
  body("entityType").isIn(entityTypes),
  body("entityId").isUUID(),
  body("values").isArray().withMessage("Values must be an array."),
  body("values.*.customFieldId").isUUID(),
];

const customFieldIdValidator = [param("id").isUUID()];
const getCustomFieldsValidator = [...paginationRules];

module.exports = {
  createCustomFieldValidator,
  updateCustomFieldValidator,
  saveCustomFieldValuesValidator,
  customFieldIdValidator,
  getCustomFieldsValidator,
};
