# TripForge Frontend

TripForge is a collaborative trip planning web application for groups of friends and university students. Members collaborate in a shared tropical-themed workspace with **Trip Creator** and **Trip Member** roles, light and dark lagoon themes, and group expense tracking in **BDT (৳)**.

## Tech Stack

- **React 19 + Vite** (JavaScript)
- **React Router 7** (`react-router-dom`) for public, protected, shared (`/shared/:token`), and nested trip workspace routes
- **Axios** (`src/api/client.js`) for REST API communication with JWT authentication
- **CSS Variables** (`src/styles/tokens.css`, `src/styles/global.css`) for light tropical and dark lagoon modes
- **Oxlint** for linting and **Vitest + React Testing Library + jsdom** for unit/component tests

## Setup & Running Locally

1. Navigate to `Project_Code`:
   ```bash
   cd Project_Code
   ```
2. Copy `.env.example` to `.env` and adjust if needed:
   ```bash
   cp .env.example .env
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
5. Open the local URL shown in the terminal (typically `http://localhost:5173`).

Make sure the backend API in `server/` is running (default `http://localhost:5000/api`) or point `VITE_API_BASE_URL` to your deployed API.

## Environment Variables

Defined in `.env.example`:

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:5000/api` | Base URL for all backend API requests |

## Available Scripts

- `npm run dev` — Start the Vite development server with hot reload
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run Oxlint checks across the codebase
- `npm test` — Run Vitest + React Testing Library tests

## How It Talks to the API

- `src/api/client.js` creates an Axios instance using `import.meta.env.VITE_API_BASE_URL` (falling back to `http://localhost:5000/api`).
- Request interceptor attaches `Authorization: Bearer <token>` from `localStorage` (`tripforge_token`).
- Response interceptor unwraps `response.data.data` via `unwrap()` and redirects to `/login` on `401` responses for authenticated routes.
- Each feature module in `src/api/` (`authApi.js`, `tripsApi.js`, `itineraryApi.js`, `expensesApi.js`, `discussionApi.js`, `weatherApi.js`, etc.) calls the corresponding `/api/...` endpoints on the Express backend.

## Project Structure

```text
src/
  api/          # Axios client and feature API modules
  components/   # Shared UI components, MapView, WeatherCard, Modals, NotificationsPanel
  context/      # AuthContext and LanguageContext
  data/         # Bangladesh district metadata and translations
  pages/        # Landing, Login, Register, Dashboard, CreateTrip, Notifications, Profile, Settings, SharedTripPage
  pages/trip/   # TripWorkspaceLayout + Overview, Itinerary, Ideas, Polls, Expenses, Discussion, Packing, Members, Summary
  routes/       # ProtectedRoute
  styles/       # tokens.css, global.css, and print.css
  test/         # Vitest + React Testing Library setup and specs
  utils/        # Date helpers, formatters, expense calculator, itinerary reorder helper, theme helpers
```
