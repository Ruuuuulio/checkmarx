const express = require("express");
const router = express.Router();
const CheckmarxService = require("../services/checkmarxService");

// GET /api/reports - Get detailed reports with optional filters
// Query parameters: projectName (optional), branchName (optional)
router.get("/", async (req, res) => {
  try {
    const { projectName, branchName } = req.query;
    const service = new CheckmarxService(req.apiKey);
    const reports = await service.getReport(projectName, branchName);

    // Check if reports is an array or object with reports property
    if (Array.isArray(reports)) {
      res.json(reports);
    } else if (reports && reports.reports) {
      res.json(reports);
    } else {
      // Return the response as-is (could be message object)
      res.json(reports || []);
    }
  } catch (error) {
    console.error("[API Routes] /reports error:", error.message);
    res.status(500).json({
      error: error.message,
      message: "Failed to fetch reports",
    });
  }
});

module.exports = router;
