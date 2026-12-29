
const { body, param, query } = require("express-validator");

const isUUID = (field) =>
  field.isUUID().withMessage("Must be a valid UUID.");

const requiredString = (field, label, max = 255) =>
  field
    .trim()
    .notEmpty()
    .withMessage(`${label} is required.`)
    .isLength({ max })
    .withMessage(`${label} cannot exceed ${max} characters.`);

const optionalString = (field, label, max = 255) =>
  field
    .optional({ nullable: true })
    .trim()
    .isLength({ max })
    .withMessage(`${label} cannot exceed ${max} characters.`);

const email = (field, required = false) => {
  let rule = field;

  if (required) {
    rule = rule.notEmpty().withMessage("Email is required.");
  } else {
    rule = rule.optional({ nullable: true, checkFalsy: true });
  }

  return rule
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail();
};

const phone = (field, required = false) => {
  let rule = field;

  if (required) {
    rule = rule.notEmpty().withMessage("Phone number is required.");
  } else {
    rule = rule.optional({ nullable: true, checkFalsy: true });
  }

  return rule
    .trim()
    .isMobilePhone("any")
    .withMessage("Enter a valid phone number.");
};

const positiveNumber = (field, label, required = false) => {
  let rule = field;

  if (required) {
    rule = rule.notEmpty().withMessage(`${label} is required.`);
  } else {
    rule = rule.optional({ nullable: true });
  }

  return rule
    .isFloat({ min: 0 })
    .withMessage(`${label} must be zero or greater.`);
};

const validDate = (field, label, required = false) => {
  let rule = field;

  if (required) {
    rule = rule.notEmpty().withMessage(`${label} is required.`);
  } else {
    rule = rule.optional({ nullable: true });
  }

  return rule
    .isISO8601()
    .withMessage(`${label} must be a valid date.`);
};

const uuidParam = (name = "id") =>
  param(name).isUUID().withMessage(`${name} must be a valid UUID.`);

const uuidBody = (name) =>
  body(name)
    .optional({ nullable: true, checkFalsy: true })
    .isUUID()
    .withMessage(`${name} must be a valid UUID.`);

const paginationRules = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer.")
    .toInt(),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100.")
    .toInt(),
];

const enumValue = (field, values, label) =>
  field
    .isIn(values)
    .withMessage(`${label} must be one of: ${values.join(", ")}.`);

module.exports = {
  body,
  param,
  query,
  isUUID,
  requiredString,
  optionalString,
  email,
  phone,
  positiveNumber,
  validDate,
  uuidParam,
  uuidBody,
  paginationRules,
  enumValue,
};
