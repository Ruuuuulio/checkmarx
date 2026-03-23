require("dotenv").config();
const express = require("express");
const cors = require("cors");
const projectRoutes = require("./routes/projects");
const reportRoutes = require("./routes/reports");
const scansRoutes = require("./routes/scans");
const userRoutes = require("./routes/user");
const userTestRoutes = require("./routes/usertest");
const authMiddleware = require("./middleware/auth");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Key validation middleware
app.use(authMiddleware);

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    environment: {
      tenant: process.env.TENANT || "not-configured",
      apiUrl: process.env.CHECKMARX_API_URL || "not-configured",
      hasApiKey: !!process.env.CHECKMARX_API_KEY,
      nodeEnv: process.env.NODE_ENV || "development",
    },
  });
});

// Development only: return test API key for easier testing
app.get("/api/config/dev-key", (req, res) => {
  if (process.env.NODE_ENV === "development") {
    res.json({
      apiKey: process.env.CHECKMARX_API_KEY || "",
      tenant: process.env.TENANT || "",
      message: "⚠️ Development mode only - DO NOT use in production",
    });
  } else {
    res.status(403).json({ error: "Not available in production" });
  }
});

// Routes
app.use("/api/projects", projectRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/scans", scansRoutes);
app.use("/api/user", userRoutes);
app.use("/api/user-test", userTestRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Internal Server Error",
    message: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`Checkmarx Backend running on port ${PORT}`);
  console.log(`========================================`);
  console.log(`Environment Configuration:`);
  console.log(`  Tenant: ${process.env.TENANT || "not-configured"}`);
  console.log(
    `  API URL: ${process.env.CHECKMARX_API_URL || "not-configured"}`,
  );
  console.log(
    `  API Key: ${process.env.CHECKMARX_API_KEY ? "✓ Configured" : "✗ Not configured"}`,
  );
  console.log(`  Node Env: ${process.env.NODE_ENV || "development"}`);
  console.log(`========================================\n`);
});
