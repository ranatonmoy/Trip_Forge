# Contributor Audit: `Tanvirul`

## A. Profile Summary

| Field | Value |
|---|---|
| **Primary Name** | `Tanvirul` |
| **Email Aliases** | `tanvirul241-35-277@diu.edu.bd` (Daffodil International University student email; single consistent identity) |
| **GitHub Username** | Unclear from history (only university email appears in Git metadata) |
| **Canonical `master` Commits** | **4** of 38 (**10.5%** — all 4 non-merge) |
| **Superseded `be-core/*` Commits** | **0** |
| **Total Commits Across `--all`** | **4** of 76 |
| **Meaningful Lines Changed (`master`)** | **+1,719 / -144** (1,863 total changed; **5.8%** of canonical `master` meaningful churn) |
| **Raw Lines Changed (`master`)** | **+1,719 / -144** (100% meaningful — zero lockfile/binary bloat) |
| **Surviving Meaningful Lines (`master` HEAD)** | **1,452** of 22,807 (**6.4%** via `git blame`) |
| **Unique Files Touched (`master`)** | **26** |
| **First / Last Commit (`master`)** | `2026-10-27 21:19:33 +0600` (`c832416`) → `2026-11-17 21:36:48 +0600` (`5de0f80`) |
| **Branches Worked On** | `master` (origin/master) only |
| **Pull Requests** | None visible in Git history (commits pushed directly to `master`) |

### Identity & Alias Explanation
- All 4 commits use `Tanvirul <tanvirul241-35-277@diu.edu.bd>`. No duplicate aliases exist.

### Activity Timeline (`master`)
- **Active Days**: 4 distinct days (`2026-10-27`, `2026-10-31`, `2026-11-14`, `2026-11-17`).
- **Busiest Weeks**: `2026-W43` (Oct 26 – Nov 1: 2 commits — retiring `moduleRoutes.js` and redesigning the Open-Meteo weather service), followed by 1 commit each in `2026-W45` and `2026-W46`.

---

## B. Detailed Work Breakdown

### 1. Backend Modularization & Core Feature Controllers
- **What was built**: Completed the backend modularization started by `ranatonmoy` (`fd51866`) by extracting all 8 remaining domain modules out of the monolithic `server/src/routes/moduleRoutes.js` into dedicated route/controller pairs and deleting `moduleRoutes.js` (`c832416`).
- **Key files**:
  - Controllers: `discussionController.js`, `expenseController.js`, `ideaController.js`, `notificationController.js`, `packingController.js`, `pollController.js`, `summaryController.js`, `weatherController.js` (plus later `shareController.js` and `templateController.js`).
  - Routes: `discussionRoutes.js`, `expenseRoutes.js`, `ideaRoutes.js`, `notificationRoutes.js`, `packingRoutes.js`, `pollRoutes.js`, `summaryRoutes.js`, `weatherRoutes.js` (plus `shareRoutes.js`, `templateRoutes.js`).
  - Wiring: `server/src/app.js`.
- **Technical details**: Decompressed and expanded the minified inline handlers from `moduleRoutes.js` into readable, Zod-validated Express 5 route modules using the shared `auth`, `tripMember`, `validate`, and `ok()` utilities. Uses `withTransaction()` for multi-table expense creation/updates.
- **Why it matters**: Retired the hardest-to-maintain file in the backend (`moduleRoutes.js`), leaving a clean 1-route/1-controller-per-domain architecture. Owns **71%** of surviving lines in `server/src/controllers/` and **47%** of `server/src/routes/`.
- **Evidence**: `c832416`.

### 2. Third-Party Weather Integration (Open-Meteo + DB Cache)
- **What was built**: Replaced the unconfigured OpenWeather stub (which required an API key) with a keyless, live 5-day forecast service powered by Open-Meteo (`api.open-meteo.com/v1/forecast` and `geocoding-api.open-meteo.com/v1/search`) backed by a 45-minute `weather_cache` database table (`5d47d31`).
- **Key files**: `server/src/services/weatherService.js` (+198 lines), `server/src/controllers/weatherController.js`.
- **Technical details**: Built `describeWeatherCode()` (WMO weather code mapping to human condition + icon), `BANGLADESH_COORDS` fallback lookup for 15 major Bangladesh destinations, `resolveCoordinates()`, and `fetchWeatherForDestination()` returning normalized current conditions and a 5-day `outlook` array.
- **Why it matters**: Unlocked real live weather forecasts out of the box without requiring paid API keys (later hardened with retries and MET Norway fallback by `ranatonmoy` in `be48710`).
- **Evidence**: `5d47d31`.

### 3. Public Read-Only Trip Sharing (Backend + Migration)
- **What was built**: Added database schema support and REST endpoints for public read-only trip sharing (`c3f63c8`).
- **Key files**: `server/migrations/202611270003_add_trip_sharing.js`, `server/src/controllers/shareController.js`, `server/src/routes/shareRoutes.js`, `server/src/services/tripService.js`, `server/src/app.js`.
- **Technical details**: Added nullable unique `share_token` and boolean `is_public` columns to `trips`, exposed `PATCH /api/trips/:tripId/share` (generating 128-bit `crypto.randomBytes(16).toString('hex')` tokens and toggling visibility) and unauthenticated `GET /api/shared/:token` returning sanitized trip details, itinerary, aggregate expense/packing totals, member names/roles (excluding private emails/settlements), and live weather.
- **Why it matters**: Enabled the public shareable itinerary feature consumed by Joy's `SharedTripPage.jsx` (`e9636d3`).
- **Evidence**: `c3f63c8`.

### 4. Starter Bangladesh Trip Templates & One-Click Clone API
- **What was built**: Created the backend catalog of curated 3-day Bangladesh trip templates (Cox's Bazar, Sylhet, Sajek Valley) and a transactional cloning endpoint (`5de0f80`).
- **Key files**: `server/src/data/tripTemplates.js` (221 lines, 100% ownership), `server/src/controllers/templateController.js` (138 lines), `server/src/routes/templateRoutes.js`, `server/src/app.js`.
- **Technical details**: `GET /api/templates` serves lightweight template summaries; `POST /api/templates/:templateId/clone` executes a single `withTransaction()` block that inserts the new `trips` row, adds the caller as `Trip Creator`, creates `itinerary_days`, `activities` (with sequential `sort_order`), `packing_items`, an initial `discussion_posts` starter tip, and a `trip_updates` log entry, then returns `enrichTrip()`.
- **Why it matters**: Powered the one-click template onboarding flow on the Dashboard (`6cc818a`).
- **Evidence**: `5de0f80`.

---

## C. Commit-by-Commit Log

### Canonical `master` Branch (4 commits — 100% of Tanvirul's commits across `--all`)

| Hash | Date | Message | Files | Diff-Based Explanation |
|---|---|---|---|---|
| `c832416` | 2026-10-27 | refactor(server): extract remaining moduleRoutes endpoints and retire monolith | 18 | Extracted 8 controller/route pairs (`discussion`, `expense`, `idea`, `notification`, `packing`, `poll`, `summary`, `weather`) from `moduleRoutes.js`, mounted all 8 in `server/src/app.js`, and deleted `moduleRoutes.js` (+988/-102). |
| `5d47d31` | 2026-10-31 | feat(weather): redesign weather endpoint and cache with 5-day Open-Meteo outlook | 2 | Created `server/src/services/weatherService.js` (+198) implementing Open-Meteo geocoding, 5-day forecast normalization, WMO weather code mapping, Bangladesh fallback coordinates, and 45-minute `weather_cache` upsert; simplified `weatherController.js` to delegate to the service (+206/-42). |
| `c3f63c8` | 2026-11-14 | feat(sharing): add share_token migration, toggle endpoint, and public shared trip route | 5 | Added `202611270003_add_trip_sharing.js` migration (`share_token`, `is_public`), `shareController.js` (`updateShareSettings`, `getPublicSharedTrip`), `shareRoutes.js`, mounted in `app.js`, and exposed `isPublic`/`shareToken` in `tripService.safeTrip()` (+154/-0). |
| `5de0f80` | 2026-11-17 | feat(templates): add starter Bangladesh trip templates and clone endpoint | 4 | Added `server/src/data/tripTemplates.js` (3 curated Bangladesh templates with activities, packing lists, and tips), `templateController.js` (`listTemplates`, transactional `cloneTemplate`), `templateRoutes.js`, and mounted in `app.js` (+371/-0). |

---

## D. Quality and Contribution Assessment

- **Contribution Types**: Focused backend feature & refactoring engineer — 100% of contributions are in `server/` (zero frontend, test, or documentation commits).
- **Code Quality Observations**:
  - *Strengths*: Very clean, readable, well-structured Express controllers and services; consistent Conventional Commit messages; proper use of Knex transactions (`withTransaction`) for multi-table writes (`expenseController.js`, `templateController.js`); good privacy hygiene in `getPublicSharedTrip` (omits private member emails and individual expense settlements).
  - *Areas for improvement*:
    1. **N+1 database queries**: `discussionController.js` (`shapePost`) and `expenseController.js` (`list`) perform per-row `db('users')` and child-table lookups inside `for`/`Promise.all` loops rather than SQL joins or batch `whereIn` queries.
    2. **No tests added**: None of the 4 backend commits included Vitest unit or integration tests for the extracted controllers, weather service, sharing endpoints, or template cloning.
    3. **Minor authorization/validation gaps fixed later in `c3b66ba`**: `shareRoutes.js` (`c3f63c8`) allowed any `tripMember` (not just `tripCreator`) to toggle/regenerate public share links; `templateRoutes.js` (`5de0f80`) lacked Zod validation on `POST /templates/:templateId/clone` body; `weatherService.js` (`5d47d31`) keyed `weather_cache` by raw destination string (ignoring coordinates) and had no retry or fallback provider.
- **Commit Habits**: Excellent atomicity and signal-to-noise ratio — 4 focused, self-contained commits with clear Conventional Commit titles (`refactor(server):`, `feat(weather):`, `feat(sharing):`, `feat(templates):`), zero noise commits, and zero non-meaningful file bloat.
- **Large Data / Generated Code**: `server/src/data/tripTemplates.js` (221 lines) is structured static template data (~12.9% of Tanvirul's additions); no evidence of automated bot commits.
