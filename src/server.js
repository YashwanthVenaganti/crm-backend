const app = require("./app");
const { connectDatabase } = require("./config/database");
const { sequelize } = require("./models");
const seedDatabase = require("./config/seed");
const env = require("./config/env");
const notificationService = require("./services/notification.service");

const startServer = async () => {
  try {
    await connectDatabase();
    const tables = await sequelize.getQueryInterface().showAllTables();
    if (tables.length === 0) {
      await sequelize.sync();
    }
    await seedDatabase();

    app.listen(env.PORT, () => {
      console.log(
        `CRM Backend running at http://localhost:${env.PORT}`
      );
      setTimeout(() => {
        notificationService.processScheduledNotificationChecks().catch((err) => {
          console.error("Initial notification reminder check failed:", err.message);
        });
      }, 5000);
      setInterval(() => {
        notificationService.processScheduledNotificationChecks().catch((err) => {
          console.error("Scheduled notification reminder check failed:", err.message);
        });
      }, 5 * 60 * 1000);
    });
  } catch (error) {
    console.error("Unable to start server:", error.message);
    process.exit(1);
  }
};

startServer();