module.exports = (sequelize, DataTypes) => {
  const IntegrationSetting = sequelize.define(
    "IntegrationSetting",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      companyId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      provider: {
        type: DataTypes.ENUM(
          "meta",
          "facebook",
          "instagram",
          "google_ads",
          "whatsapp",
          "smtp",
          "other"
        ),
        allowNull: false,
      },
      accountName: {
        type: DataTypes.STRING(200),
        allowNull: true,
      },
      externalAccountId: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      credentialsEncrypted: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      webhookSecretEncrypted: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      configuration: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {},
      },
      status: {
        type: DataTypes.ENUM(
          "connected",
          "disconnected",
          "error",
          "pending"
        ),
        allowNull: false,
        defaultValue: "disconnected",
      },
      connectedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      lastError: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "integration_settings",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        { fields: ["company_id", "provider"] },
        { fields: ["company_id", "status"] },
      ],
    }
  );

  return IntegrationSetting;
};