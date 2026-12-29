
const express = require("express");
const router = express.Router();

const webhookController = require("../controllers/webhook.controller");

// Meta webhook verification
router.get(
  "/meta",
  webhookController.verifyMeta
);

// Unified webhook endpoint for all platforms (Facebook, Instagram, LinkedIn, Meta, etc.)
router.get("/", webhookController.verifyMeta);
router.post(
  "/",
  express.raw({
    type: "application/json",
    limit: "2mb",
  }),
  webhookController.receiveSocialLeadWebhook("facebook")
);

// Meta webhook event receiver (Facebook & Instagram)
router.post(
  "/meta",
  express.raw({
    type: "application/json",
    limit: "2mb",
  }),
  webhookController.receiveMetaWebhook
);

// Direct social platform webhooks (no companyId required in URL)
router.post("/facebook", webhookController.receiveSocialLeadWebhook("facebook"));
router.post("/instagram", webhookController.receiveSocialLeadWebhook("instagram"));
router.post("/linkedin", webhookController.receiveSocialLeadWebhook("linkedin"));
router.post("/leads", webhookController.receiveSocialLeadWebhook("facebook"));

// Google Ads webhook receiver
router.post(
  "/google",
  express.raw({
    type: "application/json",
    limit: "2mb",
  }),
  webhookController.receiveGoogleWebhook
);

// Public custom lead capture form (with or without companyId)
router.get("/form", webhookController.getPublicLeadForm);
router.post("/form", webhookController.submitPublicLeadForm);
router.get("/form/:companyId", webhookController.getPublicLeadForm);
router.post("/form/:companyId", webhookController.submitPublicLeadForm);

module.exports = router;
