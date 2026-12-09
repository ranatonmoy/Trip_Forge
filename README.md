# TripForge

TripForge is a full-stack collaborative trip planning web application built for groups of friends and university students. Teams collaborate inside a shared tropical-themed workspace with light and dark lagoon modes, role-based permissions (**Trip Creator** and **Trip Member**), real-time updates via Socket.IO, and group expense tracking in **BDT (৳)**.

## Live Deployment

- **Frontend (Vercel)**: https://tripforge-bd.vercel.app 
- **Backend API (Render)**: Configured via [`render.yaml`](render.yaml) (https://dashboard.render.com/web/srv-dc6r7fek1f9s73cgjti0 + https://dashboard.render.com/d/dpg-dc6rhtpksfps73fclvn0-a)

## Features

- **Authentication & User Profiles**: JWT-based registration, login, profile updates, and theme/account settings.
- **Trip Creation & Invite System**: Create trips from scratch or templates, share invite codes, and manage join requests (submit, cancel, approve, or reject).
- **Collaborative Trip Workspace**:
  - **Overview & Summary**: Trip details, recent activity updates, weather forecast integration, and a shareable read-only trip summary.
  - **Itinerary**: Plan activities with add, edit, delete, and reorder support.
  - **Ideas**: Suggest destination or activity ideas, vote on proposals, and promote accepted ideas to the itinerary.
  - **Polls**: Create group polls, cast votes, and close polls when decisions are finalized.
  - **Expenses**: Track shared expenses in BDT (৳) with automatic split and settlement calculations.
  - **Packing List**: Shared checklist with member assignments and packed status toggles.
  - **Discussion**: Threaded posts and replies for group coordination with real-time updates.
  - **Members & Notifications**: Role-aware member management and live in-app notifications.
- **Real-Time Collaboration**: Powered by **Socket.IO** for live notifications, chat/discussion updates, and trip module synchronization across connected clients.
- **Bangladesh Map View**: Interactive district map exploration for local trip planning.

## Tech Stack

- **Frontend (`Project_Code/`)**: React 19, Vite 8, React Router 7, Axios, Socket.IO Client (`socket.io-client`), CSS Variables (light tropical & dark lagoon themes), Oxlint.
- **Backend (`server/`)**: Node.js, Express 5, Socket.IO (`socket.io`), Knex.js, SQLite (`better-sqlite3` for local development), PostgreSQL (`pg` for production), Zod validation, JWT (`jsonwebtoken`), `bcrypt`, `helmet`, `express-rate-limit`.
- **Testing**: Vitest & Supertest (`server/tests/`, including end-to-end Socket.IO integration tests), Vitest & React Testing Library (`Project_Code/src/test/`).
- **CI/CD & Deployment**: GitHub Actions CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)), Vercel (`Project_Code/vercel.json`) for the frontend SPA, and Render (`render.yaml`) for the backend API and PostgreSQL database.

## Repository Structure

```text
Trip_Forge/
├── .github/
│   └── workflows/
│       └── ci.yml       # GitHub Actions CI (server tests + frontend lint, test & build)
├── Project_Code/        # React + Vite frontend application
│   ├── src/
│   │   ├── api/         # Axios client and feature API modules
│   │   ├── components/  # Shared UI components, MapView, WeatherCard, Modals
│   │   ├── context/     # AuthContext
│   │   ├── pages/       # Public, dashboard, map, profile, and trip workspace pages
│   │   ├── realtime/    # Socket.IO client setup and live event listeners
│   │   ├── routes/      # ProtectedRoute
│   │   ├── styles/      # Theme tokens (tokens.css) and global styles
│   │   ├── test/        # Frontend unit & component tests (Vitest + RTL)
│   │   └── utils/       # Formatters, date helpers, expense calculator, theme helpers
│   ├── .env.example
│   └── vercel.json      # Vercel SPA rewrite configuration
├── server/              # Express + Socket.IO REST API
│   ├── src/
│   │   ├── config/      # Environment and Knex database configuration
│   │   ├── controllers/ # Route handlers
│   │   ├── middleware/  # Auth, validation, rate limiting, error handling
│   │   ├── models/      # Database query models
│   │   ├── realtime/    # Socket.IO server setup and room/event emitters
│   │   ├── routes/      # Modular API routes under /api
│   │   ├── services/    # Business logic
│   │   └── utils/       # JWT, hashing, expense calculator, helpers
│   ├── tests/           # Unit, API, and Socket.IO integration tests (Vitest + Supertest)
│   ├── .env.example
│   └── knexfile.js
├── docs/                # Contribution audit reports
├── Documents/           # Project proposal, presentation, architecture & viva guides
├── render.yaml          # Render Blueprint (web service + PostgreSQL database)
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v20+ recommended; matches CI)
- npm

### 1. Run the Backend (`server/`)

```bash
cd server
cp .env.example .env
npm install
npm run migrate
npm run seed
npm run dev
```

The API server runs at `http://localhost:5000/api` (health check at `/health` and `/api/health`) and uses SQLite (`./data/tripforge.sqlite`) by default when `DATABASE_URL` is unset.

### 2. Run the Frontend (`Project_Code/`)

Open a new terminal in the repository root:

```bash
cd Project_Code
cp .env.example .env
npm install
npm run dev
```

The frontend dev server runs at `http://localhost:5173` and connects to `VITE_API_BASE_URL` (default `http://localhost:5000/api`).

## Scripts

### Backend (`server/`)

- `npm run dev` — Start the API server with `nodemon`
- `npm start` — Start the production API server
- `npm run migrate` — Run Knex database migrations
- `npm run seed` — Populate seed data
- `npm test` — Run Vitest unit and integration tests

### Frontend (`Project_Code/`)

- `npm run dev` — Start the Vite development server
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run Oxlint checks
- `npm test` — Run Vitest + React Testing Library tests

## Deployment

- **Backend + Database (Render)**: Configured via [`render.yaml`](render.yaml) to provision a PostgreSQL database (`tripforge-db`) and Node web service (`tripforge-server`) with `rootDir: server`.
- **Frontend (Vercel)**: Configured via [`Project_Code/vercel.json`](Project_Code/vercel.json) with SPA rewrites and `VITE_API_BASE_URL` pointing to the deployed backend API.

## Documentation

- Frontend details: [Project_Code/README.md](Project_Code/README.md)
- Backend API & endpoints: [server/README.md](server/README.md)
- Project proposal: [Documents/TripForge_Project_Proposal.pdf](Documents/TripForge_Project_Proposal.pdf)
- Complete documentation: [Documents/TripForge_Complete_Documentation.pdf](Documents/TripForge_Complete_Documentation.pdf)
- Viva & architecture guide: [Documents/TripForge_Viva_Contributor_and_Architecture_Guide.pdf](Documents/TripForge_Viva_Contributor_and_Architecture_Guide.pdf)
