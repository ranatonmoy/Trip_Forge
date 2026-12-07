# 99. Project Risks, Gaps & Technical Debt

Every finding below is backed by direct inspection of the Git history and tracked files on `master` (`be48710`).

---

## 1. Testing & CI/CD Gaps (High Risk)

- **Zero CI/CD Automation**: There is no `.github/workflows/` directory or other CI configuration in the repository. Neither `oxlint`, `vite build`, nor `vitest` runs automatically on push.
- **Zero Frontend Tests**: `Project_Code/` has no test runner, no `test` script in `Project_Code/package.json`, and zero unit, component, or end-to-end tests covering the 20+ React pages, drag-and-drop itinerary reordering, expense split UI, or auth flow.
- **Single-Contributor Backend Test Suite**: All 4 backend test files (`server/tests/expenseCalculator.test.js`, `voting.test.js`, `integration.test.js`, `weatherService.test.js` — 394 lines total) were authored 100% by `ranatonmoy`. Neither `Joy` nor `Tanvirul` contributed automated tests.

## 2. Single-Contributor ("Bus Factor = 1") Modules (High Risk)

| Area / Module | Sole / Dominant Owner | Risk |
|---|---|---|
| **Deployment & DB Infrastructure** (`render.yaml`, `server/knexfile.js`, `server/src/config/bootstrap.js`, `server/seeds/`) | `ranatonmoy` (100%) | Only one contributor has touched PostgreSQL/Render provisioning and seeding. |
| **Backend Auth, Middleware & Security** (`server/src/middleware/*`, `authService.js`, `server/tests/`) | `ranatonmoy` (100%) | Security hardening and test maintenance rely entirely on one person. |
| **Bangladesh District Explorer & Dataset** (`bangladeshDistricts.js` 1,985 lines, `BangladeshMapPage.jsx` 99%, `BangladeshInteractiveMap.jsx`) | `Joy` (99–100%) | Large custom map pin/coordinate dataset maintained solely by `Joy`. |
| **Bilingual i18n** (`LanguageContext.jsx` 100%, `translations.js` 94%) | `Joy` (94–100%) | New UI strings added by other contributors risk missing Bangla translations. |
| **Starter Trip Templates Data** (`server/src/data/tripTemplates.js` 221 lines) & **Domain Controllers** (`server/src/controllers/*` 71%) | `Tanvirul` (71–100%) | Core domain controller logic is concentrated in `Tanvirul`'s 4 commits. |
| **Core Trip Workspace Pages** (`TripExpensesPage`, `TripIdeasPage`, `TripPollsPage`, `TripSummaryPage`) | `ranatonmoy` (100%) | Four of the nine trip workspace pages have only one author. |

## 3. Repository Hygiene & Git History Risks (Medium Risk)

- **Abandoned Unmerged Local Branches**: Local branches `be-core/foundation` (`009fb0a`) and `be-core/itinerary-reorder` (`30924ab`) sit on a disconnected pre-rewrite DAG (26 commits) that still contains 5,190 committed `server/node_modules/` files in `cbb7281`. Because all their code changes are already present on `master` (verified via tree/patch-id), these branches are dead weight and risk accidental re-pushing of `node_modules/`.
- **Hidden Agent Checkpoint Refs**: 12 automated commits remain under `refs/agents/bca53a3e-...` and `refs/agents/78da6d5f-...` (the latter also holding 5,190 `server/node_modules/` files in `3117467`), inflating local `.git` object size.
- **No Pull Request / Branch Protection Process**: All 38 commits on `master` were committed directly with no PR review trail. Earlier security gaps (e.g., `shareRoutes.js` allowing non-creators to toggle public sharing in `c3f63c8`, or missing Zod validation on `/templates/:templateId/clone` in `5de0f80`) reached `master` undetected until `c3b66ba`.

## 4. Code Quality, Performance & Dead-Asset Issues (Medium Risk)

- **N+1 Database Queries in Controllers**: Multiple controllers extracted in `c832416` execute database queries inside loops rather than SQL `JOIN`s or batched `whereIn` queries — notably `server/src/controllers/discussionController.js` (`shapePost` queries `users` and `trip_members` per post AND per reply) and `server/src/controllers/expenseController.js` (`list` queries `users` and `expense_participants` per expense row). Under PostgreSQL network latency on Render, this will degrade performance on active trips.
- **Inconsistent Backend Architecture**: `auth`, `trips`, `members`, `itinerary`, and `weather` use a controller → service (`server/src/services/`) layer, while 9 other controllers (`discussion`, `expense`, `idea`, `notification`, `packing`, `poll`, `summary`, `share`, `template`) query `db(...)` directly in the controller. Additionally, `server/src/models/baseModel.js` is only imported by `authService.js` while every other file queries Knex `db('table')` directly.
- **Duplicate Binary Asset**: `3cbbfd4` committed identical copies of `bangladesh-districts-map.jpg` (blob `8de31a2`) to both `Project_Code/public/bangladesh-districts-map.jpg` and `Project_Code/src/assets/bangladesh-districts-map.jpg`. `BangladeshInteractiveMap.jsx` only imports `../assets/bangladesh-districts-map.jpg`, leaving the `public/` copy unused and redundantly copied into `dist/`.
- **Hardcoded Personal Credentials in Seed Data & Sub-README**: Although `52f7dd7` removed the demo autofill UI from `LoginPage.jsx`, `server/seeds/001_tripforge.js` (auto-run on empty DBs by `bootstrapDatabase()`) still seeds real contributor email addresses (`bijoyhasan1612@gmail.com` / `@1111111`, `ranatonmoy33@gmail.com` / `tonmoy1234`) with weak passwords.

## 5. Stale Documentation (Low–Medium Risk)

- **`Project_Code/README.md`**: Still claims *"All API calls in `src/api/` currently return in-memory mock data with `TODO` comments"* and lists demo credentials, even though `mockDb.js` was deleted in `9fece5d` and login autofill was removed in `52f7dd7`.
- **`server/README.md`**: Still documents `DB_CLIENT=mysql2`, `DB_HOST`/`DB_PORT`, `WEATHER_API_KEY`, and `CLIENT_ORIGIN`, even though MySQL support was removed in `a04d420`, PostgreSQL (`DATABASE_URL`) was added in `9e49c9e`, CORS was renamed to `CORS_ORIGIN`, and OpenWeather was replaced by Open-Meteo + MET Norway (`5d47d31`, `be48710`).
