module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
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

      employeeId: {
        type: DataTypes.STRING(50),
        allowNull: true,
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
        allowNull: false,
        validate: {
          isEmail: true,
        },
      },

      mobile: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },

      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      roleId: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      departmentId: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      teamId: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      reportingManagerId: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      designation: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      profileImage: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM("active", "inactive", "suspended"),
        allowNull: false,
        defaultValue: "active",
      },

      lastLoginAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      passwordChangedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      twoFactorEnabled: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: "users",
      timestamps: true,
      paranoid: true,
      underscored: true,

      indexes: [
        {
          unique: true,
          fields: ["company_id", "email"],
        },
        {
          unique: true,
          fields: ["company_id", "employee_id"],
        },
        {
          fields: ["company_id", "role_id"],
        },
        {
          fields: ["company_id", "department_id"],
        },
        {
          fields: ["company_id", "team_id"],
        },
        {
          fields: ["reporting_manager_id"],
        },
      ],
    }
  );

  return User;
};