module.exports = (sequelize, DataTypes) => {
  const Communication = sequelize.define(
    "Communication",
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
      leadId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      contactId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      dealId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      channel: {
        type: DataTypes.ENUM(
          "call",
          "email",
          "whatsapp",
          "sms",
          "meeting",
          "other"
        ),
        allowNull: false,
      },
      direction: {
        type: DataTypes.ENUM("inbound", "outbound", "internal"),
        allowNull: false,
      },
      subject: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      externalMessageId: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: "completed",
      },
      occurredAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {},
      },
    },
    {
      tableName: "communications",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        { fields: ["company_id", "lead_id"] },
        { fields: ["company_id", "contact_id"] },
        { fields: ["company_id", "deal_id"] },
        { fields: ["user_id"] },
        { fields: ["external_message_id"] },
        { fields: ["occurred_at"] },
      ],
    }
  );

  return Communication;
};