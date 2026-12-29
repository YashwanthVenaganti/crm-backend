module.exports = (sequelize, DataTypes) => {
  const Customer = sequelize.define(
    "Customer",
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
      customerNumber: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      contactId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      organizationId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      convertedFromLeadId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      customerType: {
        type: DataTypes.ENUM("individual", "organization"),
        allowNull: false,
        defaultValue: "individual",
      },
      status: {
        type: DataTypes.ENUM("active", "inactive"),
        allowNull: false,
        defaultValue: "active",
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "customers",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ["company_id", "customer_number"],
        },
        { fields: ["company_id", "contact_id"] },
        { fields: ["company_id", "organization_id"] },
        { fields: ["converted_from_lead_id"] },
      ],
    }
  );

  return Customer;
};