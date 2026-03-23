const express = require("express");
const router = express.Router();
const CheckmarxService = require("../services/checkmarxService");

// GET /api/user - Get authenticated user information
router.get("/", async (req, res) => {
  try {
    if (!req.apiKey) {
      return res.status(401).json({ error: "No API key provided" });
    }

    const service = new CheckmarxService(req.apiKey);
    const userInfo = await service.getUserInfo();
    res.json(userInfo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/profile - Get user projects via Checkmarx API
router.get("/profile", async (req, res) => {
  try {
    if (!req.apiKey) {
      return res.status(401).json({ error: "No API key provided" });
    }

    const service = new CheckmarxService(req.apiKey);
    const projectsData = await service.getProjects();

    // Handle response structure
    const projectsList = projectsData.projects || projectsData;
    const totalCount =
      projectsData.totalCount ||
      (Array.isArray(projectsList) ? projectsList.length : 0);

    res.json({
      message: "User projects retrieved successfully",
      projectCount: totalCount,
      projects: Array.isArray(projectsList) ? projectsList.slice(0, 5) : [], // Return first 5 projects
    });
  } catch (error) {
    console.error(error);
    res.status(error.response?.status || 500).json({
      error: error.message,
      statusCode: error.response?.status,
    });
  }
});

module.exports = router;
