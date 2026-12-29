const errorHandler = (err, req, res, next) => {
  console.error("Application Error:", {
    message: err.message,
    path: req.originalUrl,
    method: req.method,
    stack:
      process.env.NODE_ENV === "development"
        ? err.stack
        : undefined,
  });

  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error.";

  if (err.name === "SequelizeValidationError") {
    statusCode = 400;
    message = "Database validation failed.";
  }

  if (err.name === "SequelizeUniqueConstraintError") {
    statusCode = 409;
    message = "A record with the same unique value already exists.";
  }

  if (err.name === "SequelizeForeignKeyConstraintError") {
    statusCode = 400;
    message = "The referenced record does not exist or cannot be used.";
  }

  if (err.name === "SequelizeDatabaseError") {
    statusCode = 500;
    message =
      process.env.NODE_ENV === "development"
        ? err.message
        : "A database error occurred.";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};

module.exports = errorHandler;