
const { body, param, paginationRules } = require("./common.validator");

const createCommunicationValidator = [
  body("channel").isIn(["call", "email", "whatsapp", "sms", "meeting", "other"]),
  body("direction").isIn(["inbound", "outbound", "internal"]),
  body("leadId").optional({ nullable: true }).isUUID(),
  body("contactId").optional({ nullable: true }).isUUID(),
  body("dealId").optional({ nullable: true }).isUUID(),
  body("subject").optional().trim(),
  body("message").optional().trim(),
  body("occurredAt").optional().isISO8601(),
];

const updateCommunicationValidator = [
  param("id").isUUID(),
  body("subject").optional().trim(),
  body("message").optional().trim(),
  body("status").optional().isString(),
];

const communicationIdValidator = [param("id").isUUID()];
const getCommunicationsValidator = [...paginationRules];

module.exports = {
  createCommunicationValidator,
  updateCommunicationValidator,
  communicationIdValidator,
  getCommunicationsValidator,
};
