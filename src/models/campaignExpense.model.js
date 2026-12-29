module.exports = (sequelize, DataTypes) => {
  const CampaignExpense = sequelize.define(
    "CampaignExpense",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      campaignId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      expenseDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      category: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },
      currency: {
        type: DataTypes.STRING(3),
        allowNull: false,
        defaultValue: "INR",
      },
      reference: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      createdById: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      tableName: "campaign_expenses",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        { fields: ["campaign_id", "expense_date"] },
        { fields: ["created_by_id"] },
      ],
    }
  );

  return CampaignExpense;
};