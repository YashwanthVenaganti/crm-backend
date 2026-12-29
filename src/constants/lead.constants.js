const LEAD_TEMPERATURE = Object.freeze({
  HOT: "hot",
  WARM: "warm",
  COLD: "cold",
});

const LEAD_STATUS = Object.freeze({
  OPEN: "open",
  WON: "won",
  LOST: "lost",
  ON_HOLD: "on_hold",
});

const LEAD_PRIORITY = Object.freeze({
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
});

const LEAD_SOURCE_TYPE = Object.freeze({
  WEBSITE: "website",
  SOCIAL: "social",
  ADVERTISEMENT: "advertisement",
  REFERRAL: "referral",
  PHONE: "phone",
  WALK_IN: "walk_in",
  MANUAL: "manual",
  OTHER: "other",
});

const LEAD_ACTIVITY_TYPE = Object.freeze({
  CREATED: "lead_created",
  UPDATED: "lead_updated",
  ASSIGNED: "assigned",
  STAGE_CHANGED: "stage_changed",
  FOLLOW_UP: "follow_up",
  CALL: "call",
  EMAIL: "email",
  MEETING: "meeting",
  NOTE_ADDED: "note_added",
});

module.exports = {
  LEAD_TEMPERATURE,
  LEAD_STATUS,
  LEAD_PRIORITY,
  LEAD_SOURCE_TYPE,
  LEAD_ACTIVITY_TYPE,
};