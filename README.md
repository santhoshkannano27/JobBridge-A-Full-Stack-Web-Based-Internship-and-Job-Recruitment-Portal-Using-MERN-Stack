# JobBridge — MERN Internship & Job Portal

A role-based recruitment platform for students, recruiters and administrators.

## Stack
- React + Vite + React Router
- Tailwind CSS
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication, bcrypt password hashing
- Multer resume uploads
- Recharts dashboard

## Requirements
Node.js 20+, npm, MongoDB Community or MongoDB Atlas.

## Project structure (15 files)
```text
JobBridge/
├── README.md                  Setup, API reference, API testing guide
├── INTERNSHIP_REPORT.md       Internship report template
├── .gitignore
├── backend/
│   ├── server.js              App setup, middleware (auth, roles, upload, errors) and all routes
│   ├── models.js              User, Job and Application schemas
│   ├── controllers.js         All controller logic (auth, users, jobs, applications, admin)
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js         Vite + Tailwind + PostCSS configuration
    └── src/
        ├── main.jsx           Entry point, routes, Navbar, Footer, ProtectedRoute
        ├── lib.jsx            API client, AuthContext, JobCard
        ├── pages.jsx          Home, Jobs, JobDetail, Login, Register, PostJob, Dashboard
        └── styles.css
```

## Quick start

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Edit `.env` and set `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`.

### 2. Frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL (normally http://localhost:5173).
The frontend calls `http://localhost:5000/api` by default. To use a different API, create `frontend/.env` with `VITE_API_URL=https://your-api/api`.

## Demo roles
Register through the UI as a student or recruiter. To create an admin, register a user then set that user's `role` to `admin` in MongoDB. Never expose public admin registration in production.

## API reference
Base URL: `http://localhost:5000/api`

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Logged in |
| GET / PUT | `/users/me` | Logged in |
| POST | `/users/resume` (PDF, field `resume`) | Logged in |
| GET | `/jobs` (filters: `q`, `location`, `type`, `workMode`, `page`, `limit`) | Public |
| GET | `/jobs/:id` | Public |
| GET | `/jobs/mine` | Recruiter / Admin |
| POST | `/jobs` | Recruiter / Admin |
| PUT / DELETE | `/jobs/:id` | Recruiter / Admin (owner) |
| POST | `/applications/:jobId` | Student |
| GET | `/applications/mine` | Student |
| GET | `/applications/recruiter` | Recruiter / Admin |
| PATCH | `/applications/:id/status` | Recruiter / Admin |
| GET | `/admin/stats` | Admin |
| GET | `/admin/users` | Admin |
| PATCH | `/admin/users/:id/role` | Admin |

## API testing guide
1. Register a student:
   `POST /auth/register` with `{ "name":"Demo Student", "email":"student@example.com", "password":"StrongPass123", "role":"student" }`
2. Register a recruiter with `"role":"recruiter"`.
3. Copy each response token. Send `Authorization: Bearer TOKEN` on protected calls.
4. Recruiter: `POST /jobs` with title, description and optional fields.
5. Student: `GET /jobs`, then `POST /applications/JOB_ID`.
6. Recruiter: `GET /applications/recruiter`, then `PATCH /applications/APPLICATION_ID/status` with `{ "status":"Shortlisted" }`.
7. Student: `GET /applications/mine`.

For admin testing, promote a test account's `role` to `admin` directly in your local MongoDB database.

## Security notes
- Passwords are hashed with bcrypt.
- JWT secrets are environment variables.
- Role checks protect recruiter/admin endpoints.
- Helmet, CORS, request rate limiting and input validation are enabled.
- Resume uploads are limited by size and MIME type. For production, store uploads in private object storage (S3/Cloudinary), scan files, and serve through signed URLs.
- Use HTTPS, rotate secrets, configure backups, and add email verification/password reset before public launch.

## Internship submission checklist
1. Replace author/institute details in `INTERNSHIP_REPORT.md`.
2. Add screenshots of home, job search, student dashboard, recruiter dashboard and admin dashboard.
3. Add your deployed frontend/backend URLs.
4. Push source to your own GitHub repository.
5. Include a short demo video and API screenshots if requested.
