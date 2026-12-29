
const crypto = require("crypto");

const verifyGoogleWebhook = (receivedKey) => {
  const expectedKey = process.env.GOOGLE_ADS_WEBHOOK_KEY;

  if (!receivedKey || !expectedKey) {
    return false;
  }

  const received = Buffer.from(String(receivedKey));
  const expected = Buffer.from(String(expectedKey));

  if (received.length !== expected.length) {
    return false;
  }

  return crypto.timingSafeEqual(received, expected);
};

module.exports = {
  verifyGoogleWebhook,
};
