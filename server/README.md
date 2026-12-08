# TripForge Backend

Express 5 REST API for the TripForge frontend. The API is served at `http://localhost:5000/api` (with health checks at `/health` and `/api/health`).

## Setup

```bash
cd server
cp .env.example .env
npm install
npm run migrate
npm run seed
npm run dev
```

SQLite (`./data/tripforge.sqlite`) is used by default when `DATABASE_URL` is unset. In non-production environments, `bootstrapDatabase()` also runs migrations and seeds an empty database automatically on startup. Set `SEED_DEMO_PASSWORD` in `.env` if you want a known password for the fake `.test` demo accounts created by `001_tripforge.js`; otherwise, a random password is generated per seed run.

## Scripts

| Script | Command |
|---|---|
| `dev` | `nodemon src/server.js` |
| `start` | `node src/server.js` |
| `migrate` | Apply pending Knex migrations |
| `seed` | Run Knex seed data |
| `test` | Run Vitest unit and integration tests |

## Environment Variables

Verified against `src/config/env.js` and `.env.example`:

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `5000` | HTTP port |
| `NODE_ENV` | unset (`development`) | Set to `production` to enforce a strong `JWT_SECRET` and disable auto-seeding unless `SEED_ON_BOOT=true` |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated list of allowed CORS origins |
| `JWT_SECRET` | dev-only fallback | JWT signing secret (required in production) |
| `JWT_EXPIRES_IN` | `1d` | JWT expiration lifetime |
| `DB_FILENAME` | `./data/tripforge.sqlite` | SQLite database file path (when `DATABASE_URL` is unset) |
| `DATABASE_URL` | unset | PostgreSQL connection string (used automatically when set, e.g. on Render) |
| `SEED_ON_BOOT` | `false` | Set to `true` to allow auto-seeding an empty database when `NODE_ENV=production` |
| `SEED_DEMO_PASSWORD` | random per run | Optional password used for seeded demo accounts in `seeds/001_tripforge.js` |

Switch to PostgreSQL by setting `DATABASE_URL` (for example on Render). No application code changes are required.

## Weather Integration

Live weather forecasts in `src/services/weatherService.js` use **Open-Meteo** as the primary provider with **MET Norway** (`api.met.no`) as the fallback provider, backed by database caching (`weather_cache`). No weather API key is required.

## Response Format

Success:
```json
{ "success": true, "data": {} }
```

Error:
```json
{ "success": false, "message": "Error text", "code": "VALIDATION_ERROR" }
```

Authenticated endpoints require `Authorization: Bearer <JWT>`.

## Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health`, `/api/health` | Health check |
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| PATCH | `/api/auth/profile` | Update profile |
| GET | `/api/trips` | My trips |
| POST | `/api/trips` | Create trip |
| GET | `/api/trips/:tripId` | Trip detail |
| PATCH | `/api/trips/:tripId` | Update trip (creator) |
| DELETE | `/api/trips/:tripId` | Delete trip (creator) |
| POST | `/api/trips/join-request` | Join by invite code |
| GET | `/api/users/me/join-requests` | My join requests |
| DELETE | `/api/users/me/join-requests/:requestId` | Cancel pending request |
| GET | `/api/trips/:tripId/updates` | Recent trip updates |
| GET | `/api/trips/:tripId/members` | Members |
| GET | `/api/trips/:tripId/join-requests` | Pending requests (creator) |
| POST | `/api/trips/:tripId/join-requests/:requestId/approve` | Approve (creator) |
| POST | `/api/trips/:tripId/join-requests/:requestId/reject` | Reject (creator) |
| POST | `/api/trips/:tripId/invite-code` | Generate/regenerate code (creator) |
| DELETE | `/api/trips/:tripId/members/:memberId` | Remove member (creator) |
| POST | `/api/trips/:tripId/leave` | Leave trip |
| GET | `/api/trips/:tripId/itinerary` | Itinerary |
| POST | `/api/trips/:tripId/itinerary` | Add activity |
| PATCH | `/api/trips/:tripId/itinerary/reorder` | Reorder activity |
| PATCH | `/api/trips/:tripId/itinerary/:activityId` | Edit activity (owner/creator) |
| DELETE | `/api/trips/:tripId/itinerary/:activityId` | Delete activity (owner/creator) |
| GET | `/api/trips/:tripId/ideas` | Ideas |
| POST | `/api/trips/:tripId/ideas` | Suggest idea |
| POST | `/api/trips/:tripId/ideas/:ideaId/vote` | Vote / toggle / change idea vote |
| PATCH | `/api/trips/:tripId/ideas/:ideaId` | Mark added to itinerary |
| PATCH | `/api/trips/:tripId/ideas/:ideaId/status` | Set accepted/rejected/pending status |
| GET | `/api/trips/:tripId/polls` | Polls |
| POST | `/api/trips/:tripId/polls` | Create poll |
| POST | `/api/trips/:tripId/polls/:pollId/vote` | Vote once |
| PATCH | `/api/trips/:tripId/polls/:pollId/close` | Close poll |
| GET | `/api/trips/:tripId/expenses` | Expenses |
| POST | `/api/trips/:tripId/expenses` | Add expense |
| PATCH | `/api/trips/:tripId/expenses/:expenseId` | Edit expense (payer/creator) |
| DELETE | `/api/trips/:tripId/expenses/:expenseId` | Delete expense (payer/creator) |
| GET | `/api/trips/:tripId/packing` | Packing items |
| POST | `/api/trips/:tripId/packing` | Add item |
| PATCH | `/api/trips/:tripId/packing/:itemId/toggle` | Toggle packed |
| PATCH | `/api/trips/:tripId/packing/:itemId` | Assign item |
| DELETE | `/api/trips/:tripId/packing/:itemId` | Delete item |
| GET | `/api/trips/:tripId/discussion` | Discussion posts |
| POST | `/api/trips/:tripId/discussion` | Create post |
| POST | `/api/trips/:tripId/discussion/:postId/replies` | Reply |
| GET | `/api/notifications` | Notifications |
| GET | `/api/notifications/unread-count` | Unread count |
| PATCH | `/api/notifications/:notificationId/read` | Mark one read |
| PATCH | `/api/notifications/read-all` | Mark all read |
| GET | `/api/trips/:tripId/weather` | Weather forecast (Open-Meteo + MET Norway with cache) |
| GET | `/api/trips/:tripId/summary` | Read-only combined summary |
| GET | `/api/shared/:token` | Public read-only shared trip view |
| PATCH | `/api/trips/:tripId/share` | Update public share settings (creator) |
| GET | `/api/templates` | Trip templates |
| POST | `/api/templates/:templateId/clone` | Clone a trip template |

## Notes

- BDT amounts are returned as decimal numbers and stored in paise (`amount_paise`).
- Pending join requests are stored in `join_requests`; approved requests become `trip_members` rows.
- Polls allow one vote per member; repeat vote requests return `409`.
- Poll/idea status strings are normalized to `open`/`closed` and `accepted`/`rejected`/`pending` at API boundaries.
