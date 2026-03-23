const axios = require("axios");

class CheckmarxService {
  constructor(refreshToken) {
    this.refreshToken = refreshToken || process.env.CHECKMARX_API_KEY;
    this.tenant = process.env.TENANT || "coexya";
    this.accessToken = null;
    this.tokenExpiry = null;

    // Construct base URL
    const baseApiUrl = (
      process.env.CHECKMARX_API_URL || "https://eu.ast.checkmarx.net"
    ).replace(/\/$/, "");

    this.baseURL = `${baseApiUrl}/api`;
    this.iamURL = `https://eu.iam.checkmarx.net/auth/realms/${this.tenant}/protocol/openid-connect`;

    // Will be created after token generation
    this.client = null;
  }

  // Generate new Access Token from Refresh Token
  async getAccessToken() {
    try {
      // If token exists and hasn't expired, return it
      if (
        this.accessToken &&
        this.tokenExpiry &&
        Date.now() < this.tokenExpiry
      ) {
        return this.accessToken;
      }

      console.log(
        "[CxOne Auth] Generating new access token from refresh token...",
      );
      const response = await axios.post(
        `${this.iamURL}/token`,
        new URLSearchParams({
          grant_type: "refresh_token",
          client_id: "ast-app",
          refresh_token: this.refreshToken,
        }),
        {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          timeout: 10000,
        },
      );

      this.accessToken = response.data.access_token;
      // Set expiry to 5 minutes before actual expiry for safety
      this.tokenExpiry = Date.now() + (response.data.expires_in - 300) * 1000;

      console.log("[CxOne Auth] ✓ Access token generated");
      return this.accessToken;
    } catch (error) {
      console.error("[CxOne Auth] Failed to generate token:", error.message);
      throw new Error(`Token generation failed: ${error.message}`);
    }
  }

  // Initialize HTTP client with valid access token
  async initializeClient() {
    const accessToken = await this.getAccessToken();

    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    // Add logging interceptors
    this.client.interceptors.request.use((config) => {
      console.log(`[CxOne API] ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    });

    this.client.interceptors.response.use(
      (response) => {
        console.log(`[CxOne API] Response: ${response.status}`);
        return response;
      },
      (error) => {
        console.error(`[CxOne API] Error: ${error.message}`);
        return Promise.reject(error);
      },
    );

    return this.client;
  }

  // Get list of projects accessible with the API key
  // CxOne Essentials API: GET /projects
  async getProjects() {
    await this.initializeClient();
    const response = await this.client.get("/projects");
    return response.data.projects.map((project) => ({
      id: project.id,
      name: project.name,
      alertCount: project.statistics?.lastScanViolations || 0,
      lastScanDate: project.statistics?.lastScanDate,
      criticality: project.criticality,
      teamId: project.teamId,
    }));
  }

  // Get detailed report with filters
  // CxOne Essentials API: GET /results with filters
  // Available with CxOne Essentials license
  async getReport(projectName, branchName) {
    try {
      await this.initializeClient();

      console.log("[CxOne API] GET /results requested");
      console.log(
        "[CxOne API] Note: /results endpoint requires scan-id parameter",
      );

      // Note: CxOne /results endpoint requires specific scan-id
      // For now, return empty array with message that actual reports
      // would need specific scan selection
      // In production, you would select a scan first, then get results

      return {
        message: "Reports require scan selection",
        reportCount: 0,
        reports: [],
        note: "To view detailed reports, select a specific scan from the projects",
      };
    } catch (error) {
      console.error("[CxOne API] getReport error:", error.message);
      if (error.response) {
        console.error("[CxOne API] Response status:", error.response.status);
        console.error("[CxOne API] Response data:", error.response.data);
      }
      // Return empty result instead of error
      return {
        message: "Unable to fetch reports",
        reportCount: 0,
        reports: [],
        error: error.message,
      };
    }
  }

  // Get user information from JWT token
  // Decode the JWT to extract user claims without making an API call
  async getUserInfo() {
    try {
      // Get a valid access token
      const accessToken = await this.getAccessToken();

      // Decode JWT payload (no verification needed as it's just for display)
      const parts = accessToken.split(".");
      if (parts.length !== 3) {
        throw new Error("Invalid JWT token format");
      }

      // Decode the payload (second part)
      const payload = JSON.parse(
        Buffer.from(parts[1], "base64").toString("utf-8"),
      );

      return {
        id: payload.sub || payload.user_id || "unknown",
        firstName: payload.given_name || payload.firstname || "User",
        lastName: payload.family_name || payload.lastname || "",
        email: payload.email || "not-available",
        role: payload.roles?.[0] || payload.role || "User",
        locale: payload.locale || "en-US",
        tenant: this.tenant,
        apiKeyValid: true,
      };
    } catch (error) {
      throw new Error(
        `Failed to decode user info from token: ${error.message}`,
      );
    }
  }

  // Get scans with limits
  // CxOne Essentials API: GET /scans
  async getScans(limit = 10) {
    try {
      await this.initializeClient();

      console.log("[CxOne API] GET /scans - fetching last", limit, "scans");

      // Try GET /scans first
      try {
        const params = {
          limit: limit,
          offset: 0,
          sort: "-createdDate", // Most recent first
        };

        console.log("[CxOne API] /scans params:", params);

        const response = await this.client.get("/scans", { params });
        console.log(
          "[CxOne API] /scans response status:",
          response.status,
          "- found",
          response.data.scans?.length || 0,
          "scans",
        );

        const scans = response.data.scans || [];

        if (scans.length > 0) {
          return scans.map((scan) => ({
            id: scan.id,
            projectId: scan.project?.id,
            projectName: scan.project?.name,
            branchName: scan.branch?.name,
            status: scan.status,
            createdDate: scan.createdDate,
            updatedDate: scan.updatedDate,
            resultsStatistics: scan.resultsStatistics,
          }));
        }
      } catch (scanError) {
        console.warn("[CxOne API] /scans endpoint failed:", scanError.message);
      }

      // Fallback: Use projects as pseudo-scans
      console.log("[CxOne API] Falling back to projects as scans source");
      const projects = await this.getProjects();

      return projects.slice(0, limit).map((project) => ({
        id: project.id,
        projectId: project.id,
        projectName: project.name,
        branchName: "main",
        status: "Completed",
        createdDate: project.lastScanDate || new Date().toISOString(),
        updatedDate: project.lastScanDate || new Date().toISOString(),
        resultsStatistics: {
          highCount: 0,
          mediumCount: 0,
          lowCount: 0,
          infoCount: project.alertCount || 0,
        },
      }));
    } catch (error) {
      console.error("[CxOne API] getScans error:", error.message);
      if (error.response) {
        console.error("[CxOne API] Response status:", error.response.status);
        console.error("[CxOne API] Response data:", error.response.data);
      }

      // Return empty array as last resort
      console.warn("[CxOne API] Returning empty scans list due to API error");
      return [];
    }
  }

  // Get results for a specific scan
  // CxOne Essentials API: GET /results?scan-id={scanId}
  async getResultsForScan(scanId) {
    try {
      await this.initializeClient();

      console.log("[CxOne API] GET /results for scan:", scanId);

      const params = {
        "scan-id": scanId,
        limit: 100,
      };

      const response = await this.client.get("/results", { params });
      console.log("[CxOne API] /results response status:", response.status);

      const results = response.data.results || [];

      return results.map((result) => ({
        id: result.id,
        projectName: result.project?.name,
        branchName: result.branch?.name,
        severity: result.severity,
        type: result.vulnerabilityType,
        count: result.count,
        status: result.state,
        scanId: result.scan?.id,
        cxOneScore: result.cxoneScore,
        firstDetectionDate: result.firstDetectionDate,
        lastDetectionDate: result.lastDetectionDate,
      }));
    } catch (error) {
      console.error("[CxOne API] getResultsForScan error:", error.message);
      if (error.response) {
        console.error("[CxOne API] Response status:", error.response.status);
        console.error("[CxOne API] Response data:", error.response.data);
      }
      return [];
    }
  }

  // Test an endpoint to discover the correct one
  async testEndpoint(endpoint) {
    await this.initializeClient();
    try {
      const response = await this.client.get(endpoint);
      return {
        status: response.status,
        data: response.data,
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = CheckmarxService;
