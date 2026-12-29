const NOTIFICATION_TYPE = Object.freeze({
  NEW_LEAD_RECEIVED: "new_lead_received",
  LEAD_ASSIGNED: "lead_assigned",
  LEAD_REASSIGNED: "lead_reassigned",
  LEAD_UPDATED: "lead_updated",
  UPCOMING_FOLLOW_UP: "upcoming_follow_up",
  OVERDUE_FOLLOW_UP: "overdue_follow_up",
  FOLLOW_UP_REMINDER: "follow_up_reminder",
  TASK_ASSIGNED: "task_assigned",
  TASK_DUE: "task_due",
  TASK_OVERDUE: "task_overdue",
  QUOTATION_APPROVAL: "quotation_approval",
  QUOTATION_UPDATED: "quotation_updated",
  LEAD_CONVERTED: "lead_converted",
  LEAD_NOT_CONTACTED: "lead_not_contacted",
  LEAD_INACTIVE: "lead_inactive",
  DEAL_UPDATED: "deal_updated",
  SYSTEM: "system",
});

const NOTIFICATION_CHANNEL = Object.freeze({
  IN_APP: "in_app",
  EMAIL: "email",
  SMS: "sms",
  WHATSAPP: "whatsapp",
});

const DEFAULT_NOTIFICATION_SETTINGS = Object.freeze({
  channels: {
    inApp: true,
    email: true,
    whatsapp: false,
    sms: false,
    browserPush: true,
  },
  intervals: {
    upcomingFollowUpMinutes: 30,
    leadNotContactedHours: 24,
    leadInactiveDays: 7,
    escalateOverdueToManager: true,
    escalationCheckMinutes: 15,
  },
  events: {
    new_lead_received: true,
    lead_assigned: true,
    lead_reassigned: true,
    upcoming_follow_up: true,
    overdue_follow_up: true,
    task_assigned: true,
    task_overdue: true,
    quotation_approval: true,
    lead_converted: true,
    lead_not_contacted: true,
    lead_inactive: true,
  },
});

module.exports = {
  NOTIFICATION_TYPE,
  NOTIFICATION_CHANNEL,
  DEFAULT_NOTIFICATION_SETTINGS,
};
