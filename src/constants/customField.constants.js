const CUSTOM_FIELD_ENTITY = Object.freeze({
  LEAD: "lead",
  CONTACT: "contact",
  DEAL: "deal",
  CUSTOMER: "customer",
  ORGANIZATION: "organization",
  TASK: "task",
});

const CUSTOM_FIELD_TYPE = Object.freeze({
  TEXT: "text",
  TEXTAREA: "textarea",
  NUMBER: "number",
  EMAIL: "email",
  PHONE: "phone",
  DATE: "date",
  DATETIME: "datetime",
  DROPDOWN: "dropdown",
  MULTI_SELECT: "multi_select",
  CHECKBOX: "checkbox",
  RADIO: "radio",
  URL: "url",
  FILE: "file",
});

module.exports = {
  CUSTOM_FIELD_ENTITY,
  CUSTOM_FIELD_TYPE,
};