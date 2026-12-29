
const express = require("express");
const router = express.Router();

const { authenticate } = require("../middlewares/auth.middleware");
const { enforceCompany } = require("../middlewares/company.middleware");

// Import route files
const authRoutes = require("./auth.routes");
const companyRoutes = require("./company.routes");
const userRoutes = require("./user.routes");
const roleRoutes = require("./role.routes");
const permissionRoutes = require("./permission.routes");
const departmentRoutes = require("./department.routes");
const teamRoutes = require("./team.routes");

const leadRoutes = require("./lead.routes");
const leadSourceRoutes = require("./leadSource.routes");
const lostReasonRoutes = require("./lostReason.routes");
const contactRoutes = require("./contact.routes");
const organizationRoutes = require("./organization.routes");
const customerRoutes = require("./customer.routes");
const customFieldRoutes = require("./customField.routes");

const pipelineRoutes = require("./pipeline.routes");
const pipelineStageRoutes = require("./pipelineStage.routes");
const followUpRoutes = require("./followUp.routes");
const taskRoutes = require("./task.routes");
const dealRoutes = require("./deal.routes");
const productRoutes = require("./product.routes");
const quotationRoutes = require("./quotation.routes");

const campaignRoutes = require("./campaign.routes");
const communicationRoutes = require("./communication.routes");
const integrationRoutes = require("./integration.routes");
const notificationRoutes = require("./notification.routes");

const dashboardRoutes = require("./dashboard.routes");
const reportRoutes = require("./report.routes");
const webhookRoutes = require("./webhook.routes");
const assignmentRuleRoutes = require("./assignmentRule.routes");
const auditLogRoutes = require("./auditLog.routes");

// Public authentication routes
router.use("/auth", authRoutes);

// Public provider webhooks
router.use("/webhooks", webhookRoutes);

// Apply authentication and company isolation to protected CRM routes
const protectedRoutes = express.Router();

protectedRoutes.use(authenticate);
protectedRoutes.use(enforceCompany);

// Company and user management
protectedRoutes.use("/companies", companyRoutes);
protectedRoutes.use("/users", userRoutes);
protectedRoutes.use("/roles", roleRoutes);
protectedRoutes.use("/permissions", permissionRoutes);
protectedRoutes.use("/departments", departmentRoutes);
protectedRoutes.use("/teams", teamRoutes);

// Lead management
protectedRoutes.use("/leads", leadRoutes);
protectedRoutes.use("/lead-sources", leadSourceRoutes);
protectedRoutes.use("/lost-reasons", lostReasonRoutes);
protectedRoutes.use("/contacts", contactRoutes);
protectedRoutes.use("/organizations", organizationRoutes);
protectedRoutes.use("/customers", customerRoutes);
protectedRoutes.use("/custom-fields", customFieldRoutes);

// Sales management
protectedRoutes.use("/pipelines", pipelineRoutes);
protectedRoutes.use("/pipeline-management", pipelineStageRoutes);
protectedRoutes.use("/follow-ups", followUpRoutes);
protectedRoutes.use("/tasks", taskRoutes);
protectedRoutes.use("/deals", dealRoutes);
protectedRoutes.use("/products", productRoutes);
protectedRoutes.use("/quotations", quotationRoutes);

// Marketing and communication
protectedRoutes.use("/campaigns", campaignRoutes);
protectedRoutes.use("/communications", communicationRoutes);
protectedRoutes.use("/integrations", integrationRoutes);
protectedRoutes.use("/notifications", notificationRoutes);

// Dashboard and reports
protectedRoutes.use("/dashboard", dashboardRoutes);
protectedRoutes.use("/reports", reportRoutes);
protectedRoutes.use("/assignment-rules", assignmentRuleRoutes);
protectedRoutes.use("/audit-logs", auditLogRoutes);

router.use("/", protectedRoutes);

module.exports = router;
