const CAMPAIGN_TYPE = Object.freeze({
  EMAIL: "email",
  SOCIAL: "social",
  SEARCH: "search",
  EVENT: "event",
  REFERRAL: "referral",
  OTHER: "other",
});

const CAMPAIGN_STATUS = Object.freeze({
  DRAFT: "draft",
  PLANNED: "planned",
  ACTIVE: "active",
  PAUSED: "paused",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
});

const CAMPAIGN_EXPENSE_CATEGORY = Object.freeze({
  ADVERTISING: "advertising",
  SOFTWARE: "software",
  EVENT: "event",
  CONTENT: "content",
  DESIGN: "design",
  OTHER: "other",
});

module.exports = {
  CAMPAIGN_TYPE,
  CAMPAIGN_STATUS,
  CAMPAIGN_EXPENSE_CATEGORY,
};