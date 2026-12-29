module.exports = (sequelize, DataTypes) => {
  const CompanySetting = sequelize.define(
    "CompanySetting",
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
      settingKey: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      settingValue: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      category: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      updatedById: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      tableName: "company_settings",
      timestamps: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ["company_id", "setting_key"],
        },
      ],
    }
  );

  return CompanySetting;
};