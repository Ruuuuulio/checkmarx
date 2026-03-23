# Checkmarx Report Viewer

A full-stack application for visualizing Checkmarx security reports with API key authentication.

## Project Structure

```
checkmarx/
├── backend/          # Node.js + Express API
│   ├── src/
│   │   ├── index.js          # Server entry point
│   │   ├── routes/            # API endpoints
│   │   ├── services/          # Business logic
│   │   └── middleware/        # Authentication & validation
│   └── package.json
├── frontend/         # Angular Application
│   ├── src/
│   │   ├── app/
│   │   │   ├── pages/         # Login, Main, Configuration
│   │   │   ├── services/      # API services
│   │   │   └── app.component.*
│   │   ├── index.html
│   │   └── main.ts
│   └── angular.json
└── README.md
```

## Features

### Frontend (Angular)

- **Login Page**: Authenticate using API Key
- **Main Dashboard**:
  - View security reports in a table
  - Filter by project name (optional)
  - Filter by branch name (optional)
  - Visual severity indicators (High, Medium, Low)
  - Status badges (Open, Resolved)

- **Configuration Page**:
  - Manage user-to-group assignments
  - View groups overview
  - Update user permissions

### Backend (Node.js + Express)

- **API Endpoints**:
  - `GET /api/projects` - List all accessible projects with alert counts
  - `GET /api/reports` - Retrieve detailed reports with optional filters
  - `GET /health` - Health check endpoint

- **Authentication**: API Key validation via headers

## Installation

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
ng serve
```

## Configuration

### Backend (.env)

```
PORT=3000
CHECKMARX_API_URL=https://your-checkmarx-instance.com/api
NODE_ENV=development
```

### Frontend

- API URL is configured in services (default: http://localhost:3000/api)
- Update the `apiUrl` in `checkmarx.service.ts` if needed

## API Usage

### Get Projects

```bash
curl -H "x-api-key: YOUR_API_KEY" http://localhost:3000/api/projects
```

Response:

```json
[
  { "id": 1, "name": "Project Alpha", "alertCount": 15 },
  { "id": 2, "name": "Project Beta", "alertCount": 8 }
]
```

### Get Reports with Filters

```bash
curl -H "x-api-key: YOUR_API_KEY" \
  "http://localhost:3000/api/reports?projectName=Alpha&branchName=main"
```

Response:

```json
[
  {
    "id": 1,
    "projectName": "Project Alpha",
    "branchName": "main",
    "severity": "High",
    "type": "SQL Injection",
    "count": 5,
    "status": "Open"
  }
]
```

## Running the Application

1. **Start Backend**:

   ```bash
   cd backend
   npm run dev
   ```

   Backend runs on `http://localhost:3000`

2. **Start Frontend**:

   ```bash
   cd frontend
   npm start
   ```

   Frontend runs on `http://localhost:4200`

3. **Access Application**:
   - Open http://localhost:4200 in your browser
   - Enter your Checkmarx API Key on the login page
   - Navigate through reports and configuration

## Technology Stack

### Frontend

- Angular 17 (latest)
- TypeScript
- SCSS
- RxJS

### Backend

- Node.js
- Express.js
- Axios
- CORS

## Future Enhancements

- [ ] Integration with real Checkmarx API
- [ ] Database for user/group management
- [ ] Authentication with OAuth
- [ ] Report export (PDF/Excel)
- [ ] Advanced filtering and sorting
- [ ] User roles and permissions
- [ ] Migration to Go backend (optional)

## License

ISC
