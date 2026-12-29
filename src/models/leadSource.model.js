module.exports = (sequelize, DataTypes) => {
  const LeadSource = sequelize.define(
    "LeadSource",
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
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      sourceType: {
        type: DataTypes.ENUM(
          "website",
          "social",
          "advertisement",
          "referral",
          "phone",
          "walk_in",
          "manual",
          "other"
        ),
        allowNull: false,
        defaultValue: "other",
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: "lead_sources",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ["company_id", "name"],
        },
      ],
    }
  );

  return LeadSource;
};