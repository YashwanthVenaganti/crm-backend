module.exports = (sequelize, DataTypes) => {
  const Task = sequelize.define(
    "Task",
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
      dealId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      assignedToId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      createdById: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      priority: {
        type: DataTypes.ENUM("low", "medium", "high", "urgent"),
        allowNull: false,
        defaultValue: "medium",
      },
      status: {
        type: DataTypes.ENUM("pending", "in_progress", "completed", "cancelled"),
        allowNull: false,
        defaultValue: "pending",
      },
      startAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      dueAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      completedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {},
      },
    },
    {
      tableName: "tasks",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        { fields: ["company_id", "status"] },
        { fields: ["assigned_to_id"] },
        { fields: ["lead_id"] },
        { fields: ["deal_id"] },
        { fields: ["due_at"] },
      ],
    }
  );

  return Task;
};
