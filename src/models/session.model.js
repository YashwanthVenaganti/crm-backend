module.exports = (sequelize, DataTypes) => {
    const Session = sequelize.define(
        "Session",
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },

            userId: {
                type: DataTypes.UUID,
                allowNull: false,
            },

            tokenHash: {
                type: DataTypes.STRING,
                allowNull: false,
            },

            ipAddress: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },

            userAgent: {
                type: DataTypes.TEXT,
                allowNull: true,
            },

            expiresAt: {
                type: DataTypes.DATE,
                allowNull: false,
            },

            revokedAt: {
                type: DataTypes.DATE,
                allowNull: true,
            },
        },
        {
            tableName: "sessions",
            timestamps: true,
            underscored: true,
        }
    );

    return Session;
};