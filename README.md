# Industrial IoT Machine Monitoring Dashboard

A full-stack Industrial IoT Machine Monitoring Dashboard built with a **Modular Monolithic** Node.js + Express backend (Clean Architecture) and a **React + Vite** frontend (Feature-Based Architecture + Redux Toolkit / RTK Query).

## Technology Stack

- **Frontend**: React 19, Vite 6, JavaScript (ES Modules), Tailwind CSS, Redux Toolkit, RTK Query, React Router DOM, Lucide React
- **Backend**: Node.js, Express.js, JavaScript (ES Modules), Zod, Pino, JSON file-based persistence
- **Testing**: Jest, Supertest

## Architecture Overview

- **Backend (`backend/`)**: Modular Monolith with Clean Architecture layers inside `src/modules/machines/` (`domain/`, `application/`, `infrastructure/`, `presentation/`) and shared `src/core/`.
- **Frontend (`frontend/`)**: Feature-Based Architecture (`src/features/dashboard/`, `src/features/machines/`), centralized Redux store (`src/store/`), RTK Query base API (`src/services/api/baseApi.js`), and reusable UI/layout components (`src/components/`).

## Prerequisites

- Node.js >= 20
- npm >= 10

## Installation & Environment Setup

1. Install dependencies from the monorepo root:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` if you want to customize ports or data file paths:
   - `PORT=5000`
   - `API_PREFIX=/api`
   - `CORS_ORIGIN=http://localhost:5173`
   - `MACHINES_DATA_FILE=./data/machines.json`
   - `VITE_API_URL=http://localhost:5000/api`

## Running the Application

- **Start both backend and frontend**:
  ```bash
  npm run dev
  ```
- **Backend only** (`http://localhost:5000`):
  ```bash
  npm run dev:backend
  ```
- **Frontend only** (`http://localhost:5173`):
  ```bash
  npm run dev:frontend
  ```

## API Endpoints

- `GET /api/machines` — Retrieve all machines
- `GET /api/machines/:id` — Retrieve a single machine by ID (`404` if not found)
- `PATCH /api/machines/:id/status` — Update machine status (`running`, `idle`, `fault`) and refresh `lastUpdated`

## Testing & Build

- **Run backend tests**:
  ```bash
  npm test
  ```
- **Build frontend for production**:
  ```bash
  npm run build:frontend
  ```
