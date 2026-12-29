const { Op } = require("sequelize");

const {
  Deal,
  Lead,
  Contact,
  Organization,
  Customer,
  Pipeline,
  PipelineStage,
  User,
  sequelize,
} = require("../models");

const {
  LEAD_STATUS,
  CUSTOMER_TYPE,
  CUSTOMER_STATUS,
  PIPELINE_OUTCOME,
  NOTIFICATION_TYPE,
} = require("../constants");
const sendEmail = require("../utils/sendEmail");
const notificationService = require("./notification.service");

const generateDealNumber = () => {
  const ts = Date.now().toString().slice(-6);
  const rand = Math.floor(100 + Math.random() * 900);
  return `DL-${ts}-${rand}`;
};

const generateCustomerNumber = () => {
  const ts = Date.now().toString().slice(-6);
  const rand = Math.floor(100 + Math.random() * 900);
  return `CUST-${ts}-${rand}`;
};

const convertClosedWonDealToCustomer = async (deal, companyId) => {
  if (!deal) return null;
  let leadRecord = null;
  if (deal.leadId) {
    leadRecord = await Lead.findOne({
      where: { id: deal.leadId, companyId },
    });
  }

  let existingCustomer = null;
  if (deal.leadId) {
    existingCustomer = await Customer.findOne({
      where: { companyId, convertedFromLeadId: deal.leadId },
    });
  }

  if (!existingCustomer) {
    const orgId = deal.organizationId || leadRecord?.organizationId || null;
    existingCustomer = await Customer.create({
      companyId,
      customerNumber: generateCustomerNumber(),
      contactId: deal.contactId || leadRecord?.contactId || null,
      organizationId: orgId,
      convertedFromLeadId: deal.leadId || null,
      customerType: orgId ? CUSTOMER_TYPE.ORGANIZATION : CUSTOMER_TYPE.INDIVIDUAL,
      status: CUSTOMER_STATUS.ACTIVE,
      notes: deal.notes || leadRecord?.description || null,
    });
  }

  if (leadRecord && leadRecord.status !== LEAD_STATUS.WON) {
    await leadRecord.update({ status: LEAD_STATUS.WON });
  }

  const managerAdminIds = await notificationService.getManagersAndAdminIds(companyId);
  const leadName = leadRecord
    ? `${leadRecord.firstName || ""} ${leadRecord.lastName || ""}`.trim() || leadRecord.leadNumber
    : deal.title || deal.dealNumber;
  await notificationService.notifyUsers({
    companyId,
    userIds: managerAdminIds,
    type: NOTIFICATION_TYPE.LEAD_CONVERTED,
    title: "Lead Converted to Customer",
    message: `${leadName} was converted to Customer (${existingCustomer.customerNumber}) from deal "${deal.title}".`,
    entityType: "Customer",
    entityId: existingCustomer.id,
    metadata: { leadId: deal.leadId || null, dealId: deal.id },
  });

  return existingCustomer;
};

exports.createDeal = async (data) => {
  let leadRecord = null;
  if (data.leadId) {
    leadRecord = await Lead.findOne({
      where: {
        id: data.leadId,
        companyId: data.companyId,
      },
    });

    if (!leadRecord) {
      throw Object.assign(new Error("Lead not found"), {
        statusCode: 404,
      });
    }
  }

  let ownerRecord = null;
  if (data.ownerId) {
    ownerRecord = await User.findOne({
      where: {
        id: data.ownerId,
        companyId: data.companyId,
      },
    });

    if (!ownerRecord) {
      throw Object.assign(new Error("Deal owner not found"), {
        statusCode: 404,
      });
    }
  }

  let pipelineId = data.pipelineId || leadRecord?.pipelineId || null;
  if (pipelineId) {
    const pipeline = await Pipeline.findOne({
      where: {
        id: pipelineId,
        companyId: data.companyId,
      },
    });

    if (!pipeline) {
      throw Object.assign(new Error("Pipeline not found"), {
        statusCode: 404,
      });
    }
  } else {
    const defaultPipeline = await Pipeline.findOne({
      where: { companyId: data.companyId, isActive: true },
      order: [
        ["isDefault", "DESC"],
        ["createdAt", "ASC"],
      ],
    });
    pipelineId = defaultPipeline?.id || null;
  }

  let stageId = data.stageId || leadRecord?.stageId || null;
  if (stageId && pipelineId) {
    const stage = await PipelineStage.findOne({
      where: {
        id: stageId,
        pipelineId,
      },
    });

    if (!stage) {
      stageId = null;
    }
  }

  if (!stageId && pipelineId) {
    const firstStage = await PipelineStage.findOne({
      where: { pipelineId, isActive: true },
      order: [["position", "ASC"]],
    });
    stageId = firstStage?.id || null;
  }

  const dealPayload = {
    ...data,
    dealNumber: data.dealNumber || generateDealNumber(),
    contactId: data.contactId || leadRecord?.contactId || null,
    organizationId: data.organizationId || leadRecord?.organizationId || null,
    pipelineId,
    stageId,
    status: data.status || LEAD_STATUS.OPEN,
    notes: data.product
      ? `[Product: ${data.product}]${data.notes ? ` ${data.notes}` : ""}`
      : data.notes,
  };

  const created = await Deal.create(dealPayload);

  if (created.status === LEAD_STATUS.WON) {
    await convertClosedWonDealToCustomer(created, data.companyId);
  }

  // Send non-blocking formatted HTML email notification on deal creation
  const fullDeal = await exports.getDealById(created.id, data.companyId);
  const recipients = [ownerRecord?.email, leadRecord?.email].filter(Boolean);
  if (recipients.length > 0) {
    const val = Number(fullDeal.value || 0);
    const esc = (s) =>
      String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    const leadFullName = fullDeal.lead
      ? `${fullDeal.lead.firstName || ""} ${fullDeal.lead.lastName || ""}`.trim()
      : "—";
    const companyName = fullDeal.organization?.name || "—";
    const ownerName = fullDeal.owner
      ? `${fullDeal.owner.firstName || ""} ${fullDeal.owner.lastName || ""}`.trim()
      : "—";
    const stageName = fullDeal.stage?.name || "—";
    const statusLabel = (fullDeal.status || "open").toUpperCase();
    const closeDate = fullDeal.expectedCloseDate || "Not specified";
    const productLabel = data.product || "—";

    const html = `
      <div style="margin:0;padding:28px 16px;background-color:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0F172A;">
        <div style="max-width:540px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;">
          <div style="height:5px;background:linear-gradient(90deg,#011B38 0%,#0858B2 100%);"></div>
          <div style="padding:28px 28px 22px;">
            <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#0858B2;letter-spacing:0.4px;">WTW LEAD CRM</p>
            <h2 style="margin:0 0 8px;font-size:20px;font-weight:600;color:#0F172A;">${esc(fullDeal.name)}</h2>
            <p style="margin:0 0 20px;font-size:13px;color:#64748B;">
              Deal <strong>${esc(fullDeal.dealNumber)}</strong> &middot; ${esc(stageName)} &middot; ${esc(statusLabel)}
            </p>

            <div style="background:#F0F7FF;border-radius:10px;padding:14px 18px;margin-bottom:20px;">
              <p style="margin:0;font-size:13px;color:#334155;">
                Total Deal Value: <strong style="color:#011B38;font-size:15px;">&#8377;${val.toLocaleString("en-IN")}</strong>
              </p>
            </div>

            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;border-collapse:collapse;">
              <tr>
                <td style="padding:7px 0;color:#64748B;width:40%;">Lead / Company</td>
                <td style="padding:7px 0;color:#0F172A;font-weight:500;">${esc(leadFullName)} (${esc(companyName)})</td>
              </tr>
              <tr>
                <td style="padding:7px 0;color:#64748B;">Product / Service</td>
                <td style="padding:7px 0;color:#0F172A;font-weight:500;">${esc(productLabel)}</td>
              </tr>
              <tr>
                <td style="padding:7px 0;color:#64748B;">Deal Owner</td>
                <td style="padding:7px 0;color:#0F172A;font-weight:500;">${esc(ownerName)}</td>
              </tr>
              <tr>
                <td style="padding:7px 0;color:#64748B;">Expected Close</td>
                <td style="padding:7px 0;color:#0F172A;font-weight:500;">${esc(closeDate)}</td>
              </tr>
            </table>
          </div>
          <div style="padding:14px 28px;background:#F8FAFC;border-top:1px solid #F1F5F9;font-size:11.5px;color:#94A3B8;">
            Sent automatically by WTW Lead CRM
          </div>
        </div>
      </div>
    `;

    sendEmail({
      to: recipients.join(","),
      subject: `New Deal Created: ${fullDeal.name} (${fullDeal.dealNumber})`,
      text: `Deal ${fullDeal.name} (${fullDeal.dealNumber}) has been created.\nRelated Lead: ${leadFullName}\nCompany: ${companyName}\nProduct/Service: ${productLabel}\nStage: ${stageName}\nOwner: ${ownerName}\nTotal Deal Value: INR ${val.toLocaleString("en-IN")}\nExpected Closing Date: ${closeDate}`,
      html,
    }).catch(() => {});
  }

  return fullDeal;
};

exports.getAllDeals = async (companyId, filters = {}) => {
  const where = { companyId };

  if (filters.status) where.status = filters.status;
  if (filters.ownerId) where.ownerId = filters.ownerId;
  if (filters.pipelineId) where.pipelineId = filters.pipelineId;
  if (filters.stageId) where.stageId = filters.stageId;

  if (filters.search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${filters.search}%` } },
      { dealNumber: { [Op.iLike]: `%${filters.search}%` } },
    ];
  }

  return Deal.findAndCountAll({
    where,
    include: [
      { model: Lead, as: "lead" },
      { model: Contact, as: "contact" },
      { model: Organization, as: "organization" },
      { model: Pipeline, as: "pipeline" },
      { model: PipelineStage, as: "stage" },
      { model: User, as: "owner" },
    ],
    order: [["createdAt", "DESC"]],
    limit: Math.min(Number(filters.limit) || 20, 100),
    offset: Math.max(Number(filters.offset) || 0, 0),
    distinct: true,
  });
};

exports.getDealById = async (id, companyId) => {
  const deal = await Deal.findOne({
    where: { id, companyId },
    include: [
      { model: Lead, as: "lead" },
      { model: Contact, as: "contact" },
      { model: Organization, as: "organization" },
      { model: Pipeline, as: "pipeline" },
      { model: PipelineStage, as: "stage" },
      { model: User, as: "owner" },
    ],
  });

  if (!deal) {
    throw Object.assign(new Error("Deal not found"), {
      statusCode: 404,
    });
  }

  return deal;
};

exports.updateDeal = async (id, companyId, data) => {
  const deal = await Deal.findOne({
    where: { id, companyId },
  });

  if (!deal) {
    throw Object.assign(new Error("Deal not found"), {
      statusCode: 404,
    });
  }

  if (data.pipelineId) {
    const pipeline = await Pipeline.findOne({
      where: {
        id: data.pipelineId,
        companyId,
      },
    });

    if (!pipeline) {
      throw Object.assign(new Error("Pipeline not found"), {
        statusCode: 404,
      });
    }
  }

  if (data.stageId) {
    const stage = await PipelineStage.findOne({
      where: {
        id: data.stageId,
        pipelineId: data.pipelineId || deal.pipelineId,
      },
    });

    if (!stage) {
      throw Object.assign(new Error("Invalid deal stage"), {
        statusCode: 400,
      });
    }
  }

  await deal.update(data);
  return deal;
};

exports.updateDealStatus = async (
  id,
  companyId,
  status,
  lostReason
) => {
  const allowedStatuses = [
    LEAD_STATUS.OPEN,
    LEAD_STATUS.WON,
    LEAD_STATUS.LOST,
  ];

  if (!allowedStatuses.includes(status)) {
    throw Object.assign(new Error("Invalid deal status"), {
      statusCode: 400,
    });
  }

  const deal = await Deal.findOne({
    where: { id, companyId },
  });

  if (!deal) {
    throw Object.assign(new Error("Deal not found"), {
      statusCode: 404,
    });
  }

  if (status === LEAD_STATUS.LOST && (!lostReason || !String(lostReason).trim())) {
    throw Object.assign(new Error("Lost reason is required"), {
      statusCode: 400,
    });
  }

  await deal.update({
    status,
    lostReason: status === LEAD_STATUS.LOST ? String(lostReason).trim() : null,
    closedAt:
      status === LEAD_STATUS.OPEN ? null : new Date(),
  });

  if (status === LEAD_STATUS.WON) {
    await convertClosedWonDealToCustomer(deal, companyId);
  }

  return deal;
};

exports.deleteDeal = async (id, companyId) => {
  const deal = await Deal.findOne({
    where: { id, companyId },
  });

  if (!deal) {
    throw Object.assign(new Error("Deal not found"), {
      statusCode: 404,
    });
  }

  await deal.destroy();

  return { message: "Deal deleted successfully" };
};