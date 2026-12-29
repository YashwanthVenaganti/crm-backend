const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const appConfig = require("./config/appConfig");
const routes = require("./routes");
const { apiLimiter } = require("./middlewares/rateLimit.middleware");
const notFound = require("./middlewares/notFound.middleware");
const errorHandler = require("./middlewares/error.middleware");

const app = express();

// Security and CORS middleware
app.use(helmet());
app.use(
  cors({
    origin: appConfig.frontendUrl,
    credentials: true,
  })
);

// Request logging
app.use(morgan(appConfig.environment === "development" ? "dev" : "combined"));

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Static uploads directory
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: `${appConfig.appName} is running.`,
    environment: appConfig.environment,
  });
});

// API routes with rate limiting
app.use(appConfig.apiPrefix, apiLimiter, routes);

// 404 and global error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
