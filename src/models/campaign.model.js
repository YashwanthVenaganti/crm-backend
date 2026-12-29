module.exports = (sequelize, DataTypes) => {
  const Campaign = sequelize.define(
    "Campaign",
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
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM(
          "email",
          "social",
          "search",
          "event",
          "referral",
          "other"
        ),
        allowNull: false,
      },
      startDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      endDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      budget: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },
      actualSpend: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },
      ownerId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      sourceId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      utmSource: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      utmMedium: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      utmCampaign: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(
          "draft",
          "planned",
          "active",
          "paused",
          "completed",
          "cancelled"
        ),
        allowNull: false,
        defaultValue: "draft",
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "campaigns",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        { fields: ["company_id", "status"] },
        { fields: ["company_id", "owner_id"] },
        { fields: ["source_id"] },
      ],
      validate: {
        validDateRange() {
          if (
            this.startDate &&
            this.endDate &&
            this.endDate < this.startDate
          ) {
            throw new Error("Campaign end date cannot be before start date.");
          }
        },
      },
    }
  );

  return Campaign;
};