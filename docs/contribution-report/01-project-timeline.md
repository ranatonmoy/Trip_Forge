# 01. Chronological Project Timeline & Repository History Forensics

## Repository Topology & History Rewrite Finding

Running `git rev-parse --is-shallow-repository` confirms a full (non-shallow) clone with **76 total commits** (`git rev-list --all --count`). However, `git show-ref` reveals **4 disconnected DAG components**:

| Ref / Branch | Commits | Root Commit | Tip Commit | Status |
|---|---:|---|---|---|
| `master` / `origin/master` | **38** | `fee44eb` (2026-10-02) | `be48710` (2026-12-07) | **Canonical active branch** |
| `be-core/itinerary-reorder` (includes `be-core/foundation`, 25 commits) | **26** | `c27b0ae` (2026-10-07) | `30924ab` (2026-11-27) | **Unmerged local pre-rewrite history** |
| `refs/agents/bca53a3e-42c3-4f7b-86c5-58ed088c27fd/checkpoints/turn/{0..2}` | **5** | `8eecaaa` (2026-11-11) | `01875d7` (2026-11-11) | **Hidden automated agent checkpoints** |
| `refs/agents/78da6d5f-c646-405b-9c90-f12deacb1be8/checkpoints/turn/{0..3}` | **7** | `efaf4a9` (2026-11-19) | `bb12e10` (2026-11-20) | **Hidden automated agent checkpoints** |
| **Total** | **76** | | | **100% accounted for** |

### Forensic Proof of Pre-Rewrite Equivalence (`be-core/*` → `master`)
Comparing Git tree hashes (`%T`) and `git patch-id --stable` across `be-core/itinerary-reorder` and `master` proves that `master` was rewritten from the original `be-core/*` history to:
1. **Squash 8 early GitHub web-UI noise commits** (`c27b0ae`..`a561022` → `fee44eb`; `db2af30`..`1f8c4cf` → `0cd8131`).
2. **Scrub 5,190 accidentally committed `server/node_modules/` files** from `cbb7281` (+1,094,796 raw lines) when rewriting it into `00c9462` (+4,966 raw lines), leaving `05d8328` with the exact same tree hash as `a3f3114` (`server/.gitignore` only).
3. **Backdate/spread timestamps** from the original compressed Nov 10 – Nov 27 burst onto an Oct 2 – Nov 27 timeline on `master`. Every code commit from `bbb5f7c` through `009fb0a` has an **identical Git tree hash and patch-id** to its `master` counterpart (`0694618` through `fd51866`), and `30924ab` has an **identical patch-id** to `4c6f0b7`.

---

## Development Phases (Canonical `master` Timeline)

### Phase 1: Proposal, Scaffolding & Initial Mock SPA (`2026-10-02` – `2026-10-10`)
- **`fee44eb`** *(Joy, Oct 2)*: Uploaded `Documents/TripForge_Project_Proposal.pdf`.
- **`0cd8131`** *(ranatonmoy, Oct 4)*: Initialized React 19 + Vite 8 + Oxlint project in `Project_Code/`.
- **`0694618`** *(Joy, Oct 6)*: Uploaded `Documents/TripForge Presentation_1.pdf`.
- **`1320885`** *(ranatonmoy, Oct 8)*: **Major Milestone** — Built the entire initial TripForge frontend SPA (+12,036 meaningful lines, 86 files): routing, `AuthContext`, 12 shared components, 8 top-level pages, all 9 collaborative trip workspace pages, mock database (`mockDb.js`), theme tokens, and utilities.
- **`5f56ff5`** *(ranatonmoy, Oct 10)*: Uploaded `Documents/TripForge_Project_Status.pdf`.

### Phase 2: Visual Redesign & Rich Frontend Features (`2026-10-11` – `2026-10-19`)
- **`b4f1f9b`** *(Joy, Oct 11)*: Added `user-joy` demo account, phone fields, and full mock data for `trip-3` (Bandarban Ridge Trail).
- **`5d69cee`** *(Joy, Oct 12)*: **Major UI Refactor** — Redesigned the visual theme across 19 files from teal-tropical to warm editorial parchment/espresso with `Newsreader` + `JetBrains Mono` typography and frosted glass navbar.
- **`6af0527`** *(Joy, Oct 14)*: Added invite-code join-request approval workflow across Dashboard, Members, and Sidebar.
- **`3cbbfd4`** *(Joy, Oct 15)*: **Major Feature** — Built interactive 64-district Bangladesh map explorer (`/map`) with 1,985-line `bangladeshDistricts.js` dataset.
- **`efb337b`** *(ranatonmoy, Oct 16)*: Merged Joy's Phase 2 commits into `master`.
- **`74ec683`** *(Joy, Oct 19)*: **Major Feature** — Added English/Bangla language switcher (`LanguageContext`, 432-line `translations.js`) across 18 files.

### Phase 3: Backend Creation & Modularization (`2026-10-18` – `2026-10-27`)
- **`00c9462`** *(ranatonmoy, Oct 18)*: **Major Milestone** — Added Express 5 + Knex + SQLite backend (`server/`): 19-table migration, seed data, JWT auth, trip/member/itinerary services, `moduleRoutes.js` monolith, Postman collection, docs, and 3 Vitest test files.
- **`1e62a8a`** *(ranatonmoy, Oct 20)*: Merged `74ec683` with `00c9462`.
- **`05d8328`** *(Joy, Oct 21)*: Added `server/.gitignore` (and removed committed `server/node_modules/` in pre-rewrite `a3f3114`).
- **`a04d420`** *(ranatonmoy, Oct 23)*: Added root `.gitignore`, untracked `server/data/tripforge.sqlite`, removed unused `mysql2`, expanded `001_tripforge.js` seed data.
- **`0550d03`** *(ranatonmoy, Oct 24)*: Refactored middleware barrel (`middleware/index.js`), Zod v4 error handling, and `utils/response.js`.
- **`fd51866`** *(ranatonmoy, Oct 26)*: Extracted `memberRoutes`/`memberController` and `itineraryRoutes`/`itineraryController` from `moduleRoutes.js`.
- **`c832416`** *(Tanvirul, Oct 27)*: **Major Refactor** — Extracted all 8 remaining domain modules (`discussion`, `expense`, `idea`, `notification`, `packing`, `poll`, `summary`, `weather`) into dedicated route/controller pairs and retired `moduleRoutes.js`.

### Phase 4: Full-Stack Integration & Third-Party Services (`2026-10-28` – `2026-11-05`)
- **`8dc74fb`** *(Joy, Oct 28)*: Built centralized Axios JWT client (`unwrap()`, 401 redirect interceptor) and wired `auth`, `trips`, `members`, and `itinerary` APIs.
- **`9fece5d`** *(Joy, Oct 29)*: **Major Milestone** — Wired all remaining 7 API modules to the live backend and deleted `mockDb.js` (-902 lines).
- **`5d47d31`** *(Tanvirul, Oct 31)*: Replaced OpenWeather stub with keyless Open-Meteo 5-day forecast + 45-minute DB cache (`weatherService.js`).
- **`f6b5558`** *(Joy, Nov 2)*: Replaced SVG map placeholder with keyless Google Maps embeds (`EmbeddedGoogleMap.jsx`) on Overview and Itinerary modal.
- **`17020ca`** *(Joy, Nov 5)*: Upgraded `WeatherCard.jsx` to display live current conditions and 5-day outlook.

### Phase 5: Advanced Collaborative Features (`2026-11-08` – `2026-11-25`)
- **`4c6f0b7`** *(ranatonmoy, Nov 8)* & **`8e3d9e5`** *(Joy, Nov 11)*: Full-stack drag-and-drop itinerary reordering (`sort_order` migration + transactional `reorderByIds` backend + optimistic HTML5 drag-and-drop UI).
- **`c3f63c8`** *(Tanvirul, Nov 14)* & **`e9636d3`** *(Joy, Nov 20)*: Full-stack public read-only trip sharing (`share_token`/`is_public` migration + `/api/shared/:token` + `/shared/:token` React page).
- **`5de0f80`** *(Tanvirul, Nov 17)* & **`6cc818a`** *(Joy, Nov 22)*: Full-stack starter Bangladesh trip templates (3 curated templates + transactional clone endpoint + Dashboard `TemplatePickerSection`).
- **`206bd6d`** *(Joy, Nov 25)*: Added A4 print stylesheet (`print.css`) and PDF export buttons.

### Phase 6: Deployment, Polish, QA Hardening & Weather Resilience (`2026-11-27` – `2026-12-07`)
- **`8cecbee`** *(ranatonmoy, Nov 27)*: Added Render auto-migrate/auto-seed `bootstrapDatabase()`, multi-origin CORS, and `/health` endpoint.
- **`ab4f9a1`** *(Joy, Nov 29)*: Added `Project_Code/vercel.json` SPA rewrites and `Project_Code/.env.example`.
- **`9e49c9e`** *(ranatonmoy, Nov 30)*: Added `render.yaml` Blueprint and PostgreSQL (`pg`) support in `knexfile.js`.
- **`5fb1e30`** *(ranatonmoy, Dec 3)*: Refined animations and micro-interactions across 13 CSS files.
- **`c3b66ba`** *(ranatonmoy, Dec 4)*: **Major QA Pass** — 76-file full-stack fix addressing crashes, authorization gaps, SQLite/PostgreSQL timestamp parity, validation, UI bugs, and expanded `integration.test.js`.
- **`52f7dd7`** *(ranatonmoy, Dec 4)*: Removed hardcoded demo account autofill UI from `LoginPage.jsx`.
- **`68f9bd1`** *(ranatonmoy, Dec 6)*: Updated root `README.md` to document the full-stack architecture and deployment.
- **`be48710`** *(ranatonmoy, Dec 7)*: Hardened `weatherService.js` with retries, MET Norway fallback, stale-cache fallback, `forceRefresh`, and 177-line `weatherService.test.js`.
