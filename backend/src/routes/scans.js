const express = require("express");
const router = express.Router();
const CheckmarxService = require("../services/checkmarxService");

// GET /api/scans - Get list of scans (last 10 by default)
// Query parameters: limit (optional, default=10)
router.get("/", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const service = new CheckmarxService(req.apiKey);

    console.log("[API Routes] GET /scans with limit:", limit);
    const scans = await service.getScans(limit);

    if (!Array.isArray(scans)) {
      console.error(
        "[API Routes] getScans did not return an array:",
        typeof scans,
      );
      return res.status(500).json({
        error: "Invalid response format from service",
        message: "Failed to fetch scans",
      });
    }

    res.json({
      scanCount: scans.length,
      limit: limit,
      scans: scans,
      message:
        scans.length === 0 ? "No scans found or API unavailable" : undefined,
    });
  } catch (error) {
    console.error("[API Routes] /scans error:", error.message);
    res.status(500).json({
      error: error.message,
      message: "Failed to fetch scans",
    });
  }
});

// GET /api/scans/:scanId/results - Get results for a specific scan
router.get("/:scanId/results", async (req, res) => {
  try {
    const { scanId } = req.params;

    if (!scanId) {
      return res.status(400).json({ error: "scanId is required" });
    }

    const service = new CheckmarxService(req.apiKey);
    const results = await service.getResultsForScan(scanId);

    res.json({
      scanId: scanId,
      resultCount: results.length,
      results: results,
    });
  } catch (error) {
    console.error("[API Routes] /scans/:scanId/results error:", error.message);
    res.status(500).json({
      error: error.message,
      message: "Failed to fetch results for scan",
    });
  }
});

module.exports = router;
