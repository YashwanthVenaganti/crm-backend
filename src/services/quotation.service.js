const {
  Quotation,
  QuotationItem,
  Product,
  Lead,
  Deal,
  Customer,
  Contact,
  Organization,
  User,
  sequelize,
} = require("../models");

const { PAGINATION, NOTIFICATION_TYPE } = require("../constants");
const sendEmail = require("../utils/sendEmail");
const notificationService = require("./notification.service");

const QUOTATION_INCLUDES = [
  { model: QuotationItem, as: "items" },
  { model: Deal, as: "deal" },
  { model: Lead, as: "lead" },
  { model: Customer, as: "customer" },
  { model: Contact, as: "contact" },
  { model: Organization, as: "organization" },
  {
    model: User,
    as: "createdBy",
    attributes: ["id", "firstName", "lastName", "email"],
  },
];

const generateQuotationNumber = () => {
  const ts = Date.now().toString().slice(-6);
  const rand = Math.floor(100 + Math.random() * 900);
  return `QT-${ts}-${rand}`;
};

const calculateQuotationTotals = (items) => {
  let subtotal = 0;
  let discountAmount = 0;
  let taxAmount = 0;

  const calculatedItems = items.map((item) => {
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);
    const discount = Number(item.discountAmount || 0);
    const taxRate = Number(item.taxRate || 0);

    if (
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0 ||
      !Number.isFinite(discount) ||
      discount < 0 ||
      !Number.isFinite(taxRate) ||
      taxRate < 0
    ) {
      const error = new Error("Invalid quotation item values.");
      error.statusCode = 400;
      throw error;
    }

    const grossAmount = quantity * unitPrice;

    if (discount > grossAmount) {
      const error = new Error(
        "Item discount cannot exceed its gross amount."
      );
      error.statusCode = 400;
      throw error;
    }

    const taxableAmount = grossAmount - discount;
    const itemTax = taxableAmount * (taxRate / 100);
    const lineTotal = taxableAmount + itemTax;

    subtotal += grossAmount;
    discountAmount += discount;
    taxAmount += itemTax;

    return {
      ...item,
      quantity,
      unitPrice,
      discountAmount: discount,
      taxRate,
      lineTotal: Number(lineTotal.toFixed(2)),
    };
  });

  return {
    items: calculatedItems,
    subtotal: Number(subtotal.toFixed(2)),
    discountAmount: Number(discountAmount.toFixed(2)),
    taxAmount: Number(taxAmount.toFixed(2)),
    totalAmount: Number(
      (subtotal - discountAmount + taxAmount).toFixed(2)
    ),
  };
};

const validateQuotationReferences = async (
  data,
  companyId,
  transaction
) => {
  const checks = [
    ["leadId", Lead],
    ["dealId", Deal],
    ["customerId", Customer],
    ["contactId", Contact],
    ["organizationId", Organization],
  ];

  for (const [field, Model] of checks) {
    if (!data[field]) continue;

    const record = await Model.findOne({
      where: {
        id: data[field],
        companyId,
      },
      transaction,
    });

    if (!record) {
      const error = new Error(`Invalid ${field}.`);
      error.statusCode = 400;
      throw error;
    }
  }
};

const validateQuotationProducts = async (
  items,
  companyId,
  transaction
) => {
  for (const item of items) {
    if (!item.productId) continue;

    const product = await Product.findOne({
      where: {
        id: item.productId,
        companyId,
      },
      transaction,
    });

    if (!product) {
      const error = new Error(
        `Product not found: ${item.productId}`
      );
      error.statusCode = 400;
      throw error;
    }
  }
};

const createQuotation = async (data) => {
  const { items = [], ...quotationData } = data;

  if (!Array.isArray(items) || items.length === 0) {
    const error = new Error(
      "At least one quotation item is required."
    );
    error.statusCode = 400;
    throw error;
  }

  const totals = calculateQuotationTotals(items);

  return sequelize.transaction(async (transaction) => {
    await validateQuotationReferences(
      quotationData,
      quotationData.companyId,
      transaction
    );

    await validateQuotationProducts(
      items,
      quotationData.companyId,
      transaction
    );

    let resolvedLeadId = quotationData.leadId || null;
    let resolvedContactId = quotationData.contactId || null;
    let resolvedOrgId = quotationData.organizationId || null;
    if (quotationData.dealId) {
      const deal = await Deal.findOne({
        where: { id: quotationData.dealId, companyId: quotationData.companyId },
        transaction,
      });
      if (deal) {
        resolvedLeadId = resolvedLeadId || deal.leadId || null;
        resolvedContactId = resolvedContactId || deal.contactId || null;
        resolvedOrgId = resolvedOrgId || deal.organizationId || null;
      }
    }

    const quotation = await Quotation.create(
      {
        ...quotationData,
        quotationNumber: quotationData.quotationNumber || generateQuotationNumber(),
        leadId: resolvedLeadId,
        contactId: resolvedContactId,
        organizationId: resolvedOrgId,
        issueDate: quotationData.issueDate || new Date().toISOString().slice(0, 10),
        subtotal: totals.subtotal,
        discountAmount: totals.discountAmount,
        taxAmount: totals.taxAmount,
        totalAmount: totals.totalAmount,
      },
      { transaction }
    );

    await QuotationItem.bulkCreate(
      totals.items.map((item) => ({
        quotationId: quotation.id,
        productId: item.productId || null,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        discountAmount: item.discountAmount,
        taxRate: item.taxRate,
        lineTotal: item.lineTotal,
      })),
      { transaction }
    );

    const createdQuotation = await Quotation.findByPk(quotation.id, {
      include: QUOTATION_INCLUDES,
      transaction,
    });

    if (
      Number(totals.discountAmount || 0) > 0 ||
      createdQuotation.status === "draft"
    ) {
      const managerAdminIds = await notificationService.getManagersAndAdminIds(
        quotationData.companyId,
        transaction
      );
      await notificationService.notifyUsers({
        companyId: quotationData.companyId,
        userIds: managerAdminIds,
        type: NOTIFICATION_TYPE.QUOTATION_APPROVAL,
        title: "Quotation Approval Required",
        message: `Quotation ${createdQuotation.quotationNumber} (Total: ₹${Number(createdQuotation.totalAmount || 0).toLocaleString("en-IN")}) is pending approval.`,
        entityType: "Quotation",
        entityId: createdQuotation.id,
        transaction,
      });
    }

    return createdQuotation;
  });
};

const getAllQuotations = async (companyId, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit) || PAGINATION.DEFAULT_LIMIT, 1),
    PAGINATION.MAX_LIMIT
  );

  const where = { companyId };

  if (query.status) {
    where.status = query.status;
  }

  if (query.customerId) {
    where.customerId = query.customerId;
  }

  const { count, rows } = await Quotation.findAndCountAll({
    where,
    include: QUOTATION_INCLUDES,
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });

  return {
    rows,
    count,
    quotations: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getQuotationById = async (id, companyId) => {
  const quotation = await Quotation.findOne({
    where: { id, companyId },
    include: QUOTATION_INCLUDES,
  });

  if (!quotation) {
    const error = new Error("Quotation not found.");
    error.statusCode = 404;
    throw error;
  }

  return quotation;
};

const reviseQuotation = async (id, companyId, userId, overrides = {}) => {
  const existing = await getQuotationById(id, companyId);
  const nextRevision = Number(existing.revision || 1) + 1;
  const baseNumber = String(existing.quotationNumber || "QT").replace(/-R\d+$/i, "");
  const revisedNumber = `${baseNumber}-R${nextRevision}`;

  const itemsInput =
    Array.isArray(overrides.items) && overrides.items.length > 0
      ? overrides.items
      : (existing.items || []).map((it) => ({
          productId: it.productId || null,
          description: it.description,
          quantity: Number(it.quantity),
          unitPrice: Number(it.unitPrice),
          discountAmount: Number(it.discountAmount || 0),
          taxRate: Number(it.taxRate || 0),
        }));

  return createQuotation({
    companyId,
    createdById: userId,
    quotationNumber: revisedNumber,
    leadId: existing.leadId,
    dealId: existing.dealId,
    customerId: existing.customerId,
    contactId: existing.contactId,
    organizationId: existing.organizationId,
    issueDate: new Date().toISOString().slice(0, 10),
    validUntil: overrides.validUntil !== undefined ? overrides.validUntil : existing.validUntil,
    currency: existing.currency || "INR",
    terms: overrides.terms !== undefined ? overrides.terms : existing.terms,
    notes: overrides.notes !== undefined ? overrides.notes : existing.notes,
    status: "draft",
    revision: nextRevision,
    items: itemsInput,
  });
};

const sendQuotationEmail = async (id, companyId, recipientEmail) => {
  const quotation = await getQuotationById(id, companyId);
  const to =
    recipientEmail ||
    quotation.contact?.email ||
    quotation.lead?.email ||
    quotation.organization?.email;

  if (!to) {
    const err = new Error("Recipient email is required.");
    err.statusCode = 400;
    throw err;
  }

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const itemsHtml = (quotation.items || [])
    .map(
      (it) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #F1F5F9;">${esc(it.description)}</td>
        <td style="padding:8px 0;border-bottom:1px solid #F1F5F9;text-align:center;">${Number(it.quantity)}</td>
        <td style="padding:8px 0;border-bottom:1px solid #F1F5F9;text-align:right;">&#8377;${Number(it.unitPrice).toLocaleString("en-IN")}</td>
        <td style="padding:8px 0;border-bottom:1px solid #F1F5F9;text-align:right;">&#8377;${Number(it.lineTotal).toLocaleString("en-IN")}</td>
      </tr>`
    )
    .join("");

  const html = `
    <div style="margin:0;padding:24px;background:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0F172A;">
      <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;">
        <div style="height:5px;background:linear-gradient(90deg,#011B38 0%,#0858B2 100%);"></div>
        <div style="padding:26px;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#0858B2;">WTW LEAD CRM &middot; QUOTATION</p>
          <h2 style="margin:0 0 6px;font-size:20px;">${esc(quotation.quotationNumber)} (Rev v${quotation.revision})</h2>
          <p style="margin:0 0 18px;font-size:13px;color:#64748B;">
            Valid Until: <strong>${esc(quotation.validUntil || "N/A")}</strong>
          </p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;border-collapse:collapse;margin-bottom:16px;">
            <thead>
              <tr style="color:#64748B;border-bottom:1px solid #E2E8F0;">
                <th style="text-align:left;padding:6px 0;">Item</th>
                <th style="text-align:center;padding:6px 0;">Qty</th>
                <th style="text-align:right;padding:6px 0;">Price</th>
                <th style="text-align:right;padding:6px 0;">Total</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <p style="margin:0;text-align:right;font-size:15px;">
            Total Amount: <strong style="color:#011B38;">&#8377;${Number(quotation.totalAmount).toLocaleString("en-IN")}</strong>
          </p>
          ${quotation.terms ? `<p style="margin:14px 0 0;font-size:12px;color:#64748B;"><strong>Terms:</strong> ${esc(quotation.terms)}</p>` : ""}
        </div>
      </div>
    </div>
  `;

  await sendEmail({
    to,
    subject: `Quotation ${quotation.quotationNumber} (Rev v${quotation.revision})`,
    text: `Quotation ${quotation.quotationNumber} (Rev v${quotation.revision}) - Total: INR ${Number(quotation.totalAmount).toLocaleString("en-IN")}. Valid until: ${quotation.validUntil || "N/A"}.`,
    html,
  });

  if (quotation.status === "draft") {
    await quotation.update({ status: "sent" });
  }

  return quotation;
};

const updateQuotationStatus = async (
  id,
  companyId,
  status
) => {
  const quotation = await getQuotationById(id, companyId);

  const allowedStatuses = [
    "draft",
    "sent",
    "accepted",
    "rejected",
    "expired",
  ];

  if (!allowedStatuses.includes(status)) {
    const error = new Error("Invalid quotation status.");
    error.statusCode = 400;
    throw error;
  }

  await quotation.update({ status });

  return quotation;
};

const deleteQuotation = async (id, companyId) => {
  const quotation = await getQuotationById(id, companyId);

  await sequelize.transaction(async (transaction) => {
    await QuotationItem.destroy({
      where: { quotationId: id },
      transaction,
    });

    await quotation.destroy({ transaction });
  });

  return { message: "Quotation deleted successfully." };
};

module.exports = {
  createQuotation,
  getAllQuotations,
  getQuotationById,
  updateQuotationStatus,
  reviseQuotation,
  sendQuotationEmail,
  deleteQuotation,
};