
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const env = require("../config/env");

const generateToken = (payload, options = {}) => {
  return jwt.sign(
    payload,
    env.JWT_SECRET,
    {
      expiresIn: options.expiresIn || env.JWT_EXPIRES_IN || "1d",
      issuer: "lead-crm",
      ...options,
    }
  );
};

const verifyToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET, {
    issuer: "lead-crm",
  });
};

const hashToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

const generateRandomToken = (bytes = 32) => {
  return crypto.randomBytes(bytes).toString("hex");
};

module.exports = {
  generateToken,
  verifyToken,
  hashToken,
  generateRandomToken,
};
