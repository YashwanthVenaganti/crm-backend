
const { Sequelize } = require("sequelize");
const pg = require("pg");
const env = require("./env");

const sequelize = new Sequelize(
  env.DB_NAME,
  env.DB_USER,
  env.DB_PASSWORD,
  {
    host: env.DB_HOST,
    port: Number(env.DB_PORT || 5432),
    dialect: "postgres",

    // Explicit PostgreSQL driver
    dialectModule: pg,

    logging:
      env.NODE_ENV === "development"
        ? console.log
        : false,

    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true,
    },

    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },

    dialectOptions: {
      ssl:
        env.NODE_ENV === "production"
          ? {
              require: true,
              rejectUnauthorized: false,
            }
          : false,
    },
  }
);

const connectDatabase = async () => {
  try {
    await sequelize.authenticate();

    console.log(
      "PostgreSQL database connected successfully."
    );
  } catch (error) {
    console.error(
      "Database connection failed:",
      error.message
    );

    throw error;
  }
};

module.exports = sequelize;
module.exports.connectDatabase = connectDatabase;
