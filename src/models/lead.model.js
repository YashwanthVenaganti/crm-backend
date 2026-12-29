module.exports = (sequelize, DataTypes) => {
  const Lead = sequelize.define(
    "Lead",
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
      leadNumber: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      firstName: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      lastName: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: {
          isEmail: true,
        },
      },
      phone: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      alternatePhone: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      organizationId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      contactId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      sourceId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      pipelineId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      stageId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      assignedToId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      createdById: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      designation: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      website: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: {
          isUrl: true,
        },
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      city: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      state: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      country: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      requirement: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      budget: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: true,
      },
      expectedPurchaseDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      temperature: {
        type: DataTypes.ENUM("hot", "warm", "cold"),
        allowNull: false,
        defaultValue: "cold",
      },
      priority: {
        type: DataTypes.ENUM("low", "medium", "high", "urgent"),
        allowNull: false,
        defaultValue: "medium",
      },
      status: {
        type: DataTypes.ENUM("open", "won", "lost", "on_hold"),
        allowNull: false,
        defaultValue: "open",
      },
      lostReason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      nextFollowUpAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      tags: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      sourceDetails: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {},
      },
    },
    {
      tableName: "leads",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ["company_id", "lead_number"],
        },
        { fields: ["company_id", "email"] },
        { fields: ["company_id", "phone"] },
        { fields: ["company_id", "assigned_to_id"] },
        { fields: ["company_id", "pipeline_id", "stage_id"] },
        { fields: ["company_id", "status"] },
      ],
      validate: {
        emailOrPhoneRequired() {
          if (!this.sourceDetails?.isPublicForm && !this.email && !this.phone) {
            throw new Error("A lead must have an email address or phone number.");
          }
        },
      },
    }
  );

  return Lead;
};