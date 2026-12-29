const INTEGRATION_PROVIDER = Object.freeze({
  META: "meta",
  FACEBOOK: "facebook",
  INSTAGRAM: "instagram",
  GOOGLE_ADS: "google_ads",
  WHATSAPP: "whatsapp",
  SMTP: "smtp",
  OTHER: "other",
});

const INTEGRATION_STATUS = Object.freeze({
  CONNECTED: "connected",
  DISCONNECTED: "disconnected",
  ERROR: "error",
  PENDING: "pending",
});

const INTEGRATION_EVENT = Object.freeze({
  LEAD_CREATED: "lead.created",
  LEAD_UPDATED: "lead.updated",
  LEAD_ASSIGNED: "lead.assigned",
  DEAL_CREATED: "deal.created",
  DEAL_WON: "deal.won",
});

module.exports = {
  INTEGRATION_PROVIDER,
  INTEGRATION_STATUS,
  INTEGRATION_EVENT,
};