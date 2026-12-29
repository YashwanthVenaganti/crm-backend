module.exports = (sequelize, DataTypes) => {
  const Attachment = sequelize.define(
    "Attachment",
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
      entityType: {
        type: DataTypes.ENUM(
          "lead",
          "contact",
          "deal",
          "customer",
          "quotation",
          "campaign",
          "task",
          "other"
        ),
        allowNull: false,
      },
      entityId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      uploadedById: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      originalName: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      storageKey: {
        type: DataTypes.STRING(500),
        allowNull: false,
        unique: true,
      },
      mimeType: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      sizeBytes: {
        type: DataTypes.BIGINT,
        allowNull: false,
        validate: {
          min: 1,
        },
      },
      checksum: {
        type: DataTypes.STRING(128),
        allowNull: true,
      },
    },
    {
      tableName: "attachments",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        { fields: ["company_id", "entity_type", "entity_id"] },
        { fields: ["uploaded_by_id"] },
      ],
    }
  );

  return Attachment;
};