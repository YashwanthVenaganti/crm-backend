module.exports = (sequelize, DataTypes) => {
  const LeadAssignmentHistory = sequelize.define(
    "LeadAssignmentHistory",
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
      previousUserId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      assignedUserId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      assignedById: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      assignedAt: {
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
      tableName: "lead_assignment_histories",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        { fields: ["lead_id", "assigned_at"] },
        { fields: ["assigned_user_id"] },
        { fields: ["assigned_by_id"] },
      ],
    }
  );

  return LeadAssignmentHistory;
};
