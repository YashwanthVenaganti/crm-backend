module.exports = (sequelize, DataTypes) => {
  const PipelineStage = sequelize.define(
    "PipelineStage",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      pipelineId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      key: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      position: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      color: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      isClosed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      outcome: {
        type: DataTypes.ENUM("open", "won", "lost"),
        allowNull: false,
        defaultValue: "open",
      },
      requiredFields: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: "pipeline_stages",
      timestamps: true,
      paranoid: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ["pipeline_id", "key"],
        },
        { fields: ["pipeline_id", "position"] },
      ],
    }
  );

  return PipelineStage;
};