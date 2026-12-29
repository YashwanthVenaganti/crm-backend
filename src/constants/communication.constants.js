const COMMUNICATION_CHANNEL = Object.freeze({
  CALL: "call",
  EMAIL: "email",
  WHATSAPP: "whatsapp",
  SMS: "sms",
  MEETING: "meeting",
  OTHER: "other",
});

const COMMUNICATION_DIRECTION = Object.freeze({
  INBOUND: "inbound",
  OUTBOUND: "outbound",
  INTERNAL: "internal",
});

const COMMUNICATION_STATUS = Object.freeze({
  PENDING: "pending",
  SENT: "sent",
  DELIVERED: "delivered",
  FAILED: "failed",
  RECEIVED: "received",
});

const FOLLOW_UP_TYPE = Object.freeze({
  CALL: "call",
  EMAIL: "email",
  WHATSAPP: "whatsapp",
  MEETING: "meeting",
  DEMO: "demo",
  OTHER: "other",
});

const FOLLOW_UP_STATUS = Object.freeze({
  PENDING: "pending",
  COMPLETED: "completed",
  RESCHEDULED: "rescheduled",
  CANCELLED: "cancelled",
});

const TASK_STATUS = Object.freeze({
  PENDING: "pending",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
});

module.exports = {
  COMMUNICATION_CHANNEL,
  COMMUNICATION_DIRECTION,
  COMMUNICATION_STATUS,
  FOLLOW_UP_TYPE,
  FOLLOW_UP_STATUS,
  TASK_STATUS,
};