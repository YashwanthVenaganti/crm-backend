module.exports = (sequelize, DataTypes) => {
  const Team = sequelize.define(
    "Team",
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

      departmentId: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      teamLeaderId: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM("active", "inactive"),
        allowNull: false,
        defaultValue: "active",
      },
    },
    {
      tableName: "teams",
      timestamps: true,
      paranoid: true,
      underscored: true,

      indexes: [
        {
          unique: true,
          fields: ["company_id", "name"],
        },
        {
          fields: ["company_id", "department_id"],
        },
        {
          fields: ["team_leader_id"],
        },
      ],
    }
  );

  return Team;
};