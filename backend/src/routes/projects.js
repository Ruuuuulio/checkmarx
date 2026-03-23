const express = require("express");
const router = express.Router();
const CheckmarxService = require("../services/checkmarxService");

// GET /api/projects - List all projects with alert count
router.get("/", async (req, res) => {
  try {
    const service = new CheckmarxService(req.apiKey);
    const projects = await service.getProjects();
    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
