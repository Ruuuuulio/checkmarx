require("dotenv").config();
const axios = require("axios");

const apiKey = process.env.CHECKMARX_API_KEY;

// Decode token
if (apiKey) {
  const parts = apiKey.split(".");
  if (parts.length === 3) {
    const payload = JSON.parse(
      Buffer.from(parts[1], "base64").toString("utf-8"),
    );
    const now = Math.floor(Date.now() / 1000);
    console.log("Token Info:");
    console.log("  Expiration:", new Date(payload.exp * 1000).toISOString());
    console.log("  Expired:", now > payload.exp ? "✗ YES" : "✓ NO");
    console.log("  Scopes:", payload.scope);
    console.log();
  }
}

// Test endpoints
const endpoints = [
  "/me",
  "/users/me",
  "/profile",
  "/iam/users/me",
  "/users",
  "/teams",
  "/account",
  "/identity/user",
];

async function testEndpoints() {
  const baseURL = "https://eu.ast.checkmarx.net/api";

  for (const endpoint of endpoints) {
    try {
      const response = await axios.get(baseURL + endpoint, {
        headers: { Authorization: `Bearer ${apiKey}` },
        timeout: 5000,
      });
      console.log(`✓ ${endpoint}: SUCCESS (200)`);
      const data = JSON.stringify(response.data).substring(0, 150);
      console.log(`  Response: ${data}...\n`);
    } catch (error) {
      console.log(
        `✗ ${endpoint}: FAILED (${error.response?.status || error.code})`,
      );
    }
  }
}

testEndpoints().catch(console.error);
