
const crypto = require("crypto");

const env = require("../../config/env");

// Verify Meta webhook subscription
const verifyMetaWebhook = (mode, token, challenge) => {
  if (
    mode === "subscribe" &&
    token === process.env.META_WEBHOOK_VERIFY_TOKEN
  ) {
    return challenge;
  }

  return null;
};

// Verify Meta POST request signature
const verifyMetaSignature = (rawBody, signature) => {
  if (!signature || !process.env.META_APP_SECRET) {
    return false;
  }

  const expectedSignature =
    "sha256=" +
    crypto
      .createHmac("sha256", process.env.META_APP_SECRET)
      .update(rawBody)
      .digest("hex");

  const received = Buffer.from(signature);
  const expected = Buffer.from(expectedSignature);

  if (received.length !== expected.length) {
    return false;
  }

  return crypto.timingSafeEqual(received, expected);
};

module.exports = {
  verifyMetaWebhook,
  verifyMetaSignature,
};
