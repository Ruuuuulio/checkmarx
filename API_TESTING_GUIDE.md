#!/bin/bash

# ============================================================================

# CxOne Essentials API Testing Guide

# This script demonstrates how to test the API endpoints

# ============================================================================

# Color codes for output

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Configuration

BACKEND_URL="http://localhost:3000"
API_KEY="test-api-key"

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}CxOne Essentials API Testing Guide${NC}"
echo -e "${BLUE}=====================================${NC}\n"

# ============================================================================

# Test 1: Health Check

# ============================================================================

echo -e "${YELLOW}Test 1: Health Check${NC}"
echo -e "${GREEN}Command:${NC}"
echo "curl -s http://localhost:3000/health | jq ."
echo ""

echo "To run: "
echo "curl -s http://localhost:3000/health | jq ."
echo ""

# ============================================================================

# Test 2: Get All Projects

# ============================================================================

echo -e "${YELLOW}Test 2: Get All Projects${NC}"
echo -e "${GREEN}Description:${NC} Retrieve all projects accessible with the API key"
echo -e "${GREEN}Command:${NC}"
echo "curl -H \"x-api-key: test-api-key\" \\"
echo " http://localhost:3000/api/projects | jq ."
echo ""

echo "Expected Response:"
cat << 'EOF'
[
{
"id": "prj-1",
"name": "Project Alpha",
"alertCount": 15,
"lastScanDate": "2026-03-20T10:30:00Z",
"criticality": "high",
"teamId": "team-1"
},
...
]
EOF
echo ""

# ============================================================================

# Test 3: Get Reports - No Filters

# ============================================================================

echo -e "${YELLOW}Test 3: Get All Reports (No Filters)${NC}"
echo -e "${GREEN}Description:${NC} Retrieve all vulnerability reports"
echo -e "${GREEN}Command:${NC}"
echo "curl -H \"x-api-key: test-api-key\" \\"
echo " http://localhost:3000/api/reports | jq ."
echo ""

# ============================================================================

# Test 4: Get Reports - Filter by Project Name

# ============================================================================

echo -e "${YELLOW}Test 4: Filter by Project Name${NC}"
echo -e "${GREEN}Description:${NC} Get reports for a specific project"
echo -e "${GREEN}Command:${NC}"
echo "curl -H \"x-api-key: test-api-key\" \\"
echo " 'http://localhost:3000/api/reports?projectName=Alpha' | jq ."
echo ""

echo "Expected: Only reports from 'Project Alpha'"
echo ""

# ============================================================================

# Test 5: Get Reports - Filter by Branch

# ============================================================================

echo -e "${YELLOW}Test 5: Filter by Branch Name${NC}"
echo -e "${GREEN}Description:${NC} Get reports for a specific branch"
echo -e "${GREEN}Command:${NC}"
echo "curl -H \"x-api-key: test-api-key\" \\"
echo " 'http://localhost:3000/api/reports?branchName=main' | jq ."
echo ""

echo "Expected: Only reports from 'main' branch"
echo ""

# ============================================================================

# Test 6: Get Reports - Combined Filters

# ============================================================================

echo -e "${YELLOW}Test 6: Filter by Project AND Branch${NC}"
echo -e "${GREEN}Description:${NC} Combine multiple filters"
echo -e "${GREEN}Command:${NC}"
echo "curl -H \"x-api-key: test-api-key\" \\"
echo " 'http://localhost:3000/api/reports?projectName=Alpha&branchName=main' | jq ."
echo ""

echo "Expected: Reports matching both criteria"
echo ""

# ============================================================================

# Test 7: Without API Key (Error Case)

# ============================================================================

echo -e "${YELLOW}Test 7: Request Without API Key (Error Test)${NC}"
echo -e "${GREEN}Description:${NC} Test authentication failure"
echo -e "${GREEN}Command:${NC}"
echo "curl http://localhost:3000/api/projects"
echo ""

echo "Expected Response:"
echo '{ "error": "API Key is required" }'
echo ""

# ============================================================================

# Test 8: With Invalid API Key

# ============================================================================

echo -e "${YELLOW}Test 8: Request With Invalid API Key (Error Test)${NC}"
echo -e "${GREEN}Description:${NC} Verify error handling"
echo -e "${GREEN}Command:${NC}"
echo "curl -H \"x-api-key: invalid-key\" \\"
echo " http://localhost:3000/api/projects"
echo ""

echo "Note: With real Checkmarx API, this would return 401 Unauthorized"
echo ""

# ============================================================================

# Advanced Testing

# ============================================================================

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}Advanced Testing Scenarios${NC}"
echo -e "${BLUE}=====================================${NC}\n"

# ============================================================================

# Test with Postman

# ============================================================================

echo -e "${YELLOW}Using Postman for Testing${NC}"
echo ""
echo "1. Create GET request to:"
echo " http://localhost:3000/api/projects"
echo ""
echo "2. Add Header:"
echo " Key: x-api-key"
echo " Value: test-api-key"
echo ""
echo "3. Click Send"
echo ""

# ============================================================================

# Test with Python

# ============================================================================

echo -e "${YELLOW}Using Python for Testing${NC}"
echo ""
cat << 'EOF'
import requests
import json

BASE_URL = "http://localhost:3000/api"
API_KEY = "test-api-key"
headers = {"x-api-key": API_KEY}

# Get projects

response = requests.get(f"{BASE_URL}/projects", headers=headers)
projects = response.json()
print("Projects:", json.dumps(projects, indent=2))

# Get reports with filter

response = requests.get(
f"{BASE_URL}/reports",
params={"projectName": "Alpha"},
headers=headers
)
reports = response.json()
print("Reports:", json.dumps(reports, indent=2))
EOF
echo ""

# ============================================================================

# Test with Node.js

# ============================================================================

echo -e "${YELLOW}Using Node.js/axios for Testing${NC}"
echo ""
cat << 'EOF'
const axios = require('axios');

const api = axios.create({
baseURL: 'http://localhost:3000/api',
headers: { 'x-api-key': 'test-api-key' }
});

// Get projects
api.get('/projects')
.then(res => console.log('Projects:', res.data))
.catch(err => console.error('Error:', err.message));

// Get filtered reports
api.get('/reports', {
params: { projectName: 'Alpha', branchName: 'main' }
})
.then(res => console.log('Reports:', res.data))
.catch(err => console.error('Error:', err.message));
EOF
echo ""

# ============================================================================

# Response Examples

# ============================================================================

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}Response Examples${NC}"
echo -e "${BLUE}=====================================${NC}\n"

echo -e "${YELLOW}Projects Response:${NC}"
cat << 'EOF'
[
{
"id": "prj-1",
"name": "Project Alpha",
"alertCount": 15,
"lastScanDate": "2026-03-20T10:30:00Z",
"criticality": "high",
"teamId": "team-1"
},
{
"id": "prj-2",
"name": "Project Beta",
"alertCount": 8,
"lastScanDate": "2026-03-21T14:15:00Z",
"criticality": "medium",
"teamId": "team-1"
},
{
"id": "prj-3",
"name": "Project Gamma",
"alertCount": 42,
"lastScanDate": "2026-03-19T09:45:00Z",
"criticality": "critical",
"teamId": "team-2"
}
]
EOF
echo ""

echo -e "${YELLOW}Reports Response:${NC}"
cat << 'EOF'
[
{
"id": "res-1",
"projectName": "Project Alpha",
"branchName": "main",
"severity": "High",
"type": "SQL Injection",
"count": 5,
"status": "Open",
"scanId": "scan-101",
"cxOneScore": "8.9",
"firstDetectionDate": "2026-02-15T08:00:00Z",
"lastDetectionDate": "2026-03-20T10:30:00Z"
},
{
"id": "res-2",
"projectName": "Project Alpha",
"branchName": "main",
"severity": "Medium",
"type": "Cross-Site Scripting (XSS)",
"count": 10,
"status": "Open",
"scanId": "scan-101",
"cxOneScore": "6.5",
"firstDetectionDate": "2026-02-10T08:00:00Z",
"lastDetectionDate": "2026-03-20T10:30:00Z"
},
{
"id": "res-3",
"projectName": "Project Gamma",
"branchName": "main",
"severity": "Critical",
"type": "Remote Code Execution",
"count": 1,
"status": "Open",
"scanId": "scan-104",
"cxOneScore": "9.8",
"firstDetectionDate": "2026-03-19T09:45:00Z",
"lastDetectionDate": "2026-03-19T09:45:00Z"
}
]
EOF
echo ""

# ============================================================================

# HTTP Status Codes

# ============================================================================

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}Expected HTTP Status Codes${NC}"
echo -e "${BLUE}=====================================${NC}\n"

cat << 'EOF'
200 OK - Request successful, data returned
400 Bad Request - Invalid query parameters
401 Unauthorized - Missing or invalid API key
403 Forbidden - No access to resource
404 Not Found - Resource doesn't exist
429 Too Many Requests- Rate limit exceeded
500 Internal Error - Server error
EOF
echo ""

# ============================================================================

# Checking API Response Time

# ============================================================================

echo -e "${YELLOW}Measuring Response Time:${NC}"
echo ""
echo "Command:"
echo "curl -w \"\\n\\nTotal time: %{time_total}s\\n\" \\"
echo " -H \"x-api-key: test-api-key\" \\"
echo " http://localhost:3000/api/projects"
echo ""

# ============================================================================

# Batch Testing

# ============================================================================

echo -e "${YELLOW}Batch Testing Script:${NC}"
echo ""
cat << 'EOF'
#!/bin/bash

API_KEY="test-api-key"
BASE_URL="http://localhost:3000/api"

echo "Running batch API tests..."

# Test 1: Get projects

echo -e "\n[1] Testing GET /projects"
curl -s -H "x-api-key: $API_KEY" "$BASE_URL/projects" | jq '.[] | {name, alertCount}'

# Test 2: Get all reports

echo -e "\n[2] Testing GET /reports"
curl -s -H "x-api-key: $API_KEY" "$BASE_URL/reports" | jq '.[] | {projectName, severity, status}'

# Test 3: Filter by project

echo -e "\n[3] Testing GET /reports with projectName filter"
curl -s -H "x-api-key: $API_KEY" "$BASE_URL/reports?projectName=Alpha" | jq '.[] | {projectName, type}'

# Test 4: Filter by branch

echo -e "\n[4] Testing GET /reports with branchName filter"
curl -s -H "x-api-key: $API_KEY" "$BASE_URL/reports?branchName=main" | jq '.[] | {branchName, severity}'

echo -e "\n\nBatch testing complete!"
EOF
echo ""

# ============================================================================

# Real CxOne API Testing (Production)

# ============================================================================

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}Testing Against Real Checkmarx Instance${NC}"
echo -e "${BLUE}=====================================${NC}\n"

echo -e "${YELLOW}Before testing against real API:${NC}"
echo ""
echo "1. Get your Checkmarx API Key"
echo "2. Identify your Checkmarx instance URL"
echo "3. Update CHECKMARX_API_URL in .env"
echo "4. Uncomment production code in CheckmarxService"
echo ""

echo -e "${YELLOW}Test Real API:${NC}"
echo ""
echo "curl -H \"Authorization: Bearer YOUR_API_KEY\" \\"
echo " https://your-instance.checkmarx.com/api/projects"
echo ""

echo -e "${YELLOW}Expected Response (Real CxOne):${NC}"
echo ""
cat << 'EOF'
{
"totalCount": 3,
"projects": [
{
"id": "00000000-0000-0000-0000-000000000001",
"name": "Project Name",
"criticality": "CRITICAL",
"statistics": {
"scansCount": 15,
"lastScanDate": "2026-03-20T10:30:00Z",
"lastScanViolations": 45
}
}
]
}
EOF
echo ""

echo -e "${GREEN}=====================================${NC}"
echo -e "${GREEN}For more help, see:${NC}"
echo -e "${GREEN}  - CXONE_ESSENTIALS_INTEGRATION.md${NC}"
echo -e "${GREEN}  - backend/IMPLEMENTATION_EXAMPLE.js${NC}"
echo -e "${GREEN}  - Checkmarx API Docs: https://docs.checkmarx.com${NC}"
echo -e "${GREEN}=====================================${NC}"
