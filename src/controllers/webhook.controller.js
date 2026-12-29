
const {
  verifyMetaWebhook,
  verifyMetaSignature,
} = require("../integrations/webhooks/meta.webhook");

const {
  verifyGoogleWebhook,
} = require("../integrations/webhooks/google.webhook");

const {
  createSocialWebhookLead,
  processMetaWebhook,
  processGoogleWebhook,
} = require("../integrations/webhooks/webhook.service");

const {
  Company,
  CustomField,
  CustomFieldValue,
  Organization,
  Pipeline,
  PipelineStage,
  Session,
  User,
} = require("../models");
const leadService = require("../services/lead.service");

const resolveCompanyId = async (paramCompanyId) => {
  if (paramCompanyId) return paramCompanyId;
  const latestSession = await Session.findOne({
    order: [["createdAt", "DESC"]],
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id", "companyId"],
        required: true,
      },
    ],
  });
  if (latestSession?.user?.companyId) {
    return latestSession.user.companyId;
  }
  const latestCompany = await Company.findOne({
    where: { status: "active" },
    order: [["createdAt", "DESC"]],
    attributes: ["id"],
  });
  return latestCompany?.id || null;
};

// Meta GET verification
const verifyMeta = (req, res) => {
  const challenge = verifyMetaWebhook(
    req.query["hub.mode"],
    req.query["hub.verify_token"],
    req.query["hub.challenge"]
  );

  if (challenge === null) {
    return res.sendStatus(403);
  }

  return res.status(200).send(challenge);
};

// Meta POST event receiver (Facebook & Instagram)
const receiveMetaWebhook = async (req, res, next) => {
  try {
    const signature = req.headers["x-hub-signature-256"];
    if (process.env.META_APP_SECRET && signature) {
      const isValid = verifyMetaSignature(req.body, signature);
      if (!isValid) {
        return res.sendStatus(401);
      }
    }

    const payload = Buffer.isBuffer(req.body)
      ? JSON.parse(req.body.toString("utf8"))
      : req.body;

    const leads = await processMetaWebhook(payload);

    return res.status(201).json({
      success: true,
      message: "Lead captured from Meta webhook.",
      data: leads.length === 1 ? leads[0] : leads,
    });
  } catch (error) {
    next(error);
  }
};

// Unified social webhook receiver (Facebook, Instagram, LinkedIn, Meta, etc.)
const receiveSocialLeadWebhook = (defaultPlatform = "facebook") => async (req, res, next) => {
  try {
    const signature = req.headers["x-hub-signature-256"];
    if (process.env.META_APP_SECRET && signature) {
      const isValid = verifyMetaSignature(req.body, signature);
      if (!isValid) {
        return res.sendStatus(401);
      }
    }

    const payload = Buffer.isBuffer(req.body)
      ? JSON.parse(req.body.toString("utf8"))
      : req.body;

    if (
      (payload?.object === "page" || payload?.object === "instagram") &&
      Array.isArray(payload?.entry)
    ) {
      const leads = await processMetaWebhook(payload);
      return res.status(201).json({
        success: true,
        message: "Lead captured from webhook.",
        data: leads.length === 1 ? leads[0] : leads,
      });
    }

    const lead = await createSocialWebhookLead(payload, defaultPlatform);

    return res.status(201).json({
      success: true,
      message: `Lead captured from ${lead.sourceDetails?.provider || defaultPlatform} webhook.`,
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

// Google Ads lead webhook receiver
const receiveGoogleWebhook = async (req, res, next) => {
  try {
    const payload = JSON.parse(req.body.toString("utf8"));

    if (!verifyGoogleWebhook(payload.google_key)) {
      return res.sendStatus(401);
    }

    if (!payload.lead_id) {
      return res.status(400).json({
        success: false,
        message: "Google lead ID is required.",
      });
    }

    res.sendStatus(200);

    await processGoogleWebhook(payload);
  } catch (error) {
    next(error);
  }
};

const getPublicLeadForm = async (req, res, next) => {
  try {
    const companyId = await resolveCompanyId(req.params.companyId || req.query.companyId);
    const company = companyId
      ? await Company.findByPk(companyId, {
          attributes: ["id", "name", "logo", "industry"],
        })
      : null;

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Form not found.",
      });
    }

    const fields = await CustomField.findAll({
      where: {
        companyId,
        entityType: "lead",
        isActive: true,
      },
      order: [
        ["displayOrder", "ASC"],
        ["createdAt", "ASC"],
      ],
    });

    res.status(200).json({
      success: true,
      data: {
        company,
        fields,
      },
    });
  } catch (error) {
    next(error);
  }
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const submitPublicLeadForm = async (req, res, next) => {
  try {
    const companyId = await resolveCompanyId(req.params.companyId || req.body?.companyId);
    if (!companyId) {
      return res.status(404).json({
        success: false,
        message: "Active company not found.",
      });
    }
    const {
      firstName,
      lastName,
      email,
      phone,
      companyName,
      budget,
      estimatedBudget,
      notes,
      requirement,
      customValues,
    } = req.body;

    let resolvedFirstName = firstName ? String(firstName).trim() : "";
    let resolvedLastName = lastName ? String(lastName).trim() : "";
    let resolvedEmail = email ? String(email).trim() : "";
    let resolvedPhone = phone ? String(phone).trim() : "";
    let resolvedCompany = companyName ? String(companyName).trim() : "";
    let resolvedBudget = budget ?? estimatedBudget ?? null;
    let resolvedRequirement = notes || requirement || "";
    const resolvedCustomEntries = [];

    if (customValues && typeof customValues === "object") {
      const fields = await CustomField.findAll({
        where: { companyId, entityType: "lead", isActive: true },
      });
      const fieldById = new Map(fields.map((f) => [f.id, f]));
      const fieldByKey = new Map();
      for (const f of fields) {
        if (f.fieldKey) fieldByKey.set(String(f.fieldKey).toLowerCase(), f);
        if (f.name) fieldByKey.set(String(f.name).toLowerCase(), f);
        if (f.label) fieldByKey.set(String(f.label).toLowerCase(), f);
      }

      for (const [rawKey, rawVal] of Object.entries(customValues)) {
        if (rawVal === undefined || rawVal === null || rawVal === "") continue;
        const valStr = String(rawVal).trim();
        if (!valStr) continue;

        const field =
          fieldById.get(rawKey) || fieldByKey.get(String(rawKey).toLowerCase());
        const key = field
          ? `${field.fieldKey || ""} ${field.name || ""} ${field.label || ""}`.toLowerCase()
          : String(rawKey).toLowerCase();

        if (!resolvedEmail && (field?.fieldType === "email" || key.includes("email"))) {
          resolvedEmail = valStr;
        } else if (
          !resolvedPhone &&
          (field?.fieldType === "phone" ||
            key.includes("phone") ||
            key.includes("mobile") ||
            key.includes("contact"))
        ) {
          resolvedPhone = valStr;
        } else if (!resolvedCompany && (key.includes("company") || key.includes("organization"))) {
          resolvedCompany = valStr;
        } else if (
          resolvedBudget === null &&
          (key.includes("budget") || key.includes("amount")) &&
          !Number.isNaN(Number(valStr))
        ) {
          resolvedBudget = Number(valStr);
        } else if (
          !resolvedRequirement &&
          (key.includes("note") || key.includes("requirement") || key.includes("message"))
        ) {
          resolvedRequirement = valStr;
        } else if (!resolvedFirstName && (key.includes("first_name") || key.includes("first name") || key === "firstname")) {
          resolvedFirstName = valStr;
        } else if (!resolvedLastName && (key.includes("last_name") || key.includes("last name") || key === "lastname")) {
          resolvedLastName = valStr;
        } else if (
          !resolvedFirstName &&
          (key.includes("full_name") ||
            key.includes("full name") ||
            key.includes("fullname") ||
            key.includes("name"))
        ) {
          const parts = valStr.split(/\s+/).filter(Boolean);
          resolvedFirstName = parts[0] || valStr;
          if (!resolvedLastName && parts.length > 1) {
            resolvedLastName = parts.slice(1).join(" ");
          }
        }

        const customFieldId = field?.id || (UUID_REGEX.test(rawKey) ? rawKey : null);
        if (customFieldId) {
          resolvedCustomEntries.push([customFieldId, rawVal]);
        }
      }
    }

    const fallbackUser = await User.findOne({
      where: { companyId, status: "active" },
      order: [["createdAt", "ASC"]],
      attributes: ["id"],
    });

    let organizationId = null;
    if (resolvedCompany) {
      const [org] = await Organization.findOrCreate({
        where: { companyId, name: resolvedCompany },
        defaults: { companyId, name: resolvedCompany },
      });
      organizationId = org.id;
    }

    let pipelineId = null;
    let stageId = null;
    const defaultPipeline = await Pipeline.findOne({
      where: { companyId, isActive: true },
      order: [["createdAt", "ASC"]],
    });
    if (defaultPipeline) {
      pipelineId = defaultPipeline.id;
      const firstStage = await PipelineStage.findOne({
        where: { pipelineId: defaultPipeline.id, isActive: true },
        order: [["position", "ASC"]],
      });
      if (firstStage) stageId = firstStage.id;
    }

    const parsedBudget =
      resolvedBudget !== undefined &&
      resolvedBudget !== null &&
      resolvedBudget !== "" &&
      !Number.isNaN(Number(resolvedBudget))
        ? Number(resolvedBudget)
        : null;

    const lead = await leadService.createLead({
      companyId,
      createdById: fallbackUser?.id,
      organizationId,
      pipelineId,
      stageId,
      firstName: resolvedFirstName || "Form Lead",
      lastName: resolvedLastName || null,
      email: resolvedEmail || null,
      phone: resolvedPhone || null,
      budget: parsedBudget,
      requirement: resolvedRequirement || null,
      sourceDetails: { isPublicForm: true },
      skipContactCheck: true,
    });

    for (const [customFieldId, value] of resolvedCustomEntries) {
      await CustomFieldValue.create({
        companyId,
        customFieldId,
        entityType: "lead",
        entityId: lead.id,
        value,
      });
    }

    res.status(201).json({
      success: true,
      message: "Thank you! Your enquiry has been submitted.",
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  verifyMeta,
  receiveMetaWebhook,
  receiveSocialLeadWebhook,
  receiveGoogleWebhook,
  getPublicLeadForm,
  submitPublicLeadForm,
};
