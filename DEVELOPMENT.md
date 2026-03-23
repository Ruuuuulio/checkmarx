# Development Guide

## Quick Start

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

Create `.env` file in `backend/`:

```
PORT=3000
CHECKMARX_API_URL=https://checkmarx-instance.example.com/api
NODE_ENV=development
```

### 3. Run the Application

**Terminal 1 - Backend:**

```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**

```bash
cd frontend
ng serve
```

Visit `http://localhost:4200` in your browser.

## Development Notes

### Backend Structure

- `/src/index.js` - Main server file
- `/src/routes/` - API endpoint handlers
- `/src/services/` - Business logic (Checkmarx API integration)
- `/src/middleware/` - Authentication and validation

### Frontend Structure

- `/src/app/pages/` - Page components (login, main, configuration)
- `/src/app/services/` - API client services
- `/src/app/` - Root app component
- `/src/styles.scss` - Global styles

### Key Features to Implement/Customize

1. **Checkmarx API Integration** (Backend)
   - Replace mock data in `checkmarxService.js` with real API calls
   - Update authentication headers based on Checkmarx API requirements

2. **Database Integration** (Backend)
   - Add database for user/group management
   - Implement persistence for configuration changes

3. **User Management** (Frontend & Backend)
   - Real user/group API endpoints
   - Database schema for users and groups

4. **Error Handling**
   - Add comprehensive error messages
   - Implement error boundaries in Angular

## Available Scripts

### Backend

- `npm start` - Run production server
- `npm run dev` - Run development server with auto-reload

### Frontend

- `ng serve` - Development server
- `ng build` - Build for production
- `ng test` - Run unit tests
- `ng lint` - Lint code

## Debugging

### Backend Debugging

```bash
node --inspect src/index.js
```

Then use Chrome DevTools: `chrome://inspect`

### Frontend Debugging

- Use Chrome DevTools
- Angular DevTools browser extension
- VS Code Debugger with launch configuration

## API Testing

Use Postman or curl to test backend APIs:

```bash
# Get projects
curl -H "x-api-key: your-api-key" http://localhost:3000/api/projects

# Get reports with filters
curl -H "x-api-key: your-api-key" \
  "http://localhost:3000/api/reports?projectName=test&branchName=main"
```

## Future Enhancements

- [ ] Real Checkmarx API integration
- [ ] Database layer
- [ ] Advanced filtering
- [ ] Report export (PDF/Excel)
- [ ] User authentication (OAuth)
- [ ] Backend migration to Go

---

For more information, see the main README.md file.
