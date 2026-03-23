const express = require("express");
const router = express.Router();
const CheckmarxService = require("../services/checkmarxService");

// Test various user info endpoints to find the correct one
router.get("/discover", async (req, res) => {
  const service = new CheckmarxService(req.apiKey);
  const results = {};

  // List of endpoints to try
  const endpointsToTry = [
    "/profile",
    "/me",
    "/users/me",
    "/iam/profile",
    "/iam/users/me",
    "/auth/profile",
    "/users",
    "/account",
    "/teams",
    "/identity/user",
  ];

  // Try each endpoint
  for (const endpoint of endpointsToTry) {
    try {
      const response = await service.testEndpoint(endpoint);
      results[endpoint] = {
        status: "success",
        statusCode: response.status,
        data: response.data,
      };
    } catch (error) {
      results[endpoint] = {
        status: "error",
        statusCode: error.response?.status || "unknown",
        message: error.message,
      };
    }
  }

  res.json({
    message: "Endpoint discovery results",
    results: results,
  });
});

module.exports = router;
