module.exports = (sequelize, DataTypes) => {
  const FollowUp = sequelize.define(
    "FollowUp",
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
        allowNull: false,
      },
      assignedToId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      createdById: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM(
          "call",
          "email",
          "whatsapp",
          "meeting",
          "demo",
          "other"
        ),
        allowNull: false,
      },
      scheduledAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      completedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(
          "pending",
          "completed",
          "rescheduled",
          "cancelled"
        ),
        allowNull: false,
        defaultValue: "pending",
      },
      priority: {
        type: DataTypes.ENUM("low", "medium", "high"),
        allowNull: false,
        defaultValue: "medium",
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      outcome: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      nextFollowUpAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      reminderAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: "follow_ups",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        { fields: ["company_id", "lead_id"] },
        { fields: ["company_id", "assigned_to_id", "scheduled_at"] },
        { fields: ["company_id", "status"] },
        { fields: ["reminder_at"] },
      ],
    }
  );

  return FollowUp;
};