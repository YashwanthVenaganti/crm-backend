module.exports = (sequelize, DataTypes) => {
  const LeadStatusHistory = sequelize.define(
    "LeadStatusHistory",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      leadId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      fromStageId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      toStageId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      changedById: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      changedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {},
      },
    },
    {
      tableName: "lead_status_histories",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        { fields: ["lead_id", "changed_at"] },
        { fields: ["to_stage_id"] },
        { fields: ["changed_by_id"] },
      ],
    }
  );

  return LeadStatusHistory;
};