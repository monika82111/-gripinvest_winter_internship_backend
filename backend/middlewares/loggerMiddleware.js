const pool = require("../models/db");
const fs = require("fs");
const path = require("path");

// Ensure logs directory exists
const logsDir = path.join(__dirname, "../logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Create log file path
const logFile = path.join(
  logsDir,
  `app-${new Date().toISOString().split("T")[0]}.log`
);

// Logging utility
const logToFile = (level, message, data = {}) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    message,
    ...data,
  };

  const logLine = JSON.stringify(logEntry) + "\n";

  // Write to file asynchronously
  fs.appendFile(logFile, logLine, (err) => {
    if (err) {
      console.error("Failed to write to log file:", err);
    }
  });

  // Also log to console in development
  if (process.env.NODE_ENV !== "production") {
    console.log(`[${timestamp}] ${level.toUpperCase()}: ${message}`, data);
  }
};

module.exports = async (req, res, next) => {
  const startTime = Date.now();

  // Log request start
  logToFile("info", "Request started", {
    method: req.method,
    url: req.originalUrl,
    userAgent: req.get("User-Agent"),
    ip: req.ip || req.connection.remoteAddress,
    userId: req.user?.id || null,
  });

  res.on("finish", async () => {
    const duration = Date.now() - startTime;

    // Log request completion
    logToFile("info", "Request completed", {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userId: req.user?.id || null,
      error: res.locals.error || null,
    });

    // Log to database for monetary transactions
    try {
      await pool.query(
        `INSERT INTO transaction_logs (user_id, email, endpoint, http_method, status_code, error_message, amount, transaction_type, message, success) VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [
          req.user?.id || null,
          req.user?.email || null,
          req.originalUrl,
          req.method,
          res.statusCode,
          res.locals.error || null,
          req.body?.amount || null,
          req.body?.transaction_type ||
            (req.originalUrl.includes("/investments")
              ? "investment"
              : "api_call"),
          `${req.method} ${req.originalUrl} - ${res.statusCode}`,
          res.statusCode < 400 ? 1 : 0,
        ]
      );
    } catch (e) {
      logToFile("error", "Failed to log to database", {
        error: e.message,
        method: req.method,
        url: req.originalUrl,
      });
    }
  });

  // Log errors
  res.on("error", (error) => {
    logToFile("error", "Response error", {
      method: req.method,
      url: req.originalUrl,
      error: error.message,
      stack: error.stack,
    });
  });

  next();
};

// Export logging utility for use in other parts of the application
module.exports.logToFile = logToFile;
