# PlantPulse – Industrial Machine Intelligence

PlantPulse is a full-stack industrial machine monitoring application for managing factory floors and monitoring machine operating conditions (status, temperature, and vibration) in a unified dashboard.

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Key Features](#2-key-features)
- [3. Technology Stack](#3-technology-stack)
- [4. Prerequisites](#4-prerequisites)
- [5. Project Structure](#5-project-structure)
- [6. Installation and Setup](#6-installation-and-setup)
- [7. Environment Configuration](#7-environment-configuration)
- [8. MongoDB Database Setup](#8-mongodb-database-setup)
- [9. Running the Application](#9-running-the-application)
- [10. API Documentation](#10-api-documentation)
- [11. Default Machine Data](#11-default-machine-data)
- [12. Testing and Build](#12-testing-and-build)
- [13. Future Improvements](#13-future-improvements)

---

## 1. Project Overview

PlantPulse enables plant supervisors and operations teams to:

- Organize industrial equipment across named factory floors.
- Monitor live machine operating states (`running`, `idle`, `fault`) alongside temperature (°C) and vibration (mm/s) readings.
- View aggregate KPIs, per-floor status breakdowns, and overall machine status distribution.
- Acknowledge active machine faults, inspect individual machine details, and manage floor assignments.

The workspace is structured as an npm workspaces monorepo (`backend` and `frontend`) using a **Modular Monolith + Clean Architecture** backend (Node.js, Express, Mongoose, MongoDB) and a **Feature-Based** React frontend (Vite, Redux Toolkit, RTK Query, Tailwind CSS).

---

## 2. Key Features

- **Factory Floor Management**: Create, view, edit, and delete factory floors. Floor deletion is safeguarded with a confirmation dialog and blocked (`409 Conflict`) if machines are still assigned to that floor.
- **Machine Management**: Create, view, edit, and delete machines with confirmation dialogs.
- **Machine-to-Floor Assignment & Reassignment**: Assign machines to a floor during creation and reassign them across floors (or unassign them) via the edit workflow.
- **Operating Status Monitoring**: Tracks `running`, `idle`, and `fault` states with status badges and filter controls.
- **Temperature & Vibration Monitoring**: Displays temperature (`°C`) and vibration (`mm/s`) values in the Equipment table, floor detail machine cards, and machine detail modal.
- **Dashboard Statistics & Status Distribution**:
  - 5 KPI summary cards: **Total Floors**, **Total Machines**, **Running**, **Idle**, and **Faults** (with percentages).
  - Compact horizontal **Machine Status Distribution** summary with a donut chart and per-status counts/percentages.
  - Fixed-height, internally scrollable **Floor Overview** grid displaying per-floor machine counts and status breakdowns.
- **Search, Filtering & Pagination**:
  - Search machines by name or ID.
  - Filter by floor (including `Unassigned`) and operating status (`running`, `idle`, `fault`).
  - Client-side pagination on filtered results (`5`, `10`, `20`, or `50` rows per page; default `5`), with automatic page reset on filter/page-size changes and valid-page fallback after deletions.
- **Machine Detail View & Acknowledge Fault**:
  - Inspecting a machine opens a detail modal with its sensor readings, floor assignment, and last updated timestamp.
  - When a machine is in `fault` status and unacknowledged, an **Acknowledge Fault** action calls `PATCH /api/machines/:id/acknowledge` to record `isAcknowledged: true` and `acknowledgedAt` while keeping the machine's status as `fault` (and fault statistics unchanged) until its status is explicitly updated.
- **Loading, Error & Empty States**: Dedicated UI states for API loading, request errors (with retry), empty floor/machine lists, and empty search/filter results.
- **Responsive Interface & Collapsible Sidebar**: Glassmorphism light theme with a collapsible desktop sidebar (persisted in `localStorage`) and a mobile navigation drawer.

---

## 3. Technology Stack

### Frontend (`frontend/package.json`)

| Technology | Version | Purpose |
|---|---|---|
| React | `^19.0.0` | UI library |
| Vite | `^6.2.0` | Build tool and dev server |
| JavaScript (ES Modules) | ES2022+ | Application language |
| Tailwind CSS | `^3.4.17` | Utility-first styling & glassmorphism UI |
| Redux Toolkit (`@reduxjs/toolkit`) | `^2.6.1` | State management & RTK Query API cache |
| React Redux | `^9.2.0` | React bindings for Redux |
| React Router DOM | `^7.2.0` | Client-side routing (`/`, `/floors`, `/floors/:id`) |
| Lucide React | `^0.475.0` | Icon set |
| Vitest + Testing Library | `^5.1.2` / `^16.3.3` | Frontend unit/integration testing |

### Backend (`backend/package.json`)

| Technology | Version | Purpose |
|---|---|---|
| Node.js | ES Modules (`"type": "module"`) | Runtime environment |
| Express.js | `^4.21.2` | HTTP server & REST API routing |
| MongoDB | Community Server | Document database |
| Mongoose | `^9.13.1` | ODM, schema validation, and persistence |
| Zod | `^3.24.2` | Environment and request validation |
| Pino / `pino-pretty` | `^9.6.0` / `^13.0.0` | Structured logging |
| Helmet & CORS | `^8.0.0` / `^2.8.5` | Security headers and CORS middleware |
| dotenv | `^16.4.7` | `.env` configuration loading |
| Jest + Supertest | `^29.7.0` / `^7.0.0` | Backend API & MongoDB integration tests |

---

## 4. Prerequisites

- **Node.js**: v20+ recommended (verified on Node.js `v26.13.0` and npm `11.20.0`).
- **npm**: Included with Node.js (supports npm workspaces).
- **MongoDB Community Server**: Must be installed and running locally on port `27017` before starting the backend.
- **MongoDB Compass** *(optional)*: Useful for visually inspecting the `plantpulse` database, `floors`, and `machines` collections.

---

## 5. Project Structure

```text
new-management-task/
├── .env.example                  # Root reference environment template
├── package.json                  # npm workspaces root scripts (concurrently)
├── backend/
│   └── src/
│       ├── app.js                # Express app setup, middleware, routes, error handler
│       ├── server.js             # MongoDB connection, startup seeding, HTTP listener
│       ├── core/                 # Cross-cutting infrastructure
│       │   ├── config/           # Zod-validated environment config
│       │   ├── constants/        # HTTP status codes & error codes
│       │   ├── database/         # Mongoose connect/disconnect, health check, initial machine seeding
│       │   ├── errors/           # AppError hierarchy (ValidationError, NotFoundError, ConflictError)
│   │   │   ├── http/             # Standardized JSON response helpers
│   │   │   ├── logging/          # Pino logger
│   │   │   └── middleware/       # Correlation ID, request logger, Zod validator, error handler
│   │   ├── modules/
│   │   │   ├── floors/           # Floors Bounded Context (Clean Architecture)
│   │   │   │   ├── domain/       # Floor entity & repository interface
│   │   │   │   ├── application/  # Use cases (Create, GetAll, GetById, Update, Delete) & DTOs
│   │   │   │   ├── infrastructure/ # Mongoose FloorModel, FloorMapper, MongooseFloorRepository
│   │   │   │   └── presentation/ # Express router, controller, Zod validators
│   │   │   └── machines/         # Machines Bounded Context (Clean Architecture)
│   │   │       ├── domain/       # Machine entity & repository interface
│   │   │       ├── application/  # Use cases (Create, GetAll, GetById, Update, UpdateStatus, Delete) & DTOs
│   │       │       ├── infrastructure/ # Mongoose MachineModel, MachineMapper, MongooseMachineRepository
│   │       │       └── presentation/ # Express router, controller, Zod validators
│   │       └── routes/
│   │           └── healthRoutes.js # GET /api/health endpoint
│   └── tests/                    # Jest + Supertest integration tests
└── frontend/
    ├── public/                   # Official PlantPulse transparent logo & favicons
    └── src/
        ├── app/                  # App entry, router, global CSS (glassmorphism styles)
        ├── components/           # Shared layout (AppShell, PageHeader), navigation, overlays, shared logo, UI kit
        ├── features/
        │   ├── dashboard/        # DashboardPage, DashboardSummary, MachineStatusDistribution, tests
        │   ├── floors/           # FloorsPage, FloorDetailPage, FloorCard, FloorFormModal, DeleteFloorDialog, floorsApi
        │   └── machines/         # EquipmentTable, MachineFilters, MachineDetailModal, MachineFormModal, DeleteMachineDialog, machinesApi, machinesUiSlice
        ├── hooks/                # Reusable React hooks
        ├── lib/                  # Utilities and formatters
        ├── providers/            # Toast notification provider
        ├── services/api/         # RTK Query baseApi
        └── store/                # Redux store configuration
```

### Architecture Overview

- **Backend (Modular Monolith + Clean Architecture)**: Each feature module (`floors`, `machines`) is organized into `domain`, `application`, `infrastructure`, and `presentation` layers. Controllers delegate to single-purpose use cases, which depend on repository abstractions backed by Mongoose models.
- **Frontend (Feature-Based Architecture)**: Business domains live under `src/features/*` (`dashboard`, `floors`, `machines`), encapsulating their own RTK Query endpoints, Redux UI slices, and feature components while sharing primitives from `src/components/`.

---

## 6. Installation and Setup

1. Ensure **MongoDB Community Server** is installed and running locally.
2. Install dependencies for the workspace, backend, and frontend from the project root:

```bash
# Install root workspace tools (concurrently)
npm install

# Install backend dependencies
npm install --workspace=backend

# Install frontend dependencies
npm install --workspace=frontend
```

---

## 7. Environment Configuration

The backend loads configuration from `backend/.env` via `dotenv` and validates it at startup using Zod (`backend/src/core/config/index.js`). A root `.env.example` template is provided for reference.

Create `backend/.env` with the following variables:

```env
NODE_ENV=development
PORT=5000
API_PREFIX=/api
CORS_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/plantpulse
```

Optional frontend environment variable (if running the backend on a non-default URL, set in `frontend/.env`):

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 8. MongoDB Database Setup

- **Service**: **MongoDB Community Server** is the database service required by the backend. **MongoDB Compass** is optional and used only for visual inspection.
- **Database Name**: `plantpulse` (configured via `MONGODB_URI=mongodb://127.0.0.1:27017/plantpulse`).
- **Collections**:
  - `floors`: Stores factory floor documents (`id`, `name`, `description`, `createdAt`, `updatedAt`).
  - `machines`: Stores machine documents (`id`, `name`, `floorId`, `status`, `temperature`, `vibration`, `lastUpdated`, `isAcknowledged`, `acknowledgedAt`).
- **Mongoose ODM & Persistence**:
  - `backend/src/server.js` connects to MongoDB via `connectDatabase()` before starting Express.
  - Mongoose automatically creates the `plantpulse` database and the `floors` / `machines` collections on first write/migration if they do not already exist.
  - All floor and machine records persist in MongoDB across backend and frontend restarts.
- **Inspecting with MongoDB Compass (Optional)**:
  1. Open MongoDB Compass and connect to `mongodb://127.0.0.1:27017`.
  2. Select the `plantpulse` database.
  3. Browse the `floors` and `machines` collections to inspect documents in real time.

---

## 9. Running the Application

Start **MongoDB Community Server** first, then run the backend and frontend in separate terminals (or together from the root).

### Terminal 1 – Start Backend

```bash
npm run dev:backend
```

- Runs `node --watch src/server.js` inside `backend/`.
- Backend API URL: `http://localhost:5000/api`

### Terminal 2 – Start Frontend

```bash
npm run dev:frontend
```

- Runs `vite` inside `frontend/`.
- Frontend URL: `http://localhost:5173`

*(Alternatively, `npm run dev` at the root starts both concurrently.)*

### Verify Backend & MongoDB Connection

Query the health-check endpoint:

```bash
curl http://localhost:5000/api/health
```

Expected response when MongoDB is connected:

```json
{
  "success": true,
  "message": "Service is healthy",
  "data": {
    "status": "ok",
    "database": "connected",
    "uptimeSeconds": 12
  }
}
```

---

## 10. API Documentation

All endpoints are prefixed with `/api` (default `http://localhost:5000/api`) and return a standard JSON envelope:
- Success: `{ "success": true, "message": "...", "data": ... }`
- Error: `{ "success": false, "error": { "code": "...", "message": "...", "details": ... } }`

### Floors API

#### `GET /api/floors`
- **Purpose**: Retrieve all floors enriched with per-floor machine counts (`totalMachines`, `runningCount`, `idleCount`, `faultCount`).
- **Response (`200 OK`)**: Array of floor DTOs.

#### `GET /api/floors/:id`
- **Purpose**: Retrieve a single floor by ID along with its assigned machines and status counts.
- **Error Conditions**: `404 NOT_FOUND` if the floor ID does not exist.

#### `POST /api/floors`
- **Purpose**: Create a new factory floor.
- **Request Body**:
  ```json
  {
    "id": "FL-1",
    "name": "Ground Floor",
    "description": "Primary assembly"
  }
  ```
  *(Requires non-empty `id` and `name`; `description` is optional and defaults to `""`.)*
- **Response (`201 Created`)**: Created floor object.
- **Error Conditions**: `400 VALIDATION_ERROR` on invalid fields; `409 CONFLICT` if `id` already exists.

#### `PATCH /api/floors/:id`
- **Purpose**: Update a floor's `name` and/or `description`.
- **Request Body**: `{ "name": "...", "description": "..." }` (at least one field required).
- **Error Conditions**: `400 VALIDATION_ERROR` if body is empty/invalid; `404 NOT_FOUND` if floor does not exist.

#### `DELETE /api/floors/:id`
- **Purpose**: Delete an empty factory floor.
- **Response (`200 OK`)**: `{ "id": "FL-1" }`
- **Error Conditions**: `404 NOT_FOUND` if floor does not exist; `409 CONFLICT` if one or more machines are still assigned to the floor.

---

### Machines API

#### `GET /api/machines`
- **Purpose**: Retrieve all machines, optionally filtered by query parameters.
- **Query Parameters**:
  - `floorId` *(optional)*: Filter by assigned floor ID.
  - `status` *(optional)*: Filter by `running`, `idle`, or `fault`.
- **Response (`200 OK`)**: Array of machine objects.

#### `GET /api/machines/:id`
- **Purpose**: Retrieve a single machine by ID.
- **Error Conditions**: `404 NOT_FOUND` if the machine ID does not exist.

#### `POST /api/machines`
- **Purpose**: Register a new machine assigned to an existing floor.
- **Request Body**:
  ```json
  {
    "id": "M-105",
    "name": "Packaging Unit",
    "floorId": "FL-1",
    "status": "running",
    "temperature": 62,
    "vibration": 1.8
  }
  ```
- **Response (`201 Created`)**: Created machine object with generated `lastUpdated` ISO timestamp.
- **Error Conditions**: `400 VALIDATION_ERROR` on invalid fields or non-existent `floorId`; `409 CONFLICT` if `id` already exists.

#### `PATCH /api/machines/:id`
- **Purpose**: Update a machine's `name` and/or `floorId` (supports `null` to unassign from a floor).
- **Request Body**: `{ "name": "...", "floorId": "FL-2" }` (at least one field required).
- **Error Conditions**: `400 VALIDATION_ERROR` if invalid or target `floorId` does not exist; `404 NOT_FOUND` if machine does not exist.

#### `PATCH /api/machines/:id/status`
- **Purpose**: Update a machine's operating `status` and refresh `lastUpdated`. Changing status away from `fault` resets `isAcknowledged` to `false` and clears `acknowledgedAt`.
- **Request Body**: `{ "status": "idle" }` (`running` | `idle` | `fault`).
- **Error Conditions**: `400 VALIDATION_ERROR` on invalid status; `404 NOT_FOUND` if machine does not exist.

#### `PATCH /api/machines/:id/acknowledge` *(also `POST /api/machines/:id/acknowledge`)*
- **Purpose**: Record supervisor acknowledgement (`isAcknowledged: true`, `acknowledgedAt`) for a machine currently in `fault` status without changing its `status`.
- **Response (`200 OK`)**: Updated machine object with `status: "fault"`, `isAcknowledged: true`, and `acknowledgedAt`.
- **Error Conditions**: `400 VALIDATION_ERROR` if machine is not in `fault` status; `404 NOT_FOUND` if machine does not exist; `409 CONFLICT` if already acknowledged.

#### `DELETE /api/machines/:id`
- **Purpose**: Delete a machine record.
- **Response (`200 OK`)**: `{ "id": "M-101" }`
- **Error Conditions**: `404 NOT_FOUND` if machine does not exist.

---

## 11. Default Machine Data

On startup, `seedInitialMachines()` (`backend/src/core/database/seedMachines.js`) checks whether the MongoDB `machines` collection is empty. If `machines` is empty, it seeds the four default machines idempotently using `$setOnInsert` from `INITIAL_MACHINES_SEED` without overwriting existing machine records or modifying floors on subsequent restarts.

The four default machine records are:

| Machine ID | Name | Status | Temperature (°C) | Vibration (mm/s) | Last Updated |
|---|---|---|---|---|---|
| `M-101` | CNC Lathe 1 | `running` | `68` | `2.1` | `2026-07-23T09:00:00Z` |
| `M-102` | Hydraulic Press | `fault` | `92` | `6.8` | `2026-07-23T09:01:00Z` |
| `M-103` | Conveyor Belt A | `idle` | `40` | `0.3` | `2026-07-23T09:02:00Z` |
| `M-104` | Welding Robot | `running` | `75` | `3.4` | `2026-07-23T09:03:00Z` |

---

## 12. Testing and Build

### Backend Tests (Jest + Supertest + MongoDB)

```bash
npm test
```

*(Requires MongoDB running locally on `127.0.0.1:27017`; `tests/mongoIntegration.test.js` uses the `plantpulse_test` database.)*

- **Verified result**: 3 test suites passed, 15/15 tests passed (`tests/mongoIntegration.test.js`, `tests/floorsAndMachines.test.js`, `tests/core.test.js`).

### Frontend Tests (Vitest + Testing Library)

```bash
npm run test --workspace=frontend
```

- **Verified result**: 1 test file passed, 13/13 tests passed (`src/features/dashboard/__tests__/DashboardPage.test.jsx`).

### Frontend Production Build (Vite)

```bash
npm run build:frontend
```

- **Verified result**: Production bundle built into `frontend/dist/`.

---

## 13. Future Improvements

The following items represent potential future enhancements and are **not** currently implemented:

1. Real-time machine telemetry integration using WebSockets or MQTT.
2. Historical sensor data storage and trend visualisation.
3. Role-based authentication and authorisation.
4. Configurable alert thresholds and automated notifications.
5. Expanded automated testing and cross-browser compatibility verification.
