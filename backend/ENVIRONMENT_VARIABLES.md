# Environment Variables - Configuration Guide

## Overview

The Checkmarx Report Viewer backend requires specific environment variables to connect to your Checkmarx CxOne instance with tenant support.

## Required Environment Variables

### 1. CHECKMARX_API_URL

**Type:** String  
**Required:** Yes  
**Example:** `https://eu.checkmarx.net/api` or `https://app.checkmarx.com/api`  
**Description:** The base API URL for your Checkmarx instance (without the tenant path)

### 2. TENANT

**Type:** String  
**Required:** Yes  
**Example:** `coexya` (as in your current configuration)  
**Description:** Your Checkmarx tenant name. Used to construct the full API path.

### 3. CHECKMARX_API_KEY

**Type:** String (JWT Token)  
**Required:** Yes  
**Example:** `eyJhbGciOiJIUzUxMiIsInR5cCI6IkpXVCIsImtpZCI6ImI3OWZiOWFkLThjYmEtNDZmZi05YTc4LTgwYTQzYzk2NDM5ZCJ9...`  
**Description:** JWT API key or Bearer token for Checkmarx authentication

### 4. PORT (Optional)

**Type:** Number  
**Default:** `3000`  
**Description:** Port on which the backend server runs

### 5. NODE_ENV (Optional)

**Type:** String (`development`, `production`)  
**Default:** `development`  
**Description:** Environment mode for the application

---

## Current Configuration

Based on your `.env` file:

```env
PORT=3000
CHECKMARX_API_URL=https://your-checkmarx-instance.com/api
TENANT=coexya
CHECKMARX_API_KEY=eyJhbGciOiJIUzUxMiIsInR5cCI6IkpXVCIsImtpZCI6ImI3OWZiOWFkLThjYmEtNDZmZi05YTc4LTgwYTQzYzk2NDM5ZCJ9...
NODE_ENV=development
```

### How It's Used

1. **Base URL Construction:**
   - API Base: `https://your-checkmarx-instance.com/api`
   - Tenant: `coexya`
   - **Full API Path:** `https://your-checkmarx-instance.com/api/tenants/coexya/`

2. **Authentication:**
   - All API requests use the JWT token from `CHECKMARX_API_KEY`
   - Header: `Authorization: Bearer {CHECKMARX_API_KEY}`

3. **Logging:**
   When the backend starts, it logs:
   ```
   ========================================
   Checkmarx Backend running on port 3000
   ========================================
   Environment Configuration:
     Tenant: coexya
     API URL: https://your-checkmarx-instance.com/api
     API Key: ✓ Configured
     Node Env: development
   ========================================
   ```

---

## API Endpoint Structure

With your current configuration, the CheckmarxService will call:

### Get Projects

```
GET https://your-checkmarx-instance.com/api/tenants/coexya/projects
Authorization: Bearer {JWT_TOKEN}
```

### Get Reports

```
GET https://your-checkmarx-instance.com/api/tenants/coexya/results?project-name=...&branch=...
Authorization: Bearer {JWT_TOKEN}
```

---

## Configuration Methods

### Method 1: Environment File (.env)

Create or edit `.env` in the `backend/` directory:

```env
CHECKMARX_API_URL=https://eu.checkmarx.net/api
TENANT=coexya
CHECKMARX_API_KEY=your-jwt-token-here
```

### Method 2: System Environment Variables

Set variables at the system level before running:

```bash
# Linux/Mac
export CHECKMARX_API_URL=https://eu.checkmarx.net/api
export TENANT=coexya
export CHECKMARX_API_KEY=your-jwt-token-here
npm run dev

# Windows (Command Prompt)
set CHECKMARX_API_URL=https://eu.checkmarx.net/api
set TENANT=coexya
set CHECKMARX_API_KEY=your-jwt-token-here
npm run dev

# Windows (PowerShell)
$env:CHECKMARX_API_URL="https://eu.checkmarx.net/api"
$env:TENANT="coexya"
$env:CHECKMARX_API_KEY="your-jwt-token-here"
npm run dev
```

### Method 3: Docker Environment

If using Docker:

```bash
docker run \
  -e CHECKMARX_API_URL=https://eu.checkmarx.net/api \
  -e TENANT=coexya \
  -e CHECKMARX_API_KEY=your-jwt-token-here \
  -p 3000:3000 \
  checkmarx-backend
```

---

## Testing Configuration

### Health Check Endpoint

Test your configuration with:

```bash
curl http://localhost:3000/health
```

**Expected Response:**

```json
{
  "status": "OK",
  "timestamp": "2026-03-23T15:30:00.000Z",
  "environment": {
    "tenant": "coexya",
    "apiUrl": "https://your-checkmarx-instance.com/api",
    "hasApiKey": true,
    "nodeEnv": "development"
  }
}
```

### Verify API Connectivity

Test API connection:

```bash
# Backend will use CHECKMARX_API_KEY automatically
curl -X GET http://localhost:3000/api/projects
```

---

## Troubleshooting

### Issue: "API Key is required"

**Cause:** `CHECKMARX_API_KEY` not set in environment  
**Solution:**

- Check `.env` file has `CHECKMARX_API_KEY=...`
- Verify file is in `backend/` directory
- Restart backend: `npm run dev`

### Issue: "Tenant not found" or 404 errors

**Cause:** Incorrect `TENANT` value  
**Solution:**

- Verify tenant name is correct: `coexya` (in your case)
- Check for typos or extra spaces
- Confirm with Checkmarx admin

### Issue: 401 Unauthorized from API

**Cause:** Invalid or expired JWT token  
**Solution:**

- Verify JWT token is not expired
- Check token format is correct
- Generate new API key from Checkmarx UI
- Update `CHECKMARX_API_KEY` in `.env`

### Issue: Wrong API URL

**Cause:** Incorrect `CHECKMARX_API_URL`  
**Solution:**

- For EU: `https://eu.checkmarx.net/api`
- For US: `https://app.checkmarx.com/api`
- Check Checkmarx instance URL in your browser
- Remove trailing `/` or `/prov` from URL

---

## Security Best Practices

1. **Never commit `.env` with real credentials**

   ```bash
   # Add to .gitignore
   echo ".env" >> .gitignore
   ```

2. **Use `.env.example` for templates**
   - Keep example values in `.env.example`
   - Share only the template, not actual values

3. **Rotate API keys regularly**
   - Update `CHECKMARX_API_KEY` periodically
   - Remove old keys from Checkmarx UI

4. **Secure .env file permissions**

   ```bash
   # Only owner can read
   chmod 600 backend/.env
   ```

5. **Use secrets management in production**
   - AWS Secrets Manager
   - Azure Key Vault
   - HashiCorp Vault
   - GitHub Secrets (for CI/CD)

---

## Environment Variable Validation

The backend automatically validates:

✅ PORT is numeric  
✅ CHECKMARX_API_URL is a valid URL  
✅ TENANT is not empty  
✅ CHECKMARX_API_KEY is not empty  
✅ NODE_ENV is valid

If validation fails, check the error logs at startup.

---

## Reference Structure

```
backend/
├── .env                    ← Your configuration file (DON'T COMMIT)
├── .env.example            ← Template (SAFE TO COMMIT)
├── src/
│   ├── index.js           ← Loads .env via dotenv
│   ├── middleware/auth.js ← Uses CHECKMARX_API_KEY from env
│   └── services/
│       └── checkmarxService.js ← Uses all 3 vars to construct API calls
└── package.json
```

---

## Quick Start Checklist

- [ ] Copy `.env.example` to `.env`
- [ ] Update `CHECKMARX_API_URL` with your instance URL
- [ ] Update `TENANT` with your tenant name
- [ ] Update `CHECKMARX_API_KEY` with your JWT token
- [ ] Test with: `npm run dev`
- [ ] Verify with: `curl http://localhost:3000/health`
- [ ] Check logs for ✓ indicators

---

**For more information:**

- See [MIGRATION_GUIDE.md](../MIGRATION_GUIDE.md) for integration steps
- See [CXONE_ESSENTIALS_INTEGRATION.md](../CXONE_ESSENTIALS_INTEGRATION.md) for API details
- Check backend logs for detailed connection information

---

**Last Updated:** March 23, 2026
