module.exports = (sequelize, DataTypes) => {
    const Company = sequelize.define(
        "Company",
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },

            name: {
                type: DataTypes.STRING(150),
                allowNull: false,
            },

            slug: {
                type: DataTypes.STRING(150),
                allowNull: false,
                unique: true,
            },

            logo: {
                type: DataTypes.STRING,
                allowNull: true,
            },

            industry: {
                type: DataTypes.STRING(100),
                allowNull: true,
            },

            email: {
                type: DataTypes.STRING(150),
                allowNull: true,
                validate: {
                    isEmail: true,
                },
            },

            phone: {
                type: DataTypes.STRING(20),
                allowNull: true,
            },

            website: {
                type: DataTypes.STRING,
                allowNull: true,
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

            timezone: {
                type: DataTypes.STRING(100),
                allowNull: false,
                defaultValue: "Asia/Kolkata",
            },

            currency: {
                type: DataTypes.STRING(10),
                allowNull: false,
                defaultValue: "INR",
            },

            gstNumber: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },

            workingHours: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },

            status: {
                type: DataTypes.ENUM("active", "inactive"),
                defaultValue: "active",
            },
        },
        {
            tableName: "companies",
            timestamps: true,
            paranoid: true,
            underscored: true,
        }
    );

    return Company;
};