const crypto = require("crypto");

const {
  IntegrationSetting,
} = require("../models");

const {
  INTEGRATION_PROVIDER,
  INTEGRATION_STATUS,
} = require("../constants");

const encryptCredentials = (value) => {
  const key = process.env.INTEGRATION_ENCRYPTION_KEY;

  if (!key || !/^[a-f0-9]{64}$/i.test(key)) {
    throw new Error(
      "INTEGRATION_ENCRYPTION_KEY must be a 64-character hexadecimal key"
    );
  }

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    Buffer.from(key, "hex"),
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(value), "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return {
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
    encryptedData: encrypted.toString("hex"),
  };
};

exports.createIntegration = async (data) => {
  if (!Object.values(INTEGRATION_PROVIDER).includes(data.provider)) {
    throw Object.assign(new Error("Invalid integration provider"), {
      statusCode: 400,
    });
  }

  const existing = await IntegrationSetting.findOne({
    where: {
      companyId: data.companyId,
      provider: data.provider,
      externalAccountId: data.externalAccountId || null,
    },
  });

  if (existing) {
    throw Object.assign(new Error("Integration already exists"), {
      statusCode: 409,
    });
  }

  const credentialsEncrypted = data.credentials
    ? encryptCredentials(data.credentials)
    : null;

  const webhookSecretEncrypted = data.webhookSecret
    ? encryptCredentials(data.webhookSecret)
    : null;

  return IntegrationSetting.create({
    companyId: data.companyId,
    provider: data.provider,
    accountName: data.accountName,
    externalAccountId: data.externalAccountId || null,
    credentialsEncrypted,
    webhookSecretEncrypted,
    configuration: data.configuration || {},
    status: INTEGRATION_STATUS.PENDING,
  });
};

exports.getIntegrations = async (companyId) => {
  return IntegrationSetting.findAll({
    where: { companyId },
    attributes: {
      exclude: [
        "credentialsEncrypted",
        "webhookSecretEncrypted",
      ],
    },
    order: [["createdAt", "DESC"]],
  });
};

exports.getIntegrationById = async (id, companyId) => {
  const integration = await IntegrationSetting.findOne({
    where: { id, companyId },
    attributes: {
      exclude: [
        "credentialsEncrypted",
        "webhookSecretEncrypted",
      ],
    },
  });

  if (!integration) {
    throw Object.assign(new Error("Integration not found"), {
      statusCode: 404,
    });
  }

  return integration;
};

exports.updateIntegration = async (id, companyId, data) => {
  const integration = await IntegrationSetting.findOne({
    where: { id, companyId },
  });

  if (!integration) {
    throw Object.assign(new Error("Integration not found"), {
      statusCode: 404,
    });
  }

  const updates = {
    accountName: data.accountName,
    externalAccountId: data.externalAccountId,
    configuration: data.configuration,
  };

  if (data.credentials) {
    updates.credentialsEncrypted = encryptCredentials(data.credentials);
  }

  if (data.webhookSecret) {
    updates.webhookSecretEncrypted = encryptCredentials(data.webhookSecret);
  }

  if (data.status) {
    if (!Object.values(INTEGRATION_STATUS).includes(data.status)) {
      throw Object.assign(new Error("Invalid integration status"), {
        statusCode: 400,
      });
    }

    updates.status = data.status;
  }

  Object.keys(updates).forEach((key) => {
    if (updates[key] === undefined) delete updates[key];
  });

  await integration.update(updates);

  return exports.getIntegrationById(id, companyId);
};

exports.disconnectIntegration = async (id, companyId) => {
  const integration = await IntegrationSetting.findOne({
    where: { id, companyId },
  });

  if (!integration) {
    throw Object.assign(new Error("Integration not found"), {
      statusCode: 404,
    });
  }

  await integration.update({
    status: INTEGRATION_STATUS.DISCONNECTED,
  });

  return { message: "Integration disconnected successfully" };
};