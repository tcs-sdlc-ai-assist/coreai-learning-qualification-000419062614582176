# Core.AI — Learning & Qualification Compliance Assistant

Core.AI is an enterprise-grade learning-compliance assistant that automates validation of employee training completion against defined organizational policies. It provides a single web portal for:

- **Evidence Upload** — Drag-and-drop CSV/Excel ingestion with parsed preview and deduplication.
- **Simulated AI Validation** — Confidence scoring against policy rules with automatic pass/fail/exception routing.
- **Exception Review** — Human-in-the-loop queue for low-confidence or ambiguous validation results (approve, override, reject).
- **Role-Based Dashboards** — Compliance analytics and exception-pattern reporting tailored to each user role.
- **Notifications** — Polling-based alerts for pending actions and critical events.
- **System-of-Record Export** — Filtered CSV/JSON export for regulatory and business needs.
- **Immutable Audit Tracking** — Append-only audit log capturing every mutation across the system.

---

## Tech Stack

| Layer       | Technology                                      |
| ----------- | ----------------------------------------------- |
| Runtime     | Node.js 20+                                     |
| Backend     | Express.js 4, ES Modules                        |
| Frontend    | React 18, Vite 5, Tailwind CSS 3                |
| ORM         | Sequelize 6                                     |
| Database    | SQLite (default) — PostgreSQL-ready via env var  |
| Auth        | JWT (jsonwebtoken) + bcryptjs                    |
| Language    | JavaScript only (no TypeScript)                  |

---

## Project Structure

```
core-ai/
├── backend/                # Express REST API
│   ├── db/                 # Database config & SQLite file
│   ├── models/             # Sequelize models
│   ├── routes/             # Express route handlers
│   ├── services/           # Business logic layer
│   ├── middleware/          # Auth, role, validation middleware
│   ├── server.js           # Entry point
│   ├── package.json
│   └── .env.example
├── frontend/               # React SPA (Vite)
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route-level page components
│   │   ├── services/       # API client modules
│   │   ├── context/        # React context providers
│   │   └── App.jsx         # Root component & router
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── package.json
│   └── .env.example
└── README.md               # ← You are here
```

The backend serves the API under `/api` and, in production, serves the built frontend from `public/`. A health-check endpoint is available at `/health` (unauthenticated).

---

## Prerequisites

- **Node.js** 20+ (LTS recommended)
- **npm** 9+

---

## Setup

### 1. Install backend dependencies

```bash
cd backend
cp .env.example .env
npm install
```

### 2. Install frontend dependencies

```bash
cd frontend
cp .env.example .env
npm install
```

---

## Development

Open **two terminals**:

**Terminal 1 — Backend API (port 3001)**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend dev server (port 5173)**

```bash
cd frontend
npm run dev
```

The Vite dev server proxies all `/api` requests to `http://localhost:3001`, so the frontend and backend work together seamlessly during development.

---

## Build for Production

```bash
# 1. Build the frontend
cd frontend
npm run build

# 2. Copy the built assets into the backend's public directory
cp -r dist/* ../backend/public/

# 3. Start the production server
cd ../backend
npm start
```

The Express server will serve both the API and the compiled SPA from a single origin.

---

## Environment Variables

### Backend (`backend/.env.example`)

| Variable                          | Description                                                                 | Default                          |
| --------------------------------- | --------------------------------------------------------------------------- | -------------------------------- |
| `PORT`                            | Server listening port                                                       | `3001`                           |
| `DATABASE_URL`                    | SQLite path or PostgreSQL connection string                                 | `sqlite:./db/database.sqlite`    |
| `JWT_SECRET`                      | Secret key for signing JWTs — **must** be changed in production             | `your-secret-key-change-in-production` |
| `NODE_ENV`                        | Environment (`development` / `production`)                                  | `development`                    |
| `FILE_UPLOAD_MAX_SIZE`            | Maximum upload file size in bytes                                           | `10485760` (10 MB)               |
| `SLA_DURATION_HOURS`              | SLA window for exception resolution (hours)                                 | `72`                             |
| `VALIDATION_CONFIDENCE_THRESHOLDS`| Comma-separated high,low thresholds — scores above high auto-approve, below low auto-reject | `80,50`              |

### Frontend (`frontend/.env.example`)

| Variable       | Description                                                        | Default |
| -------------- | ------------------------------------------------------------------ | ------- |
| `VITE_API_URL` | Base URL for API requests (proxied in dev, absolute in production)  | `/api`  |

---

## API Endpoints

All endpoints except `/health` require a valid JWT in the `Authorization: Bearer <token>` header.

| Method | Endpoint                        | Description                                | Auth Required |
| ------ | ------------------------------- | ------------------------------------------ | ------------- |
| POST   | `/api/auth/login`               | Authenticate user, receive JWT             | No            |
| GET    | `/api/programs`                 | List all programs                          | Yes           |
| POST   | `/api/programs`                 | Create a new program                       | Yes (role)    |
| GET    | `/api/programs/:id`             | Get program by ID                          | Yes           |
| PUT    | `/api/programs/:id`             | Update a program                           | Yes (role)    |
| DELETE | `/api/programs/:id`             | Delete a program                           | Yes (role)    |
| GET    | `/api/policies`                 | List all policies                          | Yes           |
| POST   | `/api/policies`                 | Create a policy (with initial version)     | Yes (role)    |
| GET    | `/api/policies/:id`             | Get policy by ID                           | Yes           |
| PUT    | `/api/policies/:id`             | Edit policy (creates new version)          | Yes (role)    |
| POST   | `/api/evidence/upload`          | Upload evidence file (CSV/Excel)           | Yes           |
| POST   | `/api/validate`                 | Trigger simulated AI validation            | Yes           |
| GET    | `/api/exceptions`               | List exception queue                       | Yes           |
| PUT    | `/api/exceptions/:id`           | Approve / Override / Reject exception      | Yes (role)    |
| GET    | `/api/stats/compliance`         | Compliance analytics dashboard data        | Yes           |
| GET    | `/api/stats/exception-patterns` | Exception trend & SLA metrics              | Yes           |
| GET    | `/api/alerts/unread`            | Unread notifications for current user      | Yes           |
| PUT    | `/api/alerts/:id/read`          | Mark an alert as read                      | Yes           |
| GET    | `/api/export`                   | Export filtered data (CSV or JSON)         | Yes           |
| GET    | `/api/audit`                    | Read-only audit log                        | Yes           |
| GET    | `/health`                       | Health check (server + DB)                 | No            |

---

## Demo Accounts

The database is seeded with the following demo users on first run. All accounts use the password **`password`**.

| Email               | Role            | Description                                      |
| ------------------- | --------------- | ------------------------------------------------ |
| `admin@core.ai`     | Manager         | Full access — program/policy management, dashboards, export |
| `qual@core.ai`      | Qualifications  | Policy configuration, exception review, validation |
| `shared@core.ai`    | SharedServices  | Evidence upload, exception queue monitoring       |
| `sponsor@core.ai`   | Sponsor         | Read-only dashboards and compliance reporting     |

---

## License

This project is **private and proprietary**. All rights reserved. Unauthorized copying, distribution, or modification is strictly prohibited.
