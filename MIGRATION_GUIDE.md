# Migration Guide: From Mock Data to Real CxOne Essentials API

## Overview

This guide walks you through the process of migrating from mock data to real Checkmarx CxOne Essentials API integration.

## Prerequisites

✅ Checkmarx CxOne Essentials license  
✅ Valid Checkmarx instance URL  
✅ API Key with necessary permissions  
✅ Network connectivity to Checkmarx API  
✅ Understanding of Node.js/JavaScript basics

## Step 1: Verify Your Checkmarx Instance

### Obtain Required Information

1. **Get Your Instance URL:**
   - Log in to your Checkmarx instance
   - Look in the browser address bar for the API URL
   - Format: `https://your-company.checkmarx.com`

2. **Get API Key:**
   - Go to Settings → API → API Tokens
   - Create a new token or use existing
   - Copy the token value

3. **Verify API Permissions:**
   - Ensure the API key has access to:
     - Projects (read)
     - Results/Reports (read)
     - Scans (read - optional)

### Test Connectivity

```bash
# Replace YOUR_INSTANCE_URL and YOUR_API_KEY
curl -H "Authorization: Bearer YOUR_API_KEY" \
  https://YOUR_INSTANCE_URL/api/projects
```

**Expected Response:** HTTP 200 with projects list

## Step 2: Update Environment Configuration

### Edit `backend/.env`

```env
# OLD (Mock Configuration)
PORT=3000
CHECKMARX_API_URL=https://your-checkmarx-instance.com/api
NODE_ENV=development

# NEW (Production Configuration)
PORT=3000
CHECKMARX_API_URL=https://your-company.checkmarx.com/api
CHECKMARX_API_KEY=your-actual-api-key-here
NODE_ENV=production
```

**Security Note:** Never commit `.env` with real credentials. Use `.env.example` template.

## Step 3: Review Implementation Example

### Study the Production Code

```bash
# Read the implementation example
cat backend/IMPLEMENTATION_EXAMPLE.js
```

### Key Changes vs Mock Version:

```javascript
// MOCK (Current)
async getProjects() {
  const projects = [
    { id: 1, name: "Project Alpha", alertCount: 15 },
    // ... mock data
  ];
  return projects;
}

// PRODUCTION (New)
async getProjects() {
  const response = await this.client.get('/projects');
  return response.data.projects.map(project => ({
    id: project.id,
    name: project.name,
    alertCount: project.statistics?.lastScanViolations || 0,
    // ... additional fields
  }));
}
```

## Step 4: Update Backend Service

### Option A: Replace Entire File (Recommended)

1. **Backup current file:**

   ```bash
   cp backend/src/services/checkmarxService.js \
      backend/src/services/checkmarxService.js.backup
   ```

2. **Copy production implementation:**

   ```bash
   cp backend/IMPLEMENTATION_EXAMPLE.js \
      backend/src/services/checkmarxService.js
   ```

3. **Update class name and exports:**
   ```javascript
   // Change from CheckmarxServiceProduction to CheckmarxService
   class CheckmarxService {
     // ... implementation
   }
   module.exports = CheckmarxService;
   ```

### Option B: Manual Updates

If you want to retain your modifications, manually update the methods:

1. **Replace `getProjects()` method:**

   ```javascript
   async getProjects() {
     try {
       const response = await this.client.get('/projects');
       return response.data.projects.map(project => ({
         id: project.id,
         name: project.name,
         alertCount: project.statistics?.lastScanViolations || 0,
         lastScanDate: project.statistics?.lastScanDate,
         criticality: project.criticality
       }));
     } catch (error) {
       this._handleError(error);
     }
   }
   ```

2. **Replace `getReport()` method:**

   ```javascript
   async getReport(projectName, branchName) {
     try {
       const params = {};
       if (projectName) params['project-name'] = projectName;
       if (branchName) params.branch = branchName;

       const response = await this.client.get('/results', { params });
       return response.data.results.map(result => ({...}));
     } catch (error) {
       this._handleError(error);
     }
   }
   ```

3. **Add error handling method:**

   ```javascript
   _handleError(error) {
     const status = error.response?.status;
     const message = error.response?.data?.message || error.message;

     if (status === 401) {
       throw new Error('Invalid API Key');
     }
     // ... other error cases
   }
   ```

## Step 5: Handle API Response Transformation

### Update Field Mappings

Most CxOne APIs return data in different field names. Create mapping functions:

```javascript
_mapSeverity(cxoneSeverity) {
  const map = {
    'CRITICAL': 'Critical',
    'HIGH': 'High',
    'MEDIUM': 'Medium',
    'LOW': 'Low'
  };
  return map[cxoneSeverity?.toUpperCase()] || 'Medium';
}

_mapStatus(cxoneStatus) {
  const map = {
    'OPEN': 'Open',
    'IGNORED': 'Ignored',
    'NOT_EXPLOITABLE': 'Resolved',
    'FIXED': 'Resolved'
  };
  return map[cxoneStatus?.toUpperCase()] || 'Open';
}
```

## Step 6: Test with Real API

### Quick Test

```bash
# 1. Start backend with new configuration
cd backend
npm run dev

# 2. In another terminal, test the API
curl -H "x-api-key: test-value" http://localhost:3000/api/projects
```

**What to check:**

- Status code: 200 (success) or 401 (auth error)
- Response format matches expected structure
- All fields are present

### Comprehensive Testing

```bash
# Run test 1: Get projects
curl -H "x-api-key: test-value" \
  http://localhost:3000/api/projects | jq .

# Run test 2: Get reports with filter
curl -H "x-api-key: test-value" \
  "http://localhost:3000/api/reports?projectName=test" | jq .

# Run test 3: Filter by branch
curl -H "x-api-key: test-value" \
  "http://localhost:3000/api/reports?branchName=main" | jq .
```

### Frontend Integration Test

```bash
# 1. Start frontend
cd frontend
ng serve

# 2. Navigate to http://localhost:4200
# 3. Login page should load
# 4. Use test API key from .env
# 5. Should see real projects and reports
```

## Step 7: Handle Common Errors

### Error: 401 Unauthorized

**Cause:** Invalid API key  
**Solution:**

```bash
# Verify API key
echo $CHECKMARX_API_KEY

# Test with curl
curl -H "Authorization: Bearer YOUR_ACTUAL_KEY" \
  https://your-instance/api/projects
```

### Error: 403 Forbidden

**Cause:** API key lacks permissions  
**Solution:**

- Verify API key has access to required scopes
- Check if key is expired
- Create new API key with proper permissions

### Error: 404 Not Found

**Cause:** Incorrect API URL  
**Solution:**

```env
# Verify format (should be base URL, not full endpoint)
CHECKMARX_API_URL=https://your-instance.checkmarx.com/api
# NOT: https://your-instance.checkmarx.com/api/projects
```

### Error: 429 Too Many Requests

**Cause:** Rate limit exceeded  
**Solution:**

```javascript
// Add retry logic with exponential backoff
async retryWithBackoff(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (error.response?.status === 429 && i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 1000; // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        throw error;
      }
    }
  }
}
```

### Error: Response Data Structure Mismatch

**Cause:** CxOne API returns different format than expected  
**Solution:**

```javascript
// Add logging to understand actual structure
async getProjects() {
  const response = await this.client.get('/projects');
  console.log('Raw response:', JSON.stringify(response.data, null, 2));
  // Then adjust mapping
}
```

## Step 8: Performance Optimization

### Add Caching

```javascript
class CheckmarxService {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.cache = new Map();
    this.cacheTTL = 5 * 60 * 1000; // 5 minutes
  }

  async getProjects() {
    const cacheKey = "projects";
    const cached = this.cache.get(cacheKey);

    if (cached && Date.now() - cached.time < this.cacheTTL) {
      return cached.data;
    }

    const response = await this.client.get("/projects");
    const data = response.data.projects.map(/* ... mapping ... */);

    this.cache.set(cacheKey, { data, time: Date.now() });
    return data;
  }
}
```

### Implement Rate Limiting

```javascript
const rateLimit = require("express-rate-limit");

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // limit to 100 requests per windowMs
  message: "Too many requests, please try again later.",
});

router.use("/api/", apiLimiter);
```

## Step 9: Logging & Monitoring

### Add Structured Logging

```javascript
const winston = require('winston'); // Add to package.json

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// Use in service
async getProjects() {
  logger.info('[CxOne] Fetching projects');
  try {
    const response = await this.client.get('/projects');
    logger.info('[CxOne] Successfully fetched projects',
               { count: response.data.projects.length });
    return response.data.projects;
  } catch (error) {
    logger.error('[CxOne] Failed to fetch projects',
                { error: error.message });
    throw error;
  }
}
```

## Step 10: Security Audit Checklist

Before moving to production:

- [ ] API key stored in environment variable (not in code)
- [ ] `.env` file not committed to git
- [ ] HTTPS enforced for API calls
- [ ] Error messages don't expose sensitive info
- [ ] API request headers include User-Agent
- [ ] Rate limiting implemented
- [ ] Request/response logging doesn't include credentials
- [ ] Input validation on all query parameters
- [ ] CORS properly configured
- [ ] API key rotation strategy documented

## Rollback Plan

If issues occur with real API:

```bash
# Restore backup
cp backend/src/services/checkmarxService.js.backup \
   backend/src/services/checkmarxService.js

# Restart backend
npm run dev
```

## Verification Checklist

✅ Environment variables configured  
✅ API key tested and verified  
✅ Backend connects to real API  
✅ Projects load from real instance  
✅ Reports display correct data  
✅ Filters work correctly  
✅ Error handling works  
✅ Performance acceptable  
✅ No sensitive data in logs  
✅ Frontend displays real data

## Next Steps

1. **Monitor Performance:** Track API response times
2. **User Testing:** Let users verify data accuracy
3. **Optimize:** Cache frequently accessed data
4. **Scale:** Implement pagination for large result sets
5. **Automate:** Set up CI/CD for deployment

## Support & Resources

- **Checkmarx Docs:** https://docs.checkmarx.com
- **API Reference:** https://docs.checkmarx.com/en/cxone/
- **Integration Guide:** See `CXONE_ESSENTIALS_INTEGRATION.md`
- **Implementation Example:** See `backend/IMPLEMENTATION_EXAMPLE.js`
- **Testing Guide:** See `API_TESTING_GUIDE.md`

## Contact

For issues during migration:

1. Check error logs in backend console
2. Review Checkmarx API documentation
3. Test API manually with curl
4. Contact Checkmarx support if needed

---

**Last Updated:** March 23, 2026  
**Status:** Ready for Production Migration
