const pool = require("../models/db");

exports.healthCheck = async (req, res) => {
  const startTime = Date.now();
  const healthStatus = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version || "1.0.0",
    environment: process.env.NODE_ENV || "development",
    services: {},
  };

  try {
    // Check database connection
    const dbStartTime = Date.now();
    const [rows] = await pool.query("SELECT 1 as health_check");
    const dbResponseTime = Date.now() - dbStartTime;

    healthStatus.services.database = {
      status: "healthy",
      responseTime: `${dbResponseTime}ms`,
      connection: "active",
    };

    // Check if we can query basic tables
    const [userCount] = await pool.query("SELECT COUNT(*) as count FROM users");
    const [productCount] = await pool.query(
      "SELECT COUNT(*) as count FROM investment_products"
    );
    const [investmentCount] = await pool.query(
      "SELECT COUNT(*) as count FROM investments"
    );

    healthStatus.services.database.tables = {
      users: userCount[0].count,
      investment_products: productCount[0].count,
      investments: investmentCount[0].count,
    };
  } catch (dbError) {
    healthStatus.status = "unhealthy";
    healthStatus.services.database = {
      status: "unhealthy",
      error: dbError.message,
      connection: "failed",
    };
  }

  // Check memory usage
  const memUsage = process.memoryUsage();
  healthStatus.services.memory = {
    status: "healthy",
    usage: {
      rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`,
      heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
      heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
      external: `${Math.round(memUsage.external / 1024 / 1024)}MB`,
    },
  };

  // Check CPU usage (basic)
  const cpuUsage = process.cpuUsage();
  healthStatus.services.cpu = {
    status: "healthy",
    usage: {
      user: `${cpuUsage.user / 1000}ms`,
      system: `${cpuUsage.system / 1000}ms`,
    },
  };

  const totalResponseTime = Date.now() - startTime;
  healthStatus.responseTime = `${totalResponseTime}ms`;

  // Determine overall status
  const isHealthy =
    healthStatus.status === "healthy" &&
    healthStatus.services.database.status === "healthy";

  const statusCode = isHealthy ? 200 : 503;

  res.status(statusCode).json(healthStatus);
};

exports.readinessCheck = async (req, res) => {
  try {
    // Check if all critical services are ready
    await pool.query("SELECT 1");

    res.status(200).json({
      status: "ready",
      timestamp: new Date().toISOString(),
      services: {
        database: "ready",
        api: "ready",
      },
    });
  } catch (error) {
    res.status(503).json({
      status: "not ready",
      timestamp: new Date().toISOString(),
      error: error.message,
    });
  }
};

exports.livenessCheck = (req, res) => {
  res.status(200).json({
    status: "alive",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
};
