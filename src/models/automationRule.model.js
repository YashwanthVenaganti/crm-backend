module.exports = (sequelize, DataTypes) => {
  const AutomationRule = sequelize.define(
    "AutomationRule",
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
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      triggerEvent: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      conditions: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      actions: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      createdById: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      lastExecutedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: "automation_rules",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        { fields: ["company_id", "is_active"] },
        { fields: ["company_id", "trigger_event"] },
      ],
    }
  );

  return AutomationRule;
};