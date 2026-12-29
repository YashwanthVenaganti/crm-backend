const RECORD_STATUS = Object.freeze({
  ACTIVE: "active",
  INACTIVE: "inactive",
});

const PRIORITY = Object.freeze({
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
});

const VISIBILITY = Object.freeze({
  PRIVATE: "private",
  TEAM: "team",
  COMPANY: "company",
});

const PAGINATION = Object.freeze({
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
});

const DEFAULTS = Object.freeze({
  TIMEZONE: "Asia/Kolkata",
  CURRENCY: "INR",
});

module.exports = {
  RECORD_STATUS,
  PRIORITY,
  VISIBILITY,
  PAGINATION,
  DEFAULTS,
};