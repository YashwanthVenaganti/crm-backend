const QUOTATION_STATUS = Object.freeze({
  DRAFT: "draft",
  SENT: "sent",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  EXPIRED: "expired",
});

const CUSTOMER_TYPE = Object.freeze({
  INDIVIDUAL: "individual",
  ORGANIZATION: "organization",
});

const CUSTOMER_STATUS = Object.freeze({
  ACTIVE: "active",
  INACTIVE: "inactive",
});

const PRODUCT_TYPE = Object.freeze({
  PRODUCT: "product",
  SERVICE: "service",
});

module.exports = {
  QUOTATION_STATUS,
  CUSTOMER_TYPE,
  CUSTOMER_STATUS,
  PRODUCT_TYPE,
};