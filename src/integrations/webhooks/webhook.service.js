
const {
  Company,
  LeadSource,
  Organization,
  Pipeline,
  PipelineStage,
  Session,
  User,
} = require("../../models");
const leadService = require("../../services/lead.service");

const PLATFORM_NAMES = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  meta: "Facebook",
  google: "Google Ads",
  google_ads: "Google Ads",
};

const normalizeName = (payload = {}) => {
  if (payload.firstName) {
    return {
      firstName: String(payload.firstName).trim(),
      lastName: payload.lastName ? String(payload.lastName).trim() : null,
    };
  }
  const full = String(payload.fullName || payload.name || "").trim();
  if (!full) {
    return { firstName: "Social Lead", lastName: null };
  }
  const parts = full.split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0],
    lastName: parts.length > 1 ? parts.slice(1).join(" ") : null,
  };
};

const extractMetaFieldData = (fieldData = []) => {
  const out = {};
  for (const item of fieldData) {
    const key = String(item?.name || "").toLowerCase();
    const val = Array.isArray(item?.values) ? item.values[0] : item?.value;
    if (!val) continue;
    if (key === "full_name" || key === "name") out.fullName = val;
    else if (key === "first_name") out.firstName = val;
    else if (key === "last_name") out.lastName = val;
    else if (key.includes("email")) out.email = val;
    else if (key.includes("phone") || key.includes("mobile")) out.phone = val;
    else if (key.includes("company")) out.companyName = val;
  }
  return out;
};

const createSocialWebhookLead = async (payload = {}, defaultPlatform = "facebook") => {
  let companyId = payload.companyId;
  if (!companyId) {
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
      companyId = latestSession.user.companyId;
    }
  }
  if (!companyId) {
    const company = await Company.findOne({
      where: { status: "active" },
      order: [["createdAt", "DESC"]],
      attributes: ["id"],
    });
    if (!company) {
      throw Object.assign(new Error("No active company found."), { statusCode: 404 });
    }
    companyId = company.id;
  }

  const fallbackUser = await User.findOne({
    where: { companyId, status: "active" },
    order: [["createdAt", "ASC"]],
    attributes: ["id"],
  });

  const rawPlatform = String(
    payload.platform || payload.source || payload.object || defaultPlatform
  ).toLowerCase();
  const sourceName = PLATFORM_NAMES[rawPlatform] || "Facebook";

  const [leadSource] = await LeadSource.findOrCreate({
    where: { companyId, name: sourceName },
    defaults: {
      companyId,
      name: sourceName,
      sourceType: "social",
      isActive: true,
    },
  });

  let organizationId = null;
  if (payload.companyName && String(payload.companyName).trim()) {
    const [org] = await Organization.findOrCreate({
      where: { companyId, name: String(payload.companyName).trim() },
      defaults: {
        companyId,
        name: String(payload.companyName).trim(),
      },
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
    if (firstStage) {
      stageId = firstStage.id;
    }
  }

  const { firstName, lastName } = normalizeName(payload);

  const rawBudget = payload.budget ?? payload.estimatedBudget;
  const parsedBudget =
    rawBudget !== undefined && rawBudget !== null && rawBudget !== "" && !Number.isNaN(Number(rawBudget))
      ? Number(rawBudget)
      : null;

  return leadService.createLead({
    companyId,
    createdById: fallbackUser?.id,
    sourceId: leadSource.id,
    organizationId,
    pipelineId,
    stageId,
    firstName,
    lastName,
    email: payload.email ? String(payload.email).trim() : null,
    phone: payload.phone || payload.mobile ? String(payload.phone || payload.mobile).trim() : null,
    alternatePhone: payload.alternatePhone ? String(payload.alternatePhone).trim() : null,
    designation: payload.designation ? String(payload.designation).trim() : null,
    website: payload.website ? String(payload.website).trim() : null,
    address: payload.address ? String(payload.address).trim() : null,
    city: payload.city ? String(payload.city).trim() : null,
    state: payload.state ? String(payload.state).trim() : null,
    country: payload.country ? String(payload.country).trim() : null,
    budget: parsedBudget,
    expectedPurchaseDate: payload.expectedPurchaseDate || null,
    temperature: payload.temperature ? String(payload.temperature).toLowerCase() : undefined,
    priority: payload.priority ? String(payload.priority).toLowerCase() : undefined,
    description: payload.description ? String(payload.description).trim() : null,
    tags: Array.isArray(payload.tags) ? payload.tags : undefined,
    requirement: payload.notes || payload.requirement || payload.message || null,
    sourceDetails: {
      provider: rawPlatform,
      externalLeadId: payload.leadgen_id || payload.lead_id || null,
      formId: payload.form_id || null,
    },
    skipContactCheck: true,
  });
};

const processMetaWebhook = async (payload) => {
  const createdLeads = [];

  if (payload.object === "page" || payload.object === "instagram") {
    const defaultPlatform = payload.object === "instagram" ? "instagram" : "facebook";
    for (const entry of payload.entry || []) {
      for (const change of entry.changes || []) {
        if (change.field === "leadgen") {
          const fieldMapped = extractMetaFieldData(change.value?.field_data);
          const merged = {
            ...fieldMapped,
            ...change.value,
            platform: defaultPlatform,
          };
          const lead = await createSocialWebhookLead(merged, defaultPlatform);
          createdLeads.push(lead);
        }
      }
    }
    if (createdLeads.length > 0) return createdLeads;
  }

  // Fallback for direct flat JSON payload in Postman
  const lead = await createSocialWebhookLead(
    payload,
    payload.object === "instagram" ? "instagram" : "facebook"
  );
  return [lead];
};

const processGoogleWebhook = async (payload) => {
  const googleLead = {
    provider: "google_ads",
    leadId: payload.lead_id,
    formId: payload.form_id,
    campaignId: payload.campaign_id,
    adGroupId: payload.adgroup_id,
    creativeId: payload.creative_id,
    submittedAt: payload.gcl_id,
    userData: payload.user_column_data || [],
  };

  console.log("Google Ads lead event received:", googleLead);
};

module.exports = {
  createSocialWebhookLead,
  processMetaWebhook,
  processGoogleWebhook,
};
