const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../config/database");

// =====================================================
// IMPORT ALL MODELS
// =====================================================

// Company and user management
const Company = require("./company.model")(sequelize, DataTypes);
const Role = require("./role.model")(sequelize, DataTypes);
const Permission = require("./permission.model")(sequelize, DataTypes);
const RolePermission = require("./rolePermission.model")(sequelize, DataTypes);
const Department = require("./department.model")(sequelize, DataTypes);
const Team = require("./team.model")(sequelize, DataTypes);
const User = require("./user.model")(sequelize, DataTypes);
const Session = require("./session.model")(sequelize, DataTypes);

// CRM models
const Activity = require("./activity.model")(sequelize, DataTypes);
const Attachment = require("./attachment.model")(sequelize, DataTypes);
const AuditLog = require("./auditLog.model")(sequelize, DataTypes);
const AutomationRule = require("./automationRule.model")(sequelize, DataTypes);
const Campaign = require("./campaign.model")(sequelize, DataTypes);
const CampaignExpense = require("./campaignExpense.model")(sequelize, DataTypes);
const Communication = require("./communication.model")(sequelize, DataTypes);
const CompanySetting = require("./companySetting.model")(sequelize, DataTypes);
const Contact = require("./contact.model")(sequelize, DataTypes);
const Customer = require("./customer.model")(sequelize, DataTypes);
const CustomField = require("./customField.model")(sequelize, DataTypes);
const CustomFieldValue = require("./customFieldValue.model")(sequelize, DataTypes);
const Deal = require("./deal.model")(sequelize, DataTypes);
const FollowUp = require("./followUp.model")(sequelize, DataTypes);
const IntegrationSetting = require("./integrationSetting.model")(sequelize, DataTypes);
const Lead = require("./lead.model")(sequelize, DataTypes);
const LeadAssignmentHistory = require("./leadAssignmentHistory.model")(sequelize, DataTypes);
const LeadSource = require("./leadSource.model")(sequelize, DataTypes);
const LeadStatusHistory = require("./leadStatusHistory.model")(sequelize, DataTypes);
const LostReason = require("./lostReason.model")(sequelize, DataTypes);
const Note = require("./note.model")(sequelize, DataTypes);
const Notification = require("./notification.model")(sequelize, DataTypes);
const Organization = require("./organization.model")(sequelize, DataTypes);
const Pipeline = require("./pipeline.model")(sequelize, DataTypes);
const PipelineStage = require("./pipelineStage.model")(sequelize, DataTypes);
const Product = require("./product.model")(sequelize, DataTypes);
const Quotation = require("./quotation.model")(sequelize, DataTypes);
const QuotationItem = require("./quotationItem.model")(sequelize, DataTypes);
const Task = require("./task.model")(sequelize, DataTypes);


// =====================================================
// COMPANY ASSOCIATIONS
// =====================================================

// Company -> Roles
Company.hasMany(Role, {
  foreignKey: "companyId",
  as: "roles",
});

Role.belongsTo(Company, {
  foreignKey: "companyId",
  as: "company",
});

// Company -> Users
Company.hasMany(User, {
  foreignKey: "companyId",
  as: "users",
});

User.belongsTo(Company, {
  foreignKey: "companyId",
  as: "company",
});

// Company -> Departments
Company.hasMany(Department, {
  foreignKey: "companyId",
  as: "departments",
});

Department.belongsTo(Company, {
  foreignKey: "companyId",
  as: "company",
});

// Company -> Teams
Company.hasMany(Team, {
  foreignKey: "companyId",
  as: "teams",
});

Team.belongsTo(Company, {
  foreignKey: "companyId",
  as: "company",
});


// =====================================================
// COMPANY-OWNED CRM MODEL ASSOCIATIONS
// =====================================================

// These models contain companyId.
// LeadAssignmentHistory and LeadStatusHistory are excluded
// because their ownership is reached through Lead.

const companyOwnedModels = [
  Activity,
  Attachment,
  AuditLog,
  AutomationRule,
  Campaign,
  CampaignExpense,
  Communication,
  CompanySetting,
  Contact,
  Customer,
  CustomField,
  CustomFieldValue,
  Deal,
  FollowUp,
  IntegrationSetting,
  Lead,
  LeadSource,
  Note,
  Notification,
  Organization,
  Pipeline,
  Product,
  Quotation,
  QuotationItem,
  Task,
];

companyOwnedModels.forEach((model) => {
  model.belongsTo(Company, {
    foreignKey: "companyId",
    as: "company",
  });
});


// =====================================================
// ROLE AND PERMISSION ASSOCIATIONS
// =====================================================

// Role -> RolePermission
Role.hasMany(RolePermission, {
  foreignKey: "roleId",
  as: "rolePermissions",
});

RolePermission.belongsTo(Role, {
  foreignKey: "roleId",
  as: "role",
});

// Permission -> RolePermission
Permission.hasMany(RolePermission, {
  foreignKey: "permissionId",
  as: "roleAssignments",
});

RolePermission.belongsTo(Permission, {
  foreignKey: "permissionId",
  as: "permission",
});

// Role <-> Permission many-to-many
Role.belongsToMany(Permission, {
  through: RolePermission,
  foreignKey: "roleId",
  otherKey: "permissionId",
  as: "permissions",
});

Permission.belongsToMany(Role, {
  through: RolePermission,
  foreignKey: "permissionId",
  otherKey: "roleId",
  as: "roles",
});

// Role -> Users
Role.hasMany(User, {
  foreignKey: "roleId",
  as: "users",
});

User.belongsTo(Role, {
  foreignKey: "roleId",
  as: "role",
});


// =====================================================
// DEPARTMENT ASSOCIATIONS
// =====================================================

// Department -> Users
Department.hasMany(User, {
  foreignKey: "departmentId",
  as: "users",
});

User.belongsTo(Department, {
  foreignKey: "departmentId",
  as: "department",
});

// Department -> Teams
Department.hasMany(Team, {
  foreignKey: "departmentId",
  as: "teams",
});

Team.belongsTo(Department, {
  foreignKey: "departmentId",
  as: "department",
});

// Department manager
Department.belongsTo(User, {
  foreignKey: "managerId",
  as: "manager",
});

User.hasMany(Department, {
  foreignKey: "managerId",
  as: "managedDepartments",
});


// =====================================================
// TEAM ASSOCIATIONS
// =====================================================

// Team -> Users
Team.hasMany(User, {
  foreignKey: "teamId",
  as: "users",
});

User.belongsTo(Team, {
  foreignKey: "teamId",
  as: "team",
});

// Team leader
Team.belongsTo(User, {
  foreignKey: "teamLeaderId",
  as: "teamLeader",
});

User.hasMany(Team, {
  foreignKey: "teamLeaderId",
  as: "ledTeams",
});


// =====================================================
// USER SELF-RELATIONSHIP
// =====================================================

User.belongsTo(User, {
  foreignKey: "reportingManagerId",
  as: "reportingManager",
});

User.hasMany(User, {
  foreignKey: "reportingManagerId",
  as: "subordinates",
});


// =====================================================
// USER AND SESSION ASSOCIATIONS
// =====================================================

User.hasMany(Session, {
  foreignKey: "userId",
  as: "sessions",
});

Session.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});


// =====================================================
// ORGANIZATION ASSOCIATIONS
// =====================================================

// Organization -> Contacts
Organization.hasMany(Contact, {
  foreignKey: "organizationId",
  as: "contacts",
});

Contact.belongsTo(Organization, {
  foreignKey: "organizationId",
  as: "organization",
});

// Organization -> Leads
Organization.hasMany(Lead, {
  foreignKey: "organizationId",
  as: "leads",
});

Lead.belongsTo(Organization, {
  foreignKey: "organizationId",
  as: "organization",
});

// Organization -> Deals
Organization.hasMany(Deal, {
  foreignKey: "organizationId",
  as: "deals",
});

Deal.belongsTo(Organization, {
  foreignKey: "organizationId",
  as: "organization",
});

// Organization -> Customers
Organization.hasMany(Customer, {
  foreignKey: "organizationId",
  as: "customers",
});

Customer.belongsTo(Organization, {
  foreignKey: "organizationId",
  as: "organization",
});


// =====================================================
// CONTACT ASSOCIATIONS
// =====================================================

// Contact -> Leads
Contact.hasMany(Lead, {
  foreignKey: "contactId",
  as: "leads",
});

Lead.belongsTo(Contact, {
  foreignKey: "contactId",
  as: "contact",
});

// Contact -> Deals
Contact.hasMany(Deal, {
  foreignKey: "contactId",
  as: "deals",
});

Deal.belongsTo(Contact, {
  foreignKey: "contactId",
  as: "contact",
});

// Contact -> Communications
Contact.hasMany(Communication, {
  foreignKey: "contactId",
  as: "communications",
});

Communication.belongsTo(Contact, {
  foreignKey: "contactId",
  as: "contact",
});

// Contact -> Notes
Contact.hasMany(Note, {
  foreignKey: "contactId",
  as: "contactNotes",
});

Note.belongsTo(Contact, {
  foreignKey: "contactId",
  as: "contact",
});

// Contact -> Customers
Contact.hasMany(Customer, {
  foreignKey: "contactId",
  as: "customers",
});

Customer.belongsTo(Contact, {
  foreignKey: "contactId",
  as: "contact",
});


// =====================================================
// LEAD SOURCE ASSOCIATIONS
// =====================================================

// LeadSource -> Leads
LeadSource.hasMany(Lead, {
  foreignKey: "sourceId",
  as: "leads",
});

Lead.belongsTo(LeadSource, {
  foreignKey: "sourceId",
  as: "source",
});

// LeadSource -> Campaigns
LeadSource.hasMany(Campaign, {
  foreignKey: "sourceId",
  as: "campaigns",
});

Campaign.belongsTo(LeadSource, {
  foreignKey: "sourceId",
  as: "source",
});


// =====================================================
// LEAD AND USER ASSOCIATIONS
// =====================================================

// Assigned user
User.hasMany(Lead, {
  foreignKey: "assignedToId",
  as: "assignedLeads",
});

Lead.belongsTo(User, {
  foreignKey: "assignedToId",
  as: "assignedTo",
});

// Lead creator
User.hasMany(Lead, {
  foreignKey: "createdById",
  as: "createdLeads",
});

Lead.belongsTo(User, {
  foreignKey: "createdById",
  as: "createdBy",
});


// =====================================================
// PIPELINE AND PIPELINE STAGE ASSOCIATIONS
// =====================================================

// Pipeline -> Stages
Pipeline.hasMany(PipelineStage, {
  foreignKey: "pipelineId",
  as: "stages",
});

PipelineStage.belongsTo(Pipeline, {
  foreignKey: "pipelineId",
  as: "pipeline",
});

// Pipeline -> Leads
Pipeline.hasMany(Lead, {
  foreignKey: "pipelineId",
  as: "leads",
});

Lead.belongsTo(Pipeline, {
  foreignKey: "pipelineId",
  as: "pipeline",
});

// PipelineStage -> Leads
PipelineStage.hasMany(Lead, {
  foreignKey: "stageId",
  as: "leads",
});

Lead.belongsTo(PipelineStage, {
  foreignKey: "stageId",
  as: "stage",
});

// Pipeline -> Deals
Pipeline.hasMany(Deal, {
  foreignKey: "pipelineId",
  as: "deals",
});

Deal.belongsTo(Pipeline, {
  foreignKey: "pipelineId",
  as: "pipeline",
});

// PipelineStage -> Deals
PipelineStage.hasMany(Deal, {
  foreignKey: "stageId",
  as: "deals",
});

Deal.belongsTo(PipelineStage, {
  foreignKey: "stageId",
  as: "stage",
});


// =====================================================
// LEAD ASSIGNMENT HISTORY
// =====================================================

// Lead -> Assignment history
Lead.hasMany(LeadAssignmentHistory, {
  foreignKey: "leadId",
  as: "assignmentHistory",
});

LeadAssignmentHistory.belongsTo(Lead, {
  foreignKey: "leadId",
  as: "lead",
});

// Previous assigned user
User.hasMany(LeadAssignmentHistory, {
  foreignKey: "previousUserId",
  as: "previousLeadAssignments",
});

LeadAssignmentHistory.belongsTo(User, {
  foreignKey: "previousUserId",
  as: "previousUser",
});

// Newly assigned user
User.hasMany(LeadAssignmentHistory, {
  foreignKey: "assignedUserId",
  as: "receivedLeadAssignments",
});

LeadAssignmentHistory.belongsTo(User, {
  foreignKey: "assignedUserId",
  as: "assignedUser",
});

// User who performed assignment
User.hasMany(LeadAssignmentHistory, {
  foreignKey: "assignedById",
  as: "madeLeadAssignments",
});

LeadAssignmentHistory.belongsTo(User, {
  foreignKey: "assignedById",
  as: "assignedBy",
});


// =====================================================
// LEAD STATUS HISTORY
// =====================================================

// Lead -> Status history
Lead.hasMany(LeadStatusHistory, {
  foreignKey: "leadId",
  as: "statusHistory",
});

LeadStatusHistory.belongsTo(Lead, {
  foreignKey: "leadId",
  as: "lead",
});

// Previous stage
PipelineStage.hasMany(LeadStatusHistory, {
  foreignKey: "fromStageId",
  as: "outgoingStageChanges",
});

LeadStatusHistory.belongsTo(PipelineStage, {
  foreignKey: "fromStageId",
  as: "fromStage",
});

// New stage
PipelineStage.hasMany(LeadStatusHistory, {
  foreignKey: "toStageId",
  as: "incomingStageChanges",
});

LeadStatusHistory.belongsTo(PipelineStage, {
  foreignKey: "toStageId",
  as: "toStage",
});

// User who changed the stage
User.hasMany(LeadStatusHistory, {
  foreignKey: "changedById",
  as: "leadStageChanges",
});

LeadStatusHistory.belongsTo(User, {
  foreignKey: "changedById",
  as: "changedBy",
});


// =====================================================
// LEAD AND FOLLOW-UP ASSOCIATIONS
// =====================================================

// Lead -> FollowUps
Lead.hasMany(FollowUp, {
  foreignKey: "leadId",
  as: "followUps",
});

FollowUp.belongsTo(Lead, {
  foreignKey: "leadId",
  as: "lead",
});

// Assigned user
User.hasMany(FollowUp, {
  foreignKey: "assignedToId",
  as: "assignedFollowUps",
});

FollowUp.belongsTo(User, {
  foreignKey: "assignedToId",
  as: "assignedTo",
});

// Creator
User.hasMany(FollowUp, {
  foreignKey: "createdById",
  as: "createdFollowUps",
});

FollowUp.belongsTo(User, {
  foreignKey: "createdById",
  as: "createdBy",
});


// =====================================================
// DEAL ASSOCIATIONS
// =====================================================

// Lead -> Deals
Lead.hasMany(Deal, {
  foreignKey: "leadId",
  as: "deals",
});

Deal.belongsTo(Lead, {
  foreignKey: "leadId",
  as: "lead",
});

// Deal owner
User.hasMany(Deal, {
  foreignKey: "ownerId",
  as: "ownedDeals",
});

Deal.belongsTo(User, {
  foreignKey: "ownerId",
  as: "owner",
});


// =====================================================
// TASK ASSOCIATIONS
// =====================================================

// Lead -> Tasks
Lead.hasMany(Task, {
  foreignKey: "leadId",
  as: "tasks",
});

Task.belongsTo(Lead, {
  foreignKey: "leadId",
  as: "lead",
});

// Deal -> Tasks
Deal.hasMany(Task, {
  foreignKey: "dealId",
  as: "tasks",
});

Task.belongsTo(Deal, {
  foreignKey: "dealId",
  as: "deal",
});

// Assigned user
User.hasMany(Task, {
  foreignKey: "assignedToId",
  as: "assignedTasks",
});

Task.belongsTo(User, {
  foreignKey: "assignedToId",
  as: "assignedTo",
});

// Task creator
User.hasMany(Task, {
  foreignKey: "createdById",
  as: "createdTasks",
});

Task.belongsTo(User, {
  foreignKey: "createdById",
  as: "createdBy",
});


// =====================================================
// ACTIVITY ASSOCIATIONS
// =====================================================

// Lead -> Activities
Lead.hasMany(Activity, {
  foreignKey: "leadId",
  as: "activities",
});

Activity.belongsTo(Lead, {
  foreignKey: "leadId",
  as: "lead",
});

// Deal -> Activities
Deal.hasMany(Activity, {
  foreignKey: "dealId",
  as: "activities",
});

Activity.belongsTo(Deal, {
  foreignKey: "dealId",
  as: "deal",
});

// User -> Activities
User.hasMany(Activity, {
  foreignKey: "userId",
  as: "activities",
});

Activity.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});


// =====================================================
// COMMUNICATION ASSOCIATIONS
// =====================================================

// Lead -> Communications
Lead.hasMany(Communication, {
  foreignKey: "leadId",
  as: "communications",
});

Communication.belongsTo(Lead, {
  foreignKey: "leadId",
  as: "lead",
});

// Deal -> Communications
Deal.hasMany(Communication, {
  foreignKey: "dealId",
  as: "communications",
});

Communication.belongsTo(Deal, {
  foreignKey: "dealId",
  as: "deal",
});

// User -> Communications
User.hasMany(Communication, {
  foreignKey: "userId",
  as: "communications",
});

Communication.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});


// =====================================================
// NOTE ASSOCIATIONS
// =====================================================

// Lead -> Notes
Lead.hasMany(Note, {
  foreignKey: "leadId",
  as: "notes",
});

Note.belongsTo(Lead, {
  foreignKey: "leadId",
  as: "lead",
});

// Deal -> Notes
Deal.hasMany(Note, {
  foreignKey: "dealId",
  as: "dealNotes",
});

Note.belongsTo(Deal, {
  foreignKey: "dealId",
  as: "deal",
});

// User -> Notes
User.hasMany(Note, {
  foreignKey: "userId",
  as: "notes",
});

Note.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});


// =====================================================
// CUSTOM FIELD ASSOCIATIONS
// =====================================================

// CustomField -> CustomFieldValues
CustomField.hasMany(CustomFieldValue, {
  foreignKey: "customFieldId",
  as: "values",
});

CustomFieldValue.belongsTo(CustomField, {
  foreignKey: "customFieldId",
  as: "customField",
});

// CustomFieldValue.entityType and entityId are polymorphic.
// Validate their target records in the service layer.


// =====================================================
// CAMPAIGN ASSOCIATIONS
// =====================================================

// Campaign -> Expenses
Campaign.hasMany(CampaignExpense, {
  foreignKey: "campaignId",
  as: "expenses",
});

CampaignExpense.belongsTo(Campaign, {
  foreignKey: "campaignId",
  as: "campaign",
});

// Campaign owner
User.hasMany(Campaign, {
  foreignKey: "ownerId",
  as: "ownedCampaigns",
});

Campaign.belongsTo(User, {
  foreignKey: "ownerId",
  as: "owner",
});

// Campaign expense creator
User.hasMany(CampaignExpense, {
  foreignKey: "createdById",
  as: "createdCampaignExpenses",
});

CampaignExpense.belongsTo(User, {
  foreignKey: "createdById",
  as: "createdBy",
});


// =====================================================
// CUSTOMER ASSOCIATIONS
// =====================================================

// Lead -> Customers
Lead.hasMany(Customer, {
  foreignKey: "convertedFromLeadId",
  as: "convertedCustomers",
});

Customer.belongsTo(Lead, {
  foreignKey: "convertedFromLeadId",
  as: "convertedFromLead",
});


// =====================================================
// QUOTATION ASSOCIATIONS
// =====================================================

// Quotation -> Items
Quotation.hasMany(QuotationItem, {
  foreignKey: "quotationId",
  as: "items",
});

QuotationItem.belongsTo(Quotation, {
  foreignKey: "quotationId",
  as: "quotation",
});

// Product -> QuotationItems
Product.hasMany(QuotationItem, {
  foreignKey: "productId",
  as: "quotationItems",
});

QuotationItem.belongsTo(Product, {
  foreignKey: "productId",
  as: "product",
});

// Lead -> Quotations
Lead.hasMany(Quotation, {
  foreignKey: "leadId",
  as: "quotations",
});

Quotation.belongsTo(Lead, {
  foreignKey: "leadId",
  as: "lead",
});

// Deal -> Quotations
Deal.hasMany(Quotation, {
  foreignKey: "dealId",
  as: "quotations",
});

Quotation.belongsTo(Deal, {
  foreignKey: "dealId",
  as: "deal",
});

// Customer -> Quotations
Customer.hasMany(Quotation, {
  foreignKey: "customerId",
  as: "quotations",
});

Quotation.belongsTo(Customer, {
  foreignKey: "customerId",
  as: "customer",
});

// Contact -> Quotations
Contact.hasMany(Quotation, {
  foreignKey: "contactId",
  as: "quotations",
});

Quotation.belongsTo(Contact, {
  foreignKey: "contactId",
  as: "contact",
});

// Organization -> Quotations
Organization.hasMany(Quotation, {
  foreignKey: "organizationId",
  as: "quotations",
});

Quotation.belongsTo(Organization, {
  foreignKey: "organizationId",
  as: "organization",
});

// Quotation creator
User.hasMany(Quotation, {
  foreignKey: "createdById",
  as: "createdQuotations",
});

Quotation.belongsTo(User, {
  foreignKey: "createdById",
  as: "createdBy",
});


// =====================================================
// NOTIFICATION ASSOCIATIONS
// =====================================================

User.hasMany(Notification, {
  foreignKey: "userId",
  as: "notifications",
});

Notification.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});


// =====================================================
// AUTOMATION RULE ASSOCIATIONS
// =====================================================

User.hasMany(AutomationRule, {
  foreignKey: "createdById",
  as: "createdAutomationRules",
});

AutomationRule.belongsTo(User, {
  foreignKey: "createdById",
  as: "createdBy",
});


// =====================================================
// AUDIT LOG ASSOCIATIONS
// =====================================================

User.hasMany(AuditLog, {
  foreignKey: "userId",
  as: "auditLogs",
});

AuditLog.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});


// =====================================================
// EXPORT ALL MODELS
// =====================================================

module.exports = {
  sequelize,
  Sequelize,

  // Company and user management
  Company,
  Role,
  Permission,
  RolePermission,
  Department,
  Team,
  User,
  Session,

  // CRM models
  Activity,
  Attachment,
  AuditLog,
  AutomationRule,
  Campaign,
  CampaignExpense,
  Communication,
  CompanySetting,
  Contact,
  Customer,
  CustomField,
  CustomFieldValue,
  Deal,
  FollowUp,
  IntegrationSetting,
  Lead,
  LeadAssignmentHistory,
  LeadSource,
  LeadStatusHistory,
  LostReason,
  Note,
  Notification,
  Organization,
  Pipeline,
  PipelineStage,
  Product,
  Quotation,
  QuotationItem,
  Task,
};