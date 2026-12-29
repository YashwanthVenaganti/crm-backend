module.exports = (sequelize, DataTypes) => {
  const CustomFieldValue = sequelize.define(
    "CustomFieldValue",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      customFieldId: {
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
      entityId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      value: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
    },
    {
      tableName: "custom_field_values",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ["custom_field_id", "entity_type", "entity_id"],
        },
        { fields: ["entity_type", "entity_id"] },
      ],
    }
  );

  return CustomFieldValue;
};