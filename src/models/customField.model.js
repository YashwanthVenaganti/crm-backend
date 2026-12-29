module.exports = (sequelize, DataTypes) => {
  const CustomField = sequelize.define(
    "CustomField",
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
      entityType: {
        type: DataTypes.ENUM(
          "lead",
          "contact",
          "organization",
          "deal",
          "customer",
          "task",
          "quotation"
        ),
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      fieldKey: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      label: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      fieldType: {
        type: DataTypes.ENUM(
          "text",
          "textarea",
          "number",
          "email",
          "phone",
          "date",
          "datetime",
          "dropdown",
          "multi_select",
          "checkbox",
          "radio",
          "url",
          "file"
        ),
        allowNull: false,
      },
      options: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: [],
      },
      placeholder: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      defaultValue: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      isRequired: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      displayOrder: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      validationRules: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {},
      },
    },
    {
      tableName: "custom_fields",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ["company_id", "entity_type", "field_key"],
        },
        { fields: ["company_id", "entity_type", "is_active"] },
      ],
    }
  );

  return CustomField;
};