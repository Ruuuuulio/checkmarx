# CxOne Essentials API Integration Guide

## Overview

This document describes the integration capabilities with Checkmarx CxOne Essentials and how to utilize its features in the backend API service.

## CxOne Essentials License - Available Features

### ✅ Included Features

1. **SAST (Static Application Security Testing)**
   - Source code scanning
   - Multi-language support (75+ languages)
   - Vulnerability detection
   - API: `GET /projects` - List accessible projects
   - API: `GET /results` - Retrieve scan results

2. **SCA (Software Composition Analysis)**
   - Open-source dependency analysis
   - Vulnerability identification
   - License compliance checking
   - Available in CxOne Essentials

3. **Basic Reporting & Filtering**
   - Project-based filtering
   - Branch-based filtering
   - Severity classification (Low, Medium, High, Critical)
   - Status tracking (Open, Resolved, Ignored)

### ⚠️ Limitations in CxOne Essentials

- Limited ASPM (Application Security Posture Management) capabilities
- Basic reporting only (advanced ASPM features require higher editions)
- May have API rate limiting
- Limited historical data retention depending on license terms

## Available API Endpoints

### 1. Get Projects

```
GET /projects
Headers: Authorization: Bearer {API_KEY}

Response:
{
  "projects": [
    {
      "id": "prj-1",
      "name": "Project Name",
      "statistics": {
        "lastScanViolations": 15,
        "lastScanDate": "2026-03-20T10:30:00Z"
      },
      "criticality": "high"
    }
  ]
}
```

### 2. Get Results (Reports)

```
GET /results?project-name={name}&branch={branch}
Headers: Authorization: Bearer {API_KEY}

Query Parameters:
- project-name: Filter by project name (optional)
- branch: Filter by branch name (optional)
- severity: Filter by severity level (optional)

Response:
{
  "results": [
    {
      "id": "res-1",
      "project": { "name": "Project Alpha" },
      "branch": { "name": "main" },
      "severity": "High",
      "vulnerabilityType": "SQL Injection",
      "count": 5,
      "state": "Open",
      "scan": { "id": "scan-101" },
      "cxoneScore": "8.9"
    }
  ]
}
```

### 3. Get Single Scan

```
GET /scans/{scanId}
Headers: Authorization: Bearer {API_KEY}

Response includes detailed scan metadata and results
```

## Backend Implementation

### Current Implementation

The `CheckmarxService` class in `backend/src/services/checkmarxService.js` provides:

1. **getProjects()** - Retrieves list of accessible projects
2. **getReport(projectName, branchName)** - Retrieves filtered report results

### Mock Data Structure

The current implementation includes mock data that follows CxOne Essentials data structure:

```javascript
{
  id: "prj-1",
  name: "Project Alpha",
  alertCount: 15,
  lastScanDate: "2026-03-20T10:30:00Z",
  criticality: "high",
  teamId: "team-1"
}
```

## Integration Steps

### Step 1: Configure Environment Variables

```env
CHECKMARX_API_URL=https://your-instance.checkmarx.com/api
CHECKMARX_API_KEY=your-api-key-here
NODE_ENV=production
```

### Step 2: Update CheckmarxService

Uncomment the production code in `backend/src/services/checkmarxService.js`:

```javascript
async getProjects() {
  try {
    const response = await this.client.get('/projects');
    return response.data.map(project => ({
      id: project.id,
      name: project.name,
      alertCount: project.statistics?.lastScanViolations || 0,
      lastScanDate: project.statistics?.lastScanDate,
      criticality: project.criticality
    }));
  } catch (error) {
    throw new Error(`Failed to fetch projects: ${error.message}`);
  }
}
```

### Step 3: Error Handling

Implement proper error handling for:

- Authentication errors (401)
- Authorization errors (403)
- Rate limiting (429)
- Server errors (500+)

```javascript
catch (error) {
  if (error.response?.status === 401) {
    throw new Error('Invalid API Key');
  }
  if (error.response?.status === 403) {
    throw new Error('Access forbidden to this resource');
  }
  if (error.response?.status === 429) {
    throw new Error('Rate limit exceeded. Please retry later');
  }
  throw new Error(`Failed to fetch: ${error.message}`);
}
```

### Step 4: Request Handling

Implement proper request headers:

```javascript
this.client = axios.create({
  baseURL: this.baseURL,
  timeout: 10000,
  headers: {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "User-Agent": "Checkmarx-Report-Viewer/1.0",
  },
});
```

## Data Mapping

### Report Severity Levels

CxOne Essentials provides these severity levels:

| CxOne Severity | Internal Representation |
| -------------- | ----------------------- |
| Critical       | "Critical"              |
| High           | "High"                  |
| Medium         | "Medium"                |
| Low            | "Low"                   |

### Report Status

| CxOne Status             | Internal Representation |
| ------------------------ | ----------------------- |
| Open                     | "Open"                  |
| Confirmed                | "Open"                  |
| Not Exploitable          | "Resolved"              |
| Proposed Not Exploitable | "Open"                  |
| Ignored                  | "Ignored"               |

## Frontend Integration

The frontend expects the following data structure from the backend:

```typescript
interface Report {
  id: string;
  projectName: string;
  branchName: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  type: string;
  count: number;
  status: "Open" | "Resolved" | "Ignored";
  scanId?: string;
  cxOneScore?: string;
  firstDetectionDate?: string;
  lastDetectionDate?: string;
}
```

## Rate Limiting Considerations

CxOne Essentials may have rate limits:

- Typical limit: 100 requests per minute (check your license)
- Implement request queuing/throttling
- Cache results when appropriate
- Add retry logic with exponential backoff

## Security Considerations

1. **API Key Protection**
   - Never expose API key in frontend
   - Store securely in environment variables
   - Use HTTPS for all API communications

2. **User Authentication**
   - Validate user API key on login
   - Implement session management
   - Log authentication attempts

3. **Data Protection**
   - Don't log sensitive vulnerability data
   - Implement proper CORS configuration
   - Validate input parameters

## Troubleshooting

### Common Issues

**Issue: 401 Unauthorized**

- Verify API key is correct
- Check API key expiration
- Ensure correct instance URL

**Issue: 403 Forbidden**

- Verify API key has necessary permissions
- Check team/project access rights
- Review license limitations

**Issue: No Results Returned**

- Verify project name spelling
- Check branch name exists
- Ensure scans have been completed

## Example cURL Requests

### Get Projects

```bash
curl -H "Authorization: Bearer YOUR_API_KEY" \
  https://your-instance.checkmarx.com/api/projects
```

### Get Results with Filters

```bash
curl -H "Authorization: Bearer YOUR_API_KEY" \
  "https://your-instance.checkmarx.com/api/results?project-name=MyProject&branch=main"
```

## References

- [Checkmarx CxOne API Documentation](https://docs.checkmarx.com/)
- [CxOne Essentials License Details](https://checkmarx.com/)
- [API Authentication Guide](https://docs.checkmarx.com/en/cxone/authentication)

## Support

For API integration support:

- Check the Checkmarx documentation
- Contact Checkmarx support team
- Review API response error messages

---

**Last Updated:** March 23, 2026
**Compatible with:** CxOne Essentials License
