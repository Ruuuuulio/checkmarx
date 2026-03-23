// ============================================================================
// PRODUCTION IMPLEMENTATION EXAMPLE
// This file shows how to implement real CxOne Essentials API integration
// ============================================================================

const axios = require("axios");

/**
 * Production-ready Checkmarx CxOne Essentials Service
 * Replace the mock data in checkmarxService.js with this implementation
 *
 * Environment variables required:
 * - CHECKMARX_API_URL: Base API URL (e.g., https://your-instance.checkmarx.com/api)
 * - TENANT: Tenant name (e.g., coexya)
 * - CHECKMARX_API_KEY: JWT API Key or Bearer token
 */
class CheckmarxServiceProduction {
  constructor(apiKey) {
    // Use environment API key if not provided as parameter
    this.apiKey = apiKey || process.env.CHECKMARX_API_KEY;
    this.tenant = process.env.TENANT || "default";

    // Construct base URL with tenant path
    const baseApiUrl =
      process.env.CHECKMARX_API_URL ||
      "https://your-instance.checkmarx.com/api";
    this.baseURL = `${baseApiUrl}/tenants/${this.tenant}`;

    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": "Checkmarx-Report-Viewer/2.0",
      },
    });

    // Add request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(
          `[CxOne API] ${config.method.toUpperCase()} ${config.baseURL}${config.url}`,
        );
        return config;
      },
      (error) => Promise.reject(error),
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => {
        console.log(
          `[CxOne API] Response: ${response.status} ${response.statusText}`,
        );
        return response;
      },
      (error) => this._handleError(error),
    );
  }

  /**
   * CxOne Essentials API: GET /projects
   * Retrieve all projects accessible with the API key
   */
  async getProjects() {
    try {
      const response = await this.client.get("/projects");

      // Transform API response to internal format
      return response.data.projects.map((project) => ({
        id: project.id,
        name: project.name,
        alertCount: project.statistics?.lastScanViolations || 0,
        lastScanDate: project.statistics?.lastScanDate,
        criticality: this._mapCriticality(project.criticality),
        teamId: project.teamId,
        scansCount: project.statistics?.scansCount || 0,
      }));
    } catch (error) {
      console.error("[CxOne API] Failed to fetch projects:", error.message);
      throw error;
    }
  }

  /**
   * CxOne Essentials API: GET /results
   * Retrieve detailed vulnerability results with optional filters
   *
   * @param {string} projectName - Filter by project name (optional)
   * @param {string} branchName - Filter by branch name (optional)
   * @param {object} options - Additional filter options
   */
  async getReport(projectName, branchName, options = {}) {
    try {
      const params = {};

      // Build query parameters based on CxOne Essentials API
      if (projectName) {
        params["project-name"] = projectName;
      }
      if (branchName) {
        params.branch = branchName;
      }

      // Optional filters from CxOne Essentials
      if (options.severity) {
        params.severity = options.severity;
      }
      if (options.status) {
        params.status = options.status;
      }
      if (options.limit) {
        params.limit = options.limit;
      }
      if (options.offset) {
        params.offset = options.offset;
      }

      const response = await this.client.get("/results", { params });

      // Transform API response to internal format
      return response.data.results.map((result) => ({
        id: result.id,
        projectName: result.project?.name,
        branchName: result.branch?.name,
        severity: this._mapSeverity(result.severity),
        type: result.vulnerabilityType,
        count: result.count || 1,
        status: this._mapStatus(result.state),
        scanId: result.scan?.id,
        cxOneScore: result.cxoneScore?.toString(),
        firstDetectionDate: result.firstDetectionDate,
        lastDetectionDate: result.lastDetectionDate,
        description: result.description,
        cweId: result.cwe?.id,
        cvssScore: result.cvssScore?.toString(),
      }));
    } catch (error) {
      console.error("[CxOne API] Failed to fetch report:", error.message);
      throw error;
    }
  }

  /**
   * CxOne Essentials API: GET /scans/{scanId}
   * Retrieve details about a specific scan
   */
  async getScanDetails(scanId) {
    try {
      const response = await this.client.get(`/scans/${scanId}`);
      return response.data;
    } catch (error) {
      console.error(
        `[CxOne API] Failed to fetch scan ${scanId}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * CxOne Essentials API: GET /projects/{projectId}/statistics
   * Retrieve statistics for a specific project
   */
  async getProjectStatistics(projectId) {
    try {
      const response = await this.client.get(
        `/projects/${projectId}/statistics`,
      );
      return response.data;
    } catch (error) {
      console.error(
        `[CxOne API] Failed to fetch statistics for project ${projectId}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * Validate API key by making a simple health check request
   */
  async validateApiKey() {
    try {
      await this.client.get("/projects?limit=1");
      return { valid: true, message: "API Key is valid" };
    } catch (error) {
      if (error.response?.status === 401) {
        return { valid: false, message: "Invalid API Key" };
      }
      return {
        valid: false,
        message: "Unable to validate API Key: " + error.message,
      };
    }
  }

  /**
   * Map CxOne Severity to internal format
   */
  _mapSeverity(cxoneSeverity) {
    const severityMap = {
      CRITICAL: "Critical",
      HIGH: "High",
      MEDIUM: "Medium",
      LOW: "Low",
      INFO: "Low",
    };
    return severityMap[cxoneSeverity?.toUpperCase()] || "Medium";
  }

  /**
   * Map CxOne Status to internal format
   */
  _mapStatus(cxoneStatus) {
    const statusMap = {
      OPEN: "Open",
      CONFIRMED: "Open",
      NOT_EXPLOITABLE: "Resolved",
      PROPOSED_NOT_EXPLOITABLE: "Open",
      IGNORED: "Ignored",
      FIXED: "Resolved",
    };
    return statusMap[cxoneStatus?.toUpperCase()] || "Open";
  }

  /**
   * Map CxOne Criticality to internal format
   */
  _mapCriticality(cxoneCriticality) {
    const criticalityMap = {
      CRITICAL: "critical",
      HIGH: "high",
      MEDIUM: "medium",
      LOW: "low",
    };
    return criticalityMap[cxoneCriticality?.toUpperCase()] || "medium";
  }

  /**
   * Handle API errors with appropriate logging and messages
   */
  _handleError(error) {
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message;

    const errorInfo = {
      status,
      message,
      timestamp: new Date().toISOString(),
    };

    switch (status) {
      case 401:
        console.error("[CxOne API] Authentication failed - Invalid API Key");
        break;
      case 403:
        console.error("[CxOne API] Authorization failed - Access forbidden");
        break;
      case 404:
        console.error("[CxOne API] Resource not found");
        break;
      case 429:
        console.warn("[CxOne API] Rate limit exceeded - Retry later");
        break;
      case 500:
        console.error("[CxOne API] Server error");
        break;
      default:
        console.error("[CxOne API] Request failed:", errorInfo);
    }

    const error_obj = new Error(message);
    error_obj.status = status;
    error_obj.details = errorInfo;
    return Promise.reject(error_obj);
  }
}

module.exports = CheckmarxServiceProduction;

/**
 * USAGE EXAMPLE:
 *
 * const CheckmarxService = require('./checkmarxService');
 * const service = new CheckmarxService('your-api-key');
 *
 * // Get projects
 * const projects = await service.getProjects();
 *
 * // Get filtered reports
 * const reports = await service.getReport('Project Alpha', 'main');
 *
 * // Get specific scan details
 * const scanDetails = await service.getScanDetails('scan-101');
 *
 * // Validate API key
 * const validation = await service.validateApiKey();
 */
