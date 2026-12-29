module.exports = (sequelize, DataTypes) => {
    const Permission = sequelize.define(
        "Permission",
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },

            module: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },

            name: {
                type: DataTypes.STRING(150),
                allowNull: false,
            },

            permissionKey: {
                type: DataTypes.STRING(150),
                allowNull: false,
                unique: true,
            },

            description: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
        },
        {
            tableName: "permissions",
            timestamps: true,
            underscored: true,
        }
    );

    return Permission;
};