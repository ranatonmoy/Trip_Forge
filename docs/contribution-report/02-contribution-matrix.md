# 02. Contribution Matrix, Ownership Map & Collaboration Patterns

## 1. Contribution Matrix: Contributors vs. Application Areas (`master`)

Measured by **meaningful lines changed (`additions + deletions`)** on canonical `master`, excluding lockfiles (`package-lock.json`), vendored dependencies (`node_modules/`), and binary/media files (`.sqlite`, `.pdf`, `.png`, `.jpg`, `.svg`).

| Application Area | Total Meaningful Churn | `ranatonmoy` | `Joy` | `Tanvirul` | Primary Owner(s) |
|---|---:|---:|---:|---:|---|
| **Frontend UI & Pages** (`Project_Code/src/` excl. `api/`, maps/weather) | 19,788 | 11,766 *(59.5%)* | 8,022 *(40.5%)* | 0 *(0.0%)* | `ranatonmoy` (core workspace) & `Joy` (map, i18n, theme, sharing, templates) |
| **Frontend API & State Layer** (`Project_Code/src/api/`) | 4,477 | 1,690 *(37.7%)* | 2,787 *(62.3%)* | 0 *(0.0%)* | `Joy` (live REST wiring & mock removal) |
| **Backend API & Services** (`server/src/` excl. weather/bootstrap) | 4,203 | 2,660 *(63.3%)* | 0 *(0.0%)* | 1,543 *(36.7%)* | `ranatonmoy` (core services/middleware) & `Tanvirul` (domain controllers/templates/sharing) |
| **Third-Party Integrations** (Maps & Weather, FE + BE) | 1,810 | 993 *(54.9%)* | 517 *(28.6%)* | 300 *(16.6%)* | Shared (`Tanvirul` initial Open-Meteo, `Joy` Google Maps & WeatherCard UI, `ranatonmoy` MET Norway & retries) |
| **Database & Migrations** (`migrations/`, `seeds/`, `knexfile.js`, `bootstrap.js`) | 797 | 777 *(97.5%)* | 0 *(0.0%)* | 20 *(2.5%)* | `ranatonmoy` |
| **Docs & Deliverables** (`README.md`, `server/docs/`, `postman/`, `Documents/`) | 507 | 502 *(99.0%)* | 5 *(1.0%)* *(+2 PDFs)* | 0 *(0.0%)* | `ranatonmoy` (markdown/API docs) & `Joy` (proposal/presentation PDFs) |
| **Testing** (`server/tests/`) | 444 | 444 *(100.0%)* | 0 *(0.0%)* | 0 *(0.0%)* | `ranatonmoy` |
| **Setup, Config & Deployment** (`package.json`, `render.yaml`, `vercel.json`, `.gitignore`) | 243 | 172 *(70.8%)* | 71 *(29.2%)* | 0 *(0.0%)* | `ranatonmoy` (Render/PG/Vite) & `Joy` (Vercel/`.gitignore`) |
| **Total (`master`)** | **32,269** | **19,004 *(58.9%)*** | **11,402 *(35.3%)*** | **1,863 *(5.8%)*** | |

---

## 2. Percentage Contribution Summary (`master`)

| Metric | `ranatonmoy` | `Joy` | `Tanvirul` | Total |
|---|---:|---:|---:|---:|
| **Commits (`master`, incl. 2 merges)** | 17 (44.7%) | 17 (44.7%) | 4 (10.5%) | 38 |
| **Non-Merge Commits (`master`)** | 15 (41.7%) | 17 (47.2%) | 4 (11.1%) | 36 |
| **Meaningful Lines Added (`master`)** | 17,506 (63.6%) | 8,313 (30.2%) | 1,719 (6.2%) | 27,538 |
| **Meaningful Lines Changed (`master`)** | 19,004 (58.9%) | 11,402 (35.3%) | 1,863 (5.8%) | 32,269 |
| **Surviving Meaningful Lines (`master` HEAD via `git blame`)** | 13,792 (60.5%) | 7,563 (33.2%) | 1,452 (6.4%) | 22,807 |

*(Excluded from line counts: `Project_Code/package-lock.json`, `server/package-lock.json`, `server/node_modules/` in pre-rewrite history, `.sqlite`, `.pdf`, `.png`, `.jpg`, `.svg`.)*

---

## 3. File & Module Ownership Map (`master` HEAD via `git blame`)

### Top Modules by Surviving Meaningful Lines

| Module / Directory | Surviving Lines | Ownership Breakdown |
|---|---:|---|
| `Project_Code/src/pages/trip/` | 4,954 | `ranatonmoy` 87%, `Joy` 13% |
| `Project_Code/src/data/` | 2,447 | `Joy` 99% (`bangladeshDistricts.js` 100%, `translations.js` 94%), `ranatonmoy` 1% |
| `server/src/controllers/` | 1,301 | `Tanvirul` 71%, `ranatonmoy` 29% |
| `server/src/services/` | 1,112 | `ranatonmoy` 90%, `Tanvirul` 10% |
| `Project_Code/src/styles/` | 800 | `ranatonmoy` 62%, `Joy` 38% (`tokens.css` 64%, `print.css` 93%) |
| `server/tests/` | 394 | `ranatonmoy` 100% |
| `server/seeds/` | 341 | `ranatonmoy` 100% |
| `server/src/routes/` | 324 | `ranatonmoy` 53%, `Tanvirul` 47% |
| `server/migrations/` | 238 | `ranatonmoy` 92%, `Tanvirul` 8% |
| `server/src/data/` | 221 | `Tanvirul` 100% (`tripTemplates.js`) |
| `server/src/utils/` | 220 | `ranatonmoy` 100% |
| `server/src/middleware/` | 92 | `ranatonmoy` 100% |

### Key Individual Files (Top Files on `master` HEAD)

| File Path | Lines | Primary Owner | Secondary Contributor(s) |
|---|---:|---|---|
| `Project_Code/src/data/bangladeshDistricts.js` | 1,985 | `Joy` (100%) | — |
| `Project_Code/src/pages/trip/TripModules.css` | 918 | `ranatonmoy` (86%) | `Joy` (14%) |
| `Project_Code/src/pages/trip/TripItineraryPage.jsx` | 641 | `ranatonmoy` (66%) | `Joy` (34%) |
| `Project_Code/src/pages/trip/TripOverviewPage.jsx` | 552 | `ranatonmoy` (74%) | `Joy` (26%) |
| `Project_Code/src/pages/trip/TripExpensesPage.jsx` | 505 | `ranatonmoy` (100%) | — |
| `Project_Code/src/pages/DashboardPage.jsx` | 480 | `ranatonmoy` (59%) | `Joy` (41%) |
| `Project_Code/src/styles/global.css` | 474 | `ranatonmoy` (88%) | `Joy` (12%) |
| `Project_Code/src/data/translations.js` | 462 | `Joy` (94%) | `ranatonmoy` (6%) |
| `Project_Code/src/pages/BangladeshMapPage.css` | 456 | `Joy` (97%) | `ranatonmoy` (3%) |
| `Project_Code/src/pages/trip/TripIdeasPage.jsx` | 438 | `ranatonmoy` (100%) | — |
| `Project_Code/src/pages/DashboardPage.css` | 417 | `Joy` (53%) | `ranatonmoy` (47%) |
| `server/src/services/weatherService.js` | 386 | `ranatonmoy` (70%) | `Tanvirul` (30%) |
| `Project_Code/src/pages/trip/TripSummaryPage.jsx` | 385 | `ranatonmoy` (100%) | `Joy` (<1%) |
| `Project_Code/src/pages/trip/TripMembersPage.jsx` | 383 | `ranatonmoy` (66%) | `Joy` (34%) |
| `Project_Code/src/components/Navbar.jsx` | 383 | `ranatonmoy` (51%) | `Joy` (49%) |
| `Project_Code/src/pages/trip/TripPollsPage.jsx` | 376 | `ranatonmoy` (100%) | — |
| `Project_Code/src/pages/SettingsPage.jsx` | 351 | `Joy` (60%) | `ranatonmoy` (40%) |
| `Project_Code/src/pages/BangladeshMapPage.jsx` | 335 | `Joy` (99%) | `ranatonmoy` (1%) |
| `Project_Code/src/pages/SharedTripPage.jsx` | 245 | `Joy` (91%) | `ranatonmoy` (9%) |
| `server/src/data/tripTemplates.js` | 221 | `Tanvirul` (100%) | — |

---

## 4. Collaboration Patterns & Branching Strategy

- **Branching Strategy**: Trunk-based direct commits to `master`. There are **no GitHub pull-request merge commits** (`Merge pull request #...`) anywhere in the history. Only two standard `git pull` merge commits exist on `master` (`efb337b` and `1e62a8a`, both by `ranatonmoy`, both clean merges with zero conflict edits). Two local feature branches (`be-core/foundation`, `be-core/itinerary-reorder`) were created on the pre-rewrite history and left unmerged after `master` was rewritten.
- **Clear Vertical Feature Handoffs**: Despite the lack of PRs, the team showed strong sequential full-stack coordination in Phases 3–5:
  1. **Backend modularization**: `ranatonmoy` extracted `members` + `itinerary` (`fd51866`) → `Tanvirul` extracted the remaining 8 modules (`c832416`) → `Joy` wired the entire frontend API client (`8dc74fb`, `9fece5d`).
  2. **Weather**: `Tanvirul` built Open-Meteo backend (`5d47d31`) → `Joy` upgraded `WeatherCard.jsx` (`17020ca`) → `ranatonmoy` hardened reliability with MET Norway fallback & tests (`be48710`).
  3. **Drag-and-drop itinerary**: `ranatonmoy` built `sort_order` migration & transactional reorder API (`4c6f0b7`) → `Joy` built HTML5 drag-and-drop UI (`8e3d9e5`).
  4. **Public trip sharing**: `Tanvirul` built `share_token` migration & endpoints (`c3f63c8`) → `Joy` built `/shared/:token` UI (`e9636d3`) → `ranatonmoy` tightened `tripCreator` authorization (`c3b66ba`).
  5. **Starter templates**: `Tanvirul` built templates data & clone API (`5de0f80`) → `Joy` built `TemplatePickerSection` (`6cc818a`).
- **Code Reviews**: Unclear from history — no PR metadata, review comments, or `Reviewed-by:` trailers exist in Git commits. However, `ranatonmoy`'s `c3b66ba` functioned as a comprehensive end-of-project QA audit across all three contributors' code.
