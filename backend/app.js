const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const investmentRoutes = require("./routes/investmentRoutes");
const logRoutes = require("./routes/logRoutes");
const adminRoutes = require("./routes/adminRoutes");
const healthRoutes = require("./routes/healthRoutes");
const loggerMiddleware = require("./middlewares/loggerMiddleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(loggerMiddleware);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/investments", investmentRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", healthRoutes);

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "GRIP Invest API",
    version: "1.0.0",
    status: "running",
    endpoints: {
      health: "/api/health",
      auth: "/api/auth",
      products: "/api/products",
      investments: "/api/investments",
      logs: "/api/logs",
      admin: "/api/admin",
    },
  });
});

// Basic error handler to capture errors for logger (should be after routes)
app.use((err, req, res, next) => {
  res.locals.error = err.message || String(err);
  return res.status(500).json({ error: res.locals.error });
});

module.exports = app;
