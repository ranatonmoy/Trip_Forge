# Contributor Audit: `ranatonmoy` (Mahmud Rana Tonmoy)

## A. Profile Summary

| Field | Value |
|---|---|
| **Primary Name** | `ranatonmoy` (Full name in seed data / mockDb: **Mahmud Rana Tonmoy**) |
| **Email Aliases Merged** | `ranatonmoy33@gmail.com` (human commits) and `175636385+ranatonmoy@users.noreply.github.com.` (automated agent-host checkpoint commits — note trailing period) |
| **GitHub Username** | `ranatonmoy` (evidenced by GitHub noreply address `175636385+ranatonmoy@users.noreply.github.com.`) |
| **Canonical `master` Commits** | **17** of 38 (44.7% — 15 non-merge, 2 merge commits) |
| **Superseded `be-core/*` Commits** | **11** of 26 (pre-rewrite equivalents of early `master` commits; 9 non-merge, 2 merges) |
| **Automated `refs/agents/*` Checkpoints** | **12** of 12 (bot/tool-generated snapshots across 2 agent sessions; excluded from human contribution metrics) |
| **Total Commits Across `--all`** | **40** of 76 (28 human across `master` + `be-core/*`, plus 12 automated agent checkpoints) |
| **Meaningful Lines Changed (`master`)** | **+17,506 / -1,498** (19,004 total changed; **58.9%** of canonical `master` meaningful churn) |
| **Raw Lines Changed (`master`)** | **+23,094 / -1,652** (includes `package-lock.json` and binary files) |
| **Surviving Meaningful Lines (`master` HEAD)** | **13,792** of 22,807 (**60.5%** via `git blame`) |
| **Unique Files Touched (`master`)** | **171** |
| **First / Last Commit (`master`)** | `2026-10-04 21:38:44 +0600` (`0cd8131`) → `2026-12-07 01:00:37 +0600` (`be48710`) |
| **Branches Worked On** | `master` (origin/master), `be-core/foundation` (unmerged local), `be-core/itinerary-reorder` (unmerged local) |
| **Pull Requests** | None visible in Git history (commits pushed/merged directly to `master`) |

### Identity & Alias Explanation
- `ranatonmoy <ranatonmoy33@gmail.com>` authored all 17 `master` commits and 11 `be-core/*` commits.
- `ranatonmoy <175636385+ranatonmoy@users.noreply.github.com.>` appears exclusively on 12 automated checkpoint commits under `refs/agents/bca53a3e-42c3-4f7b-86c5-58ed088c27fd/checkpoints/turn/{0..2}` and `refs/agents/78da6d5f-c646-405b-9c90-f12deacb1be8/checkpoints/turn/{0..3}`. They share the exact author name `ranatonmoy` and username `ranatonmoy`, and their timestamps (`2026-11-11` and `2026-11-19`–`2026-11-20`) align immediately with `ranatonmoy`'s `be-core/*` commits (`efb70c6`, `bb78288`, `cbb7281`). Per audit rules, these 12 commits are separated from human contribution counts.

### Activity Timeline (`master`)
- **Active Days**: 16 distinct days (`2026-10-04`, `10-08`, `10-10`, `10-16`, `10-18`, `10-20`, `10-23`, `10-24`, `10-26`, `11-08`, `11-27`, `11-30`, `12-03`, `12-04`, `12-06`, `12-07`).
- **Busiest Weeks**: `2026-W48` (Nov 30 – Dec 6: 5 commits, including Render/PostgreSQL deployment, animation polish, massive 76-file QA hardening `c3b66ba`, login cleanup, and README overhaul) and `2026-W42` (Oct 19 – Oct 25: 3 commits on backend cleanup and middleware refactoring).
- *Note on timestamps*: As documented in `01-project-timeline.md`, `master` commits prior to `2026-11-27` were backdated/rewritten from the original `be-core/*` timeline (which occurred Oct 13 – Nov 27).

---

## B. Detailed Work Breakdown

### 1. Project Setup, Configuration & Deployment
- **What was built**: Scaffolded the React 19 + Vite 8 + Oxlint frontend workspace (`Project_Code/`), configured root `.gitignore`, added Render auto-bootstrap (`bootstrapDatabase()`), multi-origin CORS configuration, dual `/health` and `/api/health` endpoints, Render Blueprint (`render.yaml`), and dual SQLite/PostgreSQL Knex configuration (`server/knexfile.js`).
- **Key files**: `Project_Code/package.json`, `Project_Code/vite.config.js`, `Project_Code/.oxlintrc.json`, `.gitignore`, `render.yaml`, `server/knexfile.js`, `server/src/config/env.js`, `server/src/config/bootstrap.js`, `server/src/server.js`.
- **Technical details**: `server/knexfile.js` detects `DATABASE_URL` or `DB_CLIENT=pg` to switch seamlessly between `better-sqlite3` (with `PRAGMA foreign_keys = ON` and auto directory creation) for local dev and `pg` (with automatic SSL detection for `.render.com` / `sslmode=require` and pool min 2 / max 10) for Render production. `bootstrapDatabase()` runs `db.migrate.latest()` on startup and auto-seeds if `users` is empty.
- **Why it matters**: Established the entire build toolchain and made the full-stack app deployable to Render + Vercel with zero manual DB provisioning.
- **Evidence**: `0cd8131`, `a04d420`, `8cecbee`, `9e49c9e`.

### 2. Frontend Architecture, Core Pages & UI Polish
- **What was built**: Built the entire initial TripForge React SPA in `1320885` (+12,036 meaningful lines across 86 files): design tokens (`tokens.css`) and global styles (`global.css`) supporting light/dark themes, React Router 7 routing (`App.jsx`, `ProtectedRoute.jsx`), `AuthContext`, all shared UI primitives (`Navbar`, `Sidebar`, `Card`, `Modal`, `EmptyState`, `ErrorState`, `Loader`, `Icons`, `TropicalVisuals`, `NotificationsPanel`, initial `MapView` and `WeatherCard`), all public/account pages (`LandingPage`, `LoginPage`, `RegisterPage`, `DashboardPage`, `CreateTripPage`, `NotificationsPage`, `ProfilePage`, `SettingsPage`), all 9 trip workspace pages (`TripWorkspaceLayout`, `TripOverviewPage`, `TripItineraryPage`, `TripIdeasPage`, `TripPollsPage`, `TripExpensesPage`, `TripDiscussionPage`, `TripPackingPage`, `TripMembersPage`, `TripSummaryPage`), client utilities (`dateUtils.js`, `expenseCalculator.js`, `formatters.js`, `theme.js`), and the initial mock API layer. Later refined animations/micro-interactions across 13 CSS files (`5fb1e30`), added `AppErrorBoundary`, `notificationPrefs.js`, and 38 frontend QA fixes (`c3b66ba`), and removed demo autofill credentials from `LoginPage.jsx` (`52f7dd7`).
- **Key files**: `Project_Code/src/App.jsx`, `Project_Code/src/context/AuthContext.jsx`, `Project_Code/src/pages/trip/*` (87% ownership), `Project_Code/src/utils/*` (100% ownership), `Project_Code/src/styles/global.css`.
- **Why it matters**: Created the complete product skeleton and core collaborative workspace that all subsequent features (Bangladesh map, i18n, real backend wiring, drag-and-drop, sharing, templates) built upon.
- **Evidence**: `1320885`, `5fb1e30`, `c3b66ba`, `52f7dd7`.

### 3. Backend Architecture, Middleware & Services
- **What was built**: Created the entire Express 5 backend from scratch (`00c9462`): JWT authentication (`authService.js`, `authController.js`, `authRoutes.js`, `middleware/auth.js`), trip CRUD (`tripService.js`, `tripController.js`, `tripRoutes.js`), member & join-request workflows (`memberService.js`), itinerary service (`itineraryService.js`), RBAC middleware (`tripMember.js`, `tripCreator.js`), Zod request validation (`validate.js`), centralized `errorHandler.js` / `ApiError`, money integer-paise utilities (`money.js`), `expenseCalculator.js`, and `notify.js`. Then refactored the middleware barrel and error handling (`0550d03`), extracted `memberRoutes`/`memberController` and `itineraryRoutes`/`itineraryController` out of `moduleRoutes.js` (`fd51866`), implemented transactional itinerary reordering (`4c6f0b7`), and performed a comprehensive security & QA hardening pass across all routes, controllers, and services (`c3b66ba`).
- **Key files**: `server/src/app.js`, `server/src/middleware/*` (100% ownership), `server/src/services/authService.js`, `server/src/services/tripService.js`, `server/src/services/memberService.js`, `server/src/services/itineraryService.js`, `server/src/utils/*` (100% ownership).
- **Technical details**: Monetary values are stored as integer paise (`bdToPaise`/`paiseToBd`) to prevent floating-point drift; `reorderByIds()` validates all activity IDs belong to the trip and updates `sort_order` + `day_number` inside a Knex transaction; `c3b66ba` added production JWT secret guards, CORS wildcard-with-credentials protection, `trust proxy`, `tripCreator` enforcement on trip sharing, poll-close ownership checks, timestamp normalization (`server/src/utils/dates.js`) for SQLite/PostgreSQL parity, and invite-code collision handling.
- **Why it matters**: Provided the entire backend foundation, security model, and production readiness.
- **Evidence**: `00c9462`, `0550d03`, `fd51866`, `4c6f0b7`, `c3b66ba`.

### 4. Database Schema, Migrations & Seed Data
- **What was built**: Authored 3 of the 4 Knex migrations: initial 19-table schema (`202611190001_create_tripforge.js`), itinerary `sort_order` column + composite index + backfill (`202611270002_ensure_activity_sort_order.js`), and suggestion review status (`202612040004_add_suggestion_review_status.js`). Expanded `server/seeds/001_tripforge.js` to 341 lines covering 7 demo users, 5 trips, memberships, join requests, itineraries, ideas, polls, expenses, discussions, packing items, and updates. Untracked the committed `server/data/tripforge.sqlite` binary (`a04d420`).
- **Key files**: `server/migrations/202611190001_create_tripforge.js`, `server/migrations/202611270002_ensure_activity_sort_order.js`, `server/migrations/202612040004_add_suggestion_review_status.js`, `server/seeds/001_tripforge.js`, `server/knexfile.js`.
- **Evidence**: `00c9462`, `a04d420`, `4c6f0b7`, `9e49c9e`, `c3b66ba`.

### 5. Third-Party Integrations (Weather Reliability)
- **What was built**: Hardened the weather service (`be48710`) originally created by `Tanvirul` (`5d47d31`). Added `fetchJsonWithRetry()`, MET Norway (`api.met.no/weatherapi/locationforecast/2.0/compact`) as a secondary weather provider fallback with symbol-code mapping (`describeMetSymbol()`), stale-cache fallback when both providers fail, `forceRefresh` query parameter (`?refresh=1`), local Bangladesh coordinate short-circuiting before remote geocoding, and updated `WeatherCard.jsx` / `weatherApi.js` to display provider attribution (`Open-Meteo` vs `MET Norway`) and stale-cache notices.
- **Key files**: `server/src/services/weatherService.js`, `server/src/controllers/weatherController.js`, `Project_Code/src/api/weatherApi.js`, `Project_Code/src/components/WeatherCard.jsx`.
- **Evidence**: `c3b66ba`, `be48710`.

### 6. Testing & Documentation
- **What was built**: Authored 100% of the repository's automated test suite in `server/tests/`: `expenseCalculator.test.js`, `voting.test.js`, `integration.test.js` (expanded from 29 to 191 lines in `c3b66ba` with isolated DB setup), and `weatherService.test.js` (177 lines testing retries, MET Norway fallback, stale cache, and `forceRefresh`). Also wrote `README.md`, `Project_Code/README.md`, `server/README.md`, `server/docs/CONNECT_FRONTEND.md`, `server/postman/TripForge.postman_collection.json`, and uploaded `Documents/TripForge_Project_Status.pdf`.
- **Evidence**: `00c9462`, `5f56ff5`, `c3b66ba`, `68f9bd1`, `be48710`.

---

## C. Commit-by-Commit Log

### C1. Canonical `master` Branch (17 commits)

| Hash | Date | Message | Files | Diff-Based Explanation |
|---|---|---|---|---|
| `0cd8131` | 2026-10-04 | Create react project | 15 | Scaffolded standard Vite + React 19 + Oxlint template inside `Project_Code/` (+518 meaningful lines). |
| `1320885` | 2026-10-08 | Implement TripForge frontend application and documentation | 86 | Built the entire initial TripForge React SPA: routing, AuthContext, 12 shared components, 8 top-level pages, 9 trip workspace pages, mockDb/API layer, theme tokens, utilities, and `Project_Code/README.md` + root `README.md` (+12,036 / -427 meaningful lines). |
| `5f56ff5` | 2026-10-10 | project status documentation | 1 | Added binary `Documents/TripForge_Project_Status.pdf`. |
| `efb337b` | 2026-10-16 | Merge branch 'master' of https://github.com/shadow-MJ/Trip_Forge | 0 | Clean merge commit integrating Joy's commits (`b4f1f9b`..`3cbbfd4`) with `5f56ff5`; no conflict resolution changes. |
| `00c9462` | 2026-10-18 | server | 40 | Added complete Express 5 + Knex + SQLite backend (`server/`): 19-table initial migration, seed data, auth/trip/member/itinerary services, `moduleRoutes.js` monolith, middleware, Postman collection, docs, and 3 initial Vitest test files (+1,224 meaningful lines; note: `server/node_modules/` was scrubbed from this rewritten commit). |
| `1e62a8a` | 2026-10-20 | Merge branch 'master' of https://github.com/shadow-MJ/Trip_Forge | 0 | Clean merge commit integrating Joy's i18n commit (`74ec683`) with `00c9462`; no conflict diff. |
| `a04d420` | 2026-10-23 | chore(server): untrack sqlite db, clean mysql leftovers, and update env config | 6 | Added root `.gitignore`, deleted tracked `server/data/tripforge.sqlite`, removed `mysql2` from `server/package.json` and `knexfile.js`, renamed `CLIENT_ORIGIN` to `CORS_ORIGIN` in `.env.example`, and expanded `server/seeds/001_tripforge.js` (+325/-38) with full demo data. |
| `0550d03` | 2026-10-24 | refactor(server): extract auth and trip-membership middleware scaffold | 6 | Added `middleware/index.js` barrel and `utils/response.js` (`ok()` helper); hardened `tripMember.js` with `try/catch` and missing-param check, `tripCreator.js` with null guard, and `validate.js`/`errorHandler.js` for Zod v4 `.issues` compatibility. |
| `fd51866` | 2026-10-26 | refactor(server): split auth, trips, members, and itinerary into routes and controllers | 6 | Extracted `memberController.js`, `memberRoutes.js`, `itineraryController.js`, and `itineraryRoutes.js` from `moduleRoutes.js`, mounted them in `app.js`, and adopted `middleware/index.js` and `ok()`. |
| `4c6f0b7` | 2026-11-08 | feat(itinerary): add sort_order migration and transactional reorder endpoint | 4 | Added `202611270002_ensure_activity_sort_order.js` migration (composite index + contiguous backfill), extended `reorderSchema` to accept `orderedIds` arrays, and implemented transactional `reorderByIds()` in `itineraryService.js` (+172/-27). |
| `8cecbee` | 2026-11-27 | chore(deploy): add Render sqlite auto-migrate/seed bootstrap, CORS config, and verify vitest | 4 | Created `server/src/config/bootstrap.js` (`bootstrapDatabase()`), wired startup in `server.js`, added comma-separated `CORS_ORIGIN` parsing in `env.js` and dynamic CORS callback + `/health` alias in `app.js`. |
| `9e49c9e` | 2026-11-30 | Add Render Blueprint and PostgreSQL support for dedicated DB and server | 8 | Added `render.yaml` Blueprint (PostgreSQL + Node web service), added `pg` dependency, updated `knexfile.js` for automatic `DATABASE_URL`/SSL detection, updated `bootstrap.js` to only `mkdirSync` for SQLite, and added `.vercel` to `Project_Code/.gitignore`. |
| `5fb1e30` | 2026-12-03 | Refine animations and micro-interactions | 13 | Added motion duration/easing tokens (`--ease-out-expo`, `--transition-spring`, etc.) to `tokens.css` and refined hover/active/modal/drawer keyframe transitions across 12 CSS files (+183/-34). |
| `c3b66ba` | 2026-12-04 | fix: resolve full-stack QA crashes, authz gaps, validation, and UI bugs | 76 | Major full-stack QA hardening (+1,928/-627 across 76 files): added `AppErrorBoundary`, `notificationPrefs.js`, `server/src/utils/dates.js` ISO timestamp normalizer, `202612040004_add_suggestion_review_status.js` migration, security/authz fixes (JWT guard, `tripCreator` on sharing, poll close ownership, payer validation), frontend bug fixes, and expanded `integration.test.js` (+187/-25). |
| `52f7dd7` | 2026-12-04 | Remove demo account autofill UI from login page | 2 | Removed hardcoded demo credential autofill buttons (`handleFillDemo`) and `.tf-auth-demo-*` CSS from `LoginPage.jsx` and `AuthPages.css` (-79 lines). |
| `68f9bd1` | 2026-12-06 | docs: update README.md to reflect full-stack TripForge project | 1 | Rewrote root `README.md` (+112/-4) documenting full-stack features, tech stack, repository tree, local setup, scripts, and Render/Vercel deployment. |
| `be48710` | 2026-12-07 | Fix weather forecast reliability with retries, MET Norway fallback, and stale cache | 5 | Overhauled `weatherService.js` (+268/-89) with `fetchJsonWithRetry`, MET Norway fallback provider, stale-cache fallback, `forceRefresh` support, frontend refresh/attribution wiring, and 177-line `weatherService.test.js`. |

### C2. Superseded `be-core/*` Local Branch Commits (11 commits — Pre-Rewrite History)

All 11 commits below exist on the unmerged local branches `be-core/foundation` and `be-core/itinerary-reorder` and represent the original pre-rewrite history corresponding to `master` commits above (verified by Git tree hashes and `patch-id`):

| Hash | Date | Message | Files | Relationship to `master` |
|---|---|---|---|---|
| `7cc169b` | 2026-10-13 | Create react project | 15 | Original Vite scaffold placed inside `Trip_Forge/` subfolder (squashed with `1f8c4cf` into `0cd8131`). |
| `1f8c4cf` | 2026-10-13 | `-_-` | 16 | Moved `Trip_Forge/*` into `Project_Code/` and deleted placeholder `Project_Code/n`. Identical tree to `0cd8131`. |
| `efb70c6` | 2026-11-10 | Implement TripForge frontend application and documentation | 86 | Identical tree and patch-id to `1320885` (backdated on `master` to Oct 8). |
| `bb78288` | 2026-11-19 | project status documentation | 1 | Identical tree and patch-id to `5f56ff5` (backdated to Oct 10). |
| `26f1795` | 2026-11-19 | Merge branch 'master' of https://github.com/shadow-MJ/Trip_Forge | 0 | Identical tree to `efb337b` (backdated to Oct 16). |
| `cbb7281` | 2026-11-20 | server | 5,230 | Pre-scrub equivalent of `00c9462` — accidentally committed `server/node_modules/` (+1,094,796 raw lines, 5,190 extra files). |
| `22aef94` | 2026-11-20 | Merge branch 'master' of https://github.com/shadow-MJ/Trip_Forge | 0 | Pre-scrub equivalent of `1e62a8a`. |
| `79692df` | 2026-11-27 | chore(server): untrack sqlite db, clean mysql leftovers, and update env config | 6 | Identical tree and patch-id to `a04d420` (backdated to Oct 23). |
| `f7c26ac` | 2026-11-27 | refactor(server): extract auth and trip-membership middleware scaffold | 6 | Identical tree and patch-id to `0550d03` (backdated to Oct 24). |
| `009fb0a` | 2026-11-27 | refactor(server): split auth, trips, members, and itinerary into routes and controllers | 6 | Tip of `be-core/foundation`. Identical tree and patch-id to `fd51866` (backdated to Oct 26). |
| `30924ab` | 2026-11-27 | feat(itinerary): add sort_order migration and transactional reorder endpoint | 4 | Tip of `be-core/itinerary-reorder`. Identical patch-id to `4c6f0b7` (backdated to Nov 8). |

### C3. Automated Agent-Host Checkpoint Commits (12 commits — Non-Human / Tool-Generated)

These 12 commits sit under hidden `refs/agents/*` refs and were created automatically by an AI coding agent harness under `ranatonmoy <175636385+ranatonmoy@users.noreply.github.com.>`:

| Hash | Date | Ref / Message | Files | What Happened |
|---|---|---|---|---|
| `8eecaaa` | 2026-11-11 | `bca53a3e... - baseline checkpoint` | 85 | Baseline snapshot of repo state after `efb70c6`. |
| `bbe6001` | 2026-11-11 | `bca53a3e... - turn 1 start` | 0 | Empty turn-start checkpoint. |
| `c7ddbb0` | 2026-11-11 | `bca53a3e... - turn 1` | 0 | Empty turn-end checkpoint. |
| `0077f10` | 2026-11-11 | `bca53a3e... - turn 2 start` | 0 | Empty turn-start checkpoint. |
| `01875d7` | 2026-11-11 | `bca53a3e... - turn 2` | 1 | Snapshot capturing `Documents/TripForge_Project_Status.pdf`. |
| `efaf4a9` | 2026-11-19 | `78da6d5f... - baseline checkpoint` | 93 | Baseline snapshot of repo state after `26f1795`. |
| `b99d215` | 2026-11-19 | `78da6d5f... - turn 1 start` | 0 | Empty turn-start checkpoint. |
| `3117467` | 2026-11-19 | `78da6d5f... - turn 1` | 5,230 | Snapshot capturing generation of `server/` (including `server/node_modules/`). |
| `134be3e` | 2026-11-19 | `78da6d5f... - turn 2 start` | 0 | Empty turn-start checkpoint. |
| `8d77dbb` | 2026-11-19 | `78da6d5f... - turn 2` | 0 | Empty turn-end checkpoint. |
| `e60c7d1` | 2026-11-20 | `78da6d5f... - turn 3 start` | 0 | Empty turn-start checkpoint. |
| `bb12e10` | 2026-11-20 | `78da6d5f... - turn 3` | 0 | Empty turn-end checkpoint. |

---

## D. Quality and Contribution Assessment

- **Contribution Types**: Primary full-stack architect — led project scaffolding, initial frontend SPA, complete backend + DB schema, deployment infrastructure (Render/PostgreSQL), automated testing, documentation, and final QA hardening.
- **Code Quality Observations**:
  - *Strengths*: Clean separation of concerns in backend services (`authService`, `tripService`, `memberService`, `itineraryService`), integer-paise money handling (`server/src/utils/money.js`), transactional DB writes (`withTransaction`), thorough Zod validation, and defensive error handling (`ApiError`, `AppErrorBoundary`, `weatherService.js` retry + fallback + stale cache).
  - *Areas for improvement*: Early `moduleRoutes.js` (in `00c9462`) was written in heavily compressed, single-line minified-style JavaScript before being refactored in `fd51866` and `c832416`. Also `c3b66ba` bundled 76 files of unrelated frontend and backend fixes into a single mega-commit.
- **Commit Habits**: Mix of very large milestone commits (`1320885` at +12,036 lines, `00c9462` at +1,224 lines, `c3b66ba` at 76 files) and crisp, conventional-commit-style atomic commits (`a04d420`, `0550d03`, `fd51866`, `4c6f0b7`, `8cecbee`, `68f9bd1`). Early pre-rewrite commit messages included vague labels (`server`, `-_-`), later maturing to detailed Conventional Commits with bulleted bodies (`c3b66ba`).
- **Notable Bugs Fixed / Introduced**:
  - *Introduced*: Committed `server/node_modules/` (5,190 files) in original `cbb7281` and tracked `server/data/tripforge.sqlite` in `00c9462`; left default dev JWT secret without production guard and minor SQLite/PostgreSQL timestamp incompatibilities until `c3b66ba`.
  - *Fixed*: Resolved white-screen crashes on `/profile`, `/members`, and `/dashboard` caused by timestamp formatting, closed multiple authorization gaps (public sharing, poll closing, expense validation), and eliminated single-provider weather outages (`be48710`).
- **Evidence of Generated / AI-Assisted Code**:
  - `0cd8131` is standard Vite scaffolding (`create-vite`).
  - The presence of `refs/agents/78da6d5f-c646-405b-9c90-f12deacb1be8/checkpoints/turn/1` (`3117467`), which created the exact 5,230-file `server/` directory one minute before `cbb7281` (`server`), is direct repository evidence that the initial `server/` backend in `cbb7281` / `00c9462` was generated with an AI coding agent session. Similarly, `1320885` (+12,036 lines across 86 files in a single commit) and `c3b66ba` (76 files in one commit) exhibit bulk-generation/batch-commit patterns, though no `refs/agents/*` ref exists specifically for `1320885` or `c3b66ba`.
