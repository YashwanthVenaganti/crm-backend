const { Sequelize } = require("sequelize");
const env = require("./env");

const sequelize = new Sequelize(
  env.DB_NAME,
  env.DB_USER,
  env.DB_PASSWORD,
  {
    host: env.DB_HOST,
    port: env.DB_PORT,
    dialect: "postgres",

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
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },

    dialectOptions:
      env.NODE_ENV === "production"
        ? {
            // Configure SSL according to your database provider.
            ssl: {
              require: true,
              rejectUnauthorized: true,
            },
          }
        : {},
  }
);

const connectDatabase = async () => {
  try {
    await sequelize.authenticate();

    console.log("PostgreSQL database connected successfully.");
  } catch (error) {
    console.error("Database connection failed:", error.message);
    throw error;
  }
};

module.exports = sequelize;
module.exports.connectDatabase = connectDatabase;