# CertPath

CertPath is a full-stack certification tracking app. It helps a user plan certification goals, break them into study topics, create milestones, and watch progress through a dashboard and charts.

This repository contains:

- a `NestJS` backend API with `MongoDB`
- a `React + Vite` frontend
- a `legacy/` folder that keeps the older static prototype for reference

The goal of this README is to help someone understand the project from scratch, run it locally, and quickly see how the pieces connect.

## Project Team

- `Hamza ayyubi`
- `Modhak sharma`
- `Sagar Verma`

## 1. What This Project Does

A user can:

- create an account or use the built-in demo account
- add certifications they want to prepare for
- add topics for each certification
- add milestones with target dates
- mark topics and milestones as completed
- view overall progress on a dashboard and analytics page

In simple terms:

1. `Certification` is the main goal.
2. `Topic` is a study item under a certification.
3. `Milestone` is a target checkpoint under a certification.
4. The app combines all of that into progress views.

## 2. Tech Stack

### Frontend

- `React 18`
- `Vite`
- `React Router`
- `Axios`
- `Chart.js` + `react-chartjs-2`

### Backend

- `NestJS`
- `TypeScript`
- `MongoDB`
- `Mongoose`
- `JWT` authentication
- `bcryptjs` for password hashing
- `class-validator` and `ValidationPipe` for request validation

## 3. Project Structure

```text
project/
├─ backend/              # NestJS API
│  ├─ src/
│  │  ├─ auth/           # login, register, JWT guards, role guards
│  │  ├─ users/          # user schema and user service
│  │  ├─ certifications/ # certification CRUD
│  │  ├─ topics/         # topic CRUD + completion logic
│  │  ├─ milestones/     # milestone CRUD + completion logic
│  │  ├─ main.ts         # app bootstrap, CORS, global /api prefix
│  │  ├─ app.module.ts   # module wiring + MongoDB connection
│  │  └─ demo-seed.service.ts # seeds demo account and starter data
│  ├─ dist/              # compiled backend output
│  └─ package.json
├─ frontend/             # React app
│  ├─ src/
│  │  ├─ components/     # navbar, protected route
│  │  ├─ context/        # auth context + axios instance
│  │  ├─ pages/          # login, register, dashboard, CRUD pages
│  │  ├─ App.jsx         # route definitions
│  │  └─ main.jsx        # React entry point
│  ├─ dist/              # production frontend build
│  └─ package.json
├─ legacy/               # older HTML/CSS/JS version kept for reference
└─ TODO.md               # migration notes
```

## 4. How The App Works

At a high level, the flow is:

1. The frontend collects user input.
2. The frontend sends requests to the backend API.
3. The backend validates the request.
4. If the route is protected, JWT authentication is checked.
5. Mongoose reads or writes data in MongoDB.
6. The backend returns JSON.
7. The frontend updates the UI with the response.

### Example flow: login

1. The user opens `/login`.
2. The frontend sends `POST /api/auth/login`.
3. The backend checks the email and password.
4. If valid, it signs a JWT token.
5. The frontend stores:
   - `token` in `localStorage`
   - `user` in `localStorage`
6. Future requests automatically include `Authorization: Bearer <token>`.

### Example flow: add a certification

1. The user submits the certification form.
2. The frontend sends `POST /api/certifications`.
3. The backend reads the logged-in user from the JWT payload.
4. The certification is saved with that `userId`.
5. Later, when certifications are fetched, normal users only see their own records.

## 5. Prerequisites

Install these before running the project:

- `Node.js` 18+ recommended
- `npm`
- `MongoDB` running locally, or a MongoDB Atlas connection string

To verify:

```bash
node -v
npm -v
mongod --version
```

## 6. Setup From Scratch

### Step 1: Open the project

If the code is already on your machine, open the project root:

```bash
cd project
```

### Step 2: Install backend dependencies

```bash
cd backend
npm install
```

### Step 3: Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### Step 4: Create the backend environment file

Create `backend/.env` with:

```env
MONGODB_URI=mongodb://localhost:27017/certpath
JWT_SECRET=change-this-secret
PORT=3001
FRONTEND_URL=http://localhost:5173
```

Important note:

- Use `PORT=3001` unless you also change the frontend config.
- The frontend currently expects the backend on `http://localhost:3001`.
- This matches:
  - `frontend/vite.config.js`
  - `frontend/src/context/AuthContext.jsx`

### Step 5: Start MongoDB

If you use local MongoDB, make sure the MongoDB server is running before starting the backend.

Typical local default:

```env
mongodb://localhost:27017/certpath
```

If you use MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

### Step 6: Start the backend

From the `backend/` folder:

```bash
npm run start:dev
```

What happens when the backend starts:

- NestJS bootstraps the app
- CORS is enabled
- all routes are prefixed with `/api`
- MongoDB is connected through Mongoose
- `DemoSeedService` runs automatically
- a demo user and starter data are inserted if they do not already exist

Expected API base URL:

```text
http://localhost:3001/api
```

### Step 7: Start the frontend

From the `frontend/` folder:

```bash
npm run dev
```

Expected frontend URL:

```text
http://localhost:5173
```

### Step 8: Open the app

Visit:

```text
http://localhost:5173
```

You can either:

- register a new account
- or use the demo account shown on the login screen

## 7. Demo Account

The backend seeds this demo account automatically through `backend/src/demo-seed.service.ts`.

```text
Email: certpath.demo@gmail.com
Password: Demo@123
```

It also seeds example:

- certifications
- topics
- milestones

This is useful for quickly testing the dashboard and progress views without creating data manually.

## 8. Frontend Pages Explained

### Login

- allows existing users to sign in
- includes a helper button to autofill the demo account

### Register

- creates a new user account
- after successful registration, the user is logged in immediately

### Dashboard

- shows summary cards
- shows active certifications
- shows upcoming milestones
- shows recently completed topics

### Certifications

- create, edit, delete certifications
- filter by status:
  - `all`
  - `in_progress`
  - `not_started`
  - `completed`
  - `on_hold`

### Topics

- create, edit, delete topics
- mark topics done or pending
- filter by certification, difficulty, status, and search text

### Milestones

- create, edit, delete milestones
- mark milestones done or pending
- filter by certification and urgency
- highlights overdue and upcoming dates

### Progress

- shows analytics with charts
- topic completion by difficulty
- certification counts by status
- progress percentage per certification

## 9. Backend Modules Explained

### `AuthModule`

Responsible for:

- registration
- login
- JWT generation
- JWT validation

Files involved:

- `backend/src/auth/auth.controller.ts`
- `backend/src/auth/auth.service.ts`
- `backend/src/auth/jwt.strategy.ts`
- `backend/src/auth/jwt-auth.guard.ts`
- `backend/src/auth/roles.guard.ts`

### `UsersModule`

Responsible for user storage and lookup.

Main use cases:

- create user during registration
- find user by email during login
- find user by ID during token validation

### `CertificationsModule`

Responsible for certification CRUD.

Each certification belongs to a user through `userId`.

### `TopicsModule`

Responsible for topic CRUD and completion state.

Each topic belongs to:

- a certification through `certId`
- a user through `userId`

### `MilestonesModule`

Responsible for milestone CRUD and completion state.

Each milestone belongs to:

- a certification through `certId`
- a user through `userId`

## 10. Authentication And Authorization

### Authentication

Authentication is based on JWT.

Process:

1. User registers or logs in.
2. Backend returns a token.
3. Frontend stores the token in `localStorage`.
4. Axios interceptor adds the token to future requests.

### Authorization

Protected routes on the backend use:

- `JwtAuthGuard`
- `RolesGuard`

Current behavior:

- normal users only access their own data
- admin users can access all records

The user role is defined in `backend/src/users/schemas/user.schema.ts`:

- `user`
- `admin`

## 11. Data Models

### User

Fields:

- `email`
- `password`
- `name`
- `role`

### Certification

Fields:

- `name`
- `provider`
- `examDate`
- `status`
- `notes`
- `color`
- `userId`

### Topic

Fields:

- `name`
- `notes`
- `difficulty`
- `done`
- `completedAt`
- `certId`
- `userId`

### Milestone

Fields:

- `title`
- `targetDate`
- `notes`
- `done`
- `completedAt`
- `certId`
- `userId`

## 12. API Routes

All backend routes are prefixed with:

```text
/api
```

### Auth

| Method | Route | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Create account |
| `POST` | `/api/auth/login` | Log in |

### Certifications

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/certifications` | List certifications |
| `GET` | `/api/certifications/:id` | Get one certification |
| `POST` | `/api/certifications` | Create certification |
| `PATCH` | `/api/certifications/:id` | Update certification |
| `DELETE` | `/api/certifications/:id` | Delete certification |

### Topics

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/topics` | List topics |
| `GET` | `/api/topics?certId=<id>` | List topics for one certification |
| `GET` | `/api/topics/:id` | Get one topic |
| `POST` | `/api/topics` | Create topic |
| `PATCH` | `/api/topics/:id` | Update topic |
| `PATCH` | `/api/topics/:id/toggle` | Toggle done state |
| `DELETE` | `/api/topics/:id` | Delete topic |

### Milestones

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/milestones` | List milestones |
| `GET` | `/api/milestones?certId=<id>` | List milestones for one certification |
| `GET` | `/api/milestones/:id` | Get one milestone |
| `POST` | `/api/milestones` | Create milestone |
| `PATCH` | `/api/milestones/:id` | Update milestone |
| `PATCH` | `/api/milestones/:id/toggle` | Toggle done state |
| `DELETE` | `/api/milestones/:id` | Delete milestone |

## 13. Environment Variables

### Backend

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Strongly recommended | Secret used to sign JWT tokens |
| `PORT` | Recommended | Use `3001` for current frontend config |
| `FRONTEND_URL` | Recommended | Allowed CORS origin |

If `JWT_SECRET` is not provided, the backend currently falls back to an internal default secret. That is fine for local development, but you should set your own secret for any serious use.

### Frontend

The frontend code supports:

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Optional | Backend base URL before `/api` |

If you want to add a frontend env file, create `frontend/.env`:

```env
VITE_API_URL=http://localhost:3001
```

This is optional because the current frontend already falls back to `http://localhost:3001`.

## 14. Important Implementation Details

### Global API prefix

The backend uses:

```ts
app.setGlobalPrefix('api');
```

That means every route starts with `/api`.

### CORS

The backend allows requests from:

- `process.env.FRONTEND_URL`
- or `http://localhost:5173` by default

### Request validation

NestJS global `ValidationPipe` is enabled with:

- `whitelist: true`
- `transform: true`

This helps validated DTO-based routes, such as auth requests, reject invalid input and strip unknown properties.

### Auto seed behavior

`DemoSeedService` runs during module initialization.

It:

- creates the demo user if missing
- inserts sample certifications, topics, and milestones if none exist for that user

### Ownership rules

For certifications, topics, and milestones:

- normal users only see their own records
- admins can see all records

## 15. Legacy Folder

The `legacy/` folder contains the older static version of the app built with plain:

- HTML
- CSS
- JavaScript

It is useful as:

- a UI reference
- a migration reference
- a fallback view of how the project evolved

It is not the main app that should be run for the current full-stack workflow.

## 16. Build Commands

### Backend

```bash
cd backend
npm run build
npm run start:prod
```

### Frontend

```bash
cd frontend
npm run build
npm run preview
```

## 17. Troubleshooting

### Problem: frontend cannot connect to backend

Check:

- backend is running
- backend is on port `3001`
- `frontend/src/context/AuthContext.jsx` and `frontend/vite.config.js` match the same backend URL
- `backend/.env` contains the correct `FRONTEND_URL`

### Problem: MongoDB connection fails

Check:

- MongoDB server is running
- `MONGODB_URI` is correct
- Atlas IP access and credentials are correct if using MongoDB Atlas

### Problem: login always redirects back to login

Check:

- token exists in browser `localStorage`
- backend JWT secret is set
- the token is not invalid or expired
- the backend returns `401` only for truly unauthorized requests

### Problem: no demo data appears

Check:

- backend started successfully
- MongoDB is writable
- `DemoSeedService` ran during startup
- the demo user does not already exist with conflicting data

## 18. Current State Of The Repository

At the moment, this repository already has:

- backend module wiring complete
- frontend pages connected to the API
- authentication integrated
- seeded demo data
- dashboard and progress analytics

What it does not currently show:

- automated tests configured in the package scripts
- deployment configuration
- formal API documentation such as Swagger

## 19. Recommended First Walkthrough For A New Person

If someone is seeing this project for the first time, the easiest order is:

1. Read this README once.
2. Start MongoDB.
3. Run the backend.
4. Run the frontend.
5. Log in with the demo account.
6. Open `Dashboard`, `Certifications`, `Topics`, `Milestones`, and `Progress`.
7. Then inspect these files in order:
   - `backend/src/main.ts`
   - `backend/src/app.module.ts`
   - `backend/src/auth/auth.controller.ts`
   - `backend/src/auth/auth.service.ts`
   - `frontend/src/context/AuthContext.jsx`
   - `frontend/src/App.jsx`

That path gives a clean understanding of:

- how the app starts
- how authentication works
- how data reaches the UI

## 20. Summary

CertPath is a certification planning and progress-tracking application with:

- a React frontend
- a NestJS backend
- MongoDB storage
- JWT-based authentication
- seeded demo data for quick testing

If you want to run it successfully with the current codebase, the safest default is:

- MongoDB running
- backend on `3001`
- frontend on `5173`
- backend routes under `/api`
