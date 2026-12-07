# Contributor Audit: `Joy` (Joy M)

## A. Profile Summary

| Field | Value |
|---|---|
| **Primary Name** | `Joy` (Display name in seed data / mockDb: **Joy M**) |
| **Email Aliases** | `bijoyhasan1612@gmail.com` (single consistent email across all commits) |
| **GitHub Username** | Unclear from history (commits use personal Gmail; remote URL `https://github.com/shadow-MJ/Trip_Forge.git` suggests `shadow-MJ` may belong to Joy M or a teammate, but Git commit metadata does not explicitly confirm username ownership) |
| **Canonical `master` Commits** | **17** of 38 (**44.7%** — all 17 non-merge) |
| **Superseded `be-core/*` Commits** | **15** of 26 (pre-rewrite equivalents + 7 early GitHub web-UI file-management commits) |
| **Total Commits Across `--all`** | **32** of 76 |
| **Meaningful Lines Changed (`master`)** | **+8,313 / -3,089** (11,402 total changed; **35.3%** of canonical `master` meaningful churn) |
| **Raw Lines Changed (`master`)** | **+16,506 / -3,101** (includes `Documents/TripForge Presentation_1.pdf`) |
| **Surviving Meaningful Lines (`master` HEAD)** | **7,563** of 22,807 (**33.2%** via `git blame`) |
| **Unique Files Touched (`master`)** | **78** |
| **First / Last Commit (`master`)** | `2026-10-02 19:14:22 +0600` (`fee44eb`) → `2026-11-29 22:18:45 +0600` (`ab4f9a1`) |
| **Branches Worked On** | `master` (origin/master); historical pre-rewrite commits also appear in ancestors of `be-core/foundation` and `be-core/itinerary-reorder` |
| **Pull Requests** | None visible in Git history (all commits pushed directly to `master`) |

### Identity & Alias Explanation
- All 32 commits use the exact same identity `Joy <bijoyhasan1612@gmail.com>`. No alias merging was needed.

### Activity Timeline (`master`)
- **Active Days**: 17 distinct days (`2026-10-02`, `10-06`, `10-11`, `10-12`, `10-14`, `10-15`, `10-19`, `10-21`, `10-28`, `10-29`, `11-02`, `11-05`, `11-11`, `11-20`, `11-22`, `11-25`, `11-29`) — exactly 1 commit per active day on `master`.
- **Busiest Weeks**: `2026-W41` (Oct 12 – Oct 18: 3 commits covering the visual redesign, invite-code approval workflow, and interactive Bangladesh district map), followed by steady 2-commit weeks across `W40`, `W42`, `W43`, `W44`, `W46`, and `W47`.

---

## B. Detailed Work Breakdown

### 1. Frontend Features, Visual Redesign & UX
- **What was built**: Owned the majority of user-facing frontend features added after the initial SPA scaffold:
  - **Visual & Typography Overhaul** (`5d69cee`): Replaced the initial teal tropical palette with a warm parchment/editorial palette (`#faf7f2`, espresso browns, gold accents), added `Newsreader` and `JetBrains Mono` Google Fonts, glassmorphic navbar blur, beveled card shadows, and topographic SVG contours in `TropicalVisuals.jsx`.
  - **Invite-Code Approval Workflow** (`6af0527`): Added pending join-request creation, cancellation, and Trip Creator approve/reject UI across `DashboardPage.jsx`, `TripMembersPage.jsx`, and `Sidebar.jsx`.
  - **Interactive Bangladesh District Map Explorer** (`3cbbfd4`): Built the `/map` route (`BangladeshMapPage.jsx`, `BangladeshInteractiveMap.jsx`) with zoom/reset controls, division filtering, search, pin tooltips, and a 1,985-line dataset of all 64 Bangladesh districts and visitable spots (`Project_Code/src/data/bangladeshDistricts.js`).
  - **Bilingual English/Bangla i18n** (`74ec683`): Built `LanguageContext.jsx`, `useLanguage.js`, `translations.js` (432 lines), and navbar/settings language switcher controls (`EN` / `বাং`) across 18 files.
  - **Drag-and-Drop Itinerary Reordering** (`8e3d9e5`): Added HTML5 drag-and-drop card reordering (within a day and across days) with optimistic UI updates and rollback on error in `TripItineraryPage.jsx`.
  - **Public Read-Only Trip Sharing UI** (`e9636d3`): Built `/shared/:token` (`SharedTripPage.jsx`, `SharedTripPage.css`), `shareApi.js`, and share toggle/copy/regenerate controls in `TripOverviewPage.jsx`.
  - **Starter Trip Template Picker** (`6cc818a`): Built `TemplatePickerSection.jsx`, `TemplatePickerSection.css`, and `templatesApi.js`, mounted on `DashboardPage.jsx` for one-click Bangladesh trip cloning.
  - **Print / PDF Export** (`206bd6d`): Created `Project_Code/src/styles/print.css` (A4 portrait print layout hiding navigation/controls) and added "Export PDF / Print" buttons to `TripOverviewPage.jsx` and `TripItineraryPage.jsx`.
- **Key files**: `Project_Code/src/data/bangladeshDistricts.js` (100%), `Project_Code/src/pages/BangladeshMapPage.jsx` (99%), `Project_Code/src/components/BangladeshInteractiveMap.jsx`, `Project_Code/src/context/LanguageContext.jsx` (100%), `Project_Code/src/data/translations.js` (94%), `Project_Code/src/pages/SharedTripPage.jsx` (91%), `Project_Code/src/components/TemplatePickerSection.jsx` (100%), `Project_Code/src/styles/print.css` (93%), `Project_Code/src/styles/tokens.css` (64%).
- **Why it matters**: Transformed the baseline CRUD workspace into a polished, Bangladesh-localized, feature-complete consumer travel app.
- **Evidence**: `b4f1f9b`, `5d69cee`, `6af0527`, `3cbbfd4`, `74ec683`, `8e3d9e5`, `e9636d3`, `6cc818a`, `206bd6d`.

### 2. Frontend API Layer & Mock-to-Backend Migration
- **What was built**: Replaced the entire in-memory `mockDb.js` (-902 lines) with live REST API calls backed by a centralized Axios JWT client (`Project_Code/src/api/client.js`). Added `unwrap()` response helper, `clearAuthStorage()`, automatic 401 session-expiry redirect interceptor, and wired all 11 API modules (`authApi`, `tripsApi`, `membersApi`, `itineraryApi`, `discussionApi`, `expensesApi`, `ideasApi`, `notificationsApi`, `packingApi`, `pollsApi`, `weatherApi`), plus later `shareApi.js` and `templatesApi.js`.
- **Key files**: `Project_Code/src/api/*` (62.3% of all meaningful churn in the frontend API layer).
- **Why it matters**: Bridged the React frontend to the Express/Knex backend, turning TripForge from a frontend prototype into a real full-stack application.
- **Evidence**: `8dc74fb`, `9fece5d`, `e9636d3`, `6cc818a`.

### 3. Third-Party Integrations (Frontend Maps & Weather UI)
- **What was built**: Replaced the static SVG map placeholder in `MapView.jsx` with keyless Google Maps embeds (`EmbeddedGoogleMap.jsx`, `EmbeddedGoogleMap.css`), interactive itinerary stop selection, and a map preview modal inside `TripItineraryPage.jsx` (`f6b5558`). Upgraded `WeatherCard.jsx` to consume the live `/trips/:tripId/weather` endpoint and render current conditions + 5-day Open-Meteo outlook with precipitation chance (`17020ca`).
- **Key files**: `Project_Code/src/components/EmbeddedGoogleMap.jsx` (100%), `Project_Code/src/components/MapView.jsx`, `Project_Code/src/components/WeatherCard.jsx`.
- **Evidence**: `f6b5558`, `17020ca`.

### 4. Repository Hygiene, Deployment Config & Deliverables
- **What was built**: Uploaded initial project proposal and presentation PDFs (`fee44eb`, `0694618`), added `server/.gitignore` and removed 5,190 accidentally committed `server/node_modules/` files (`05d8328` / `a3f3114`), and configured Vercel SPA routing (`Project_Code/vercel.json`) and `Project_Code/.env.example` (`ab4f9a1`).
- **Key files**: `Documents/TripForge_Project_Proposal.pdf`, `Documents/TripForge Presentation_1.pdf`, `server/.gitignore`, `Project_Code/vercel.json`, `Project_Code/.env.example`.
- **Evidence**: `fee44eb`, `0694618`, `05d8328`, `ab4f9a1`.

---

## C. Commit-by-Commit Log

### C1. Canonical `master` Branch (17 commits)

| Hash | Date | Message | Files | Diff-Based Explanation |
|---|---|---|---|---|
| `fee44eb` | 2026-10-02 | Add files via upload | 1 | Initial root commit uploading `Documents/TripForge_Project_Proposal.pdf`. |
| `0694618` | 2026-10-06 | Add files via upload | 1 | Uploaded `Documents/TripForge Presentation_1.pdf`. |
| `b4f1f9b` | 2026-10-11 | Updated TripForge frontend application and documentation | 8 | Added `user-joy` demo account, phone number field across `authApi.js`, `LoginPage.jsx`, `RegisterPage.jsx`, and `ProfilePage.jsx`, and populated `trip-3` (Bandarban Ridge Trail) mock itinerary/ideas/polls/expenses/discussions in `mockDb.js` (+324/-47). |
| `5d69cee` | 2026-10-12 | Updated TripForge frontend application | 19 | Complete visual theme redesign across `tokens.css`, `global.css`, `TropicalVisuals.jsx`, and 15 component/page stylesheets: warm paper/espresso palette, `Newsreader` + `JetBrains Mono` fonts, frosted navbar, and topographic SVG covers (+751/-409). |
| `6af0527` | 2026-10-14 | Add trip invite code approval workflow and update trip creator roles | 9 | Implemented pending join-request workflow in mock API (`membersApi.js`, `tripsApi.js`, `mockDb.js`) and UI (`DashboardPage.jsx`, `TripMembersPage.jsx`, `Sidebar.jsx`), plus updated trip creator assignments (+853/-96). |
| `3cbbfd4` | 2026-10-15 | Add interactive Bangladesh district map with visitable spots explorer | 20 | Added `/map` route, `BangladeshMapPage.jsx`, `BangladeshInteractiveMap.jsx` (zoom, search, division filters, interactive pins), 1,985-line `bangladeshDistricts.js` 64-district dataset, and map image asset (+3,492/-103). |
| `74ec683` | 2026-10-19 | Add language switcher in navbar with English and Bangla translation support | 18 | Created `LanguageContext.jsx`, `useLanguage.js`, and 432-line `translations.js` dictionary; wired navbar/mobile/settings language toggle and `t()` calls across 13 pages/components (+1,109/-196). |
| `05d8328` | 2026-10-21 | Remove committed server node_modules and add server .gitignore | 1 | Added comprehensive 62-line `server/.gitignore` (on pre-rewrite `be-core`, equivalent `a3f3114` also deleted 5,190 `server/node_modules/` files). |
| `8dc74fb` | 2026-10-28 | feat(frontend): add centralized JWT api client and wire auth, trips, members, and itinerary | 5 | Added `unwrap()`, `clearAuthStorage()`, and 401 redirect interceptor to `client.js`; migrated `authApi.js`, `tripsApi.js`, `membersApi.js`, and `itineraryApi.js` from `mockDb` to live Axios REST calls (+189/-653). |
| `9fece5d` | 2026-10-29 | feat(frontend): wire remaining workspace api modules and remove offline mocks | 9 | Migrated `discussionApi`, `expensesApi`, `ideasApi`, `notificationsApi`, `packingApi`, `pollsApi`, and `weatherApi` to live REST calls, removed `simulateNetworkDelay`/`cloneData`, and deleted `mockDb.js` (-902 lines) (+105/-1,321). |
| `f6b5558` | 2026-11-02 | feat(maps): replace MapView with keyless Google Maps embeds on overview and itinerary modal | 5 | Created `EmbeddedGoogleMap.jsx`/`.css`, replaced SVG placeholder in `MapView.jsx` with interactive stop-selectable Google Maps iframe, and added map preview modal to `TripItineraryPage.jsx` (+229/-126). |
| `17020ca` | 2026-11-05 | feat(weather): update WeatherCard to render current conditions and 5-day outlook | 4 | Wired `WeatherCard.jsx` to `getTripWeather(tripId)`, added `WeatherGlyph`, 5-day forecast grid with rain probability, and `initialWeather` prop support; updated `TripOverviewPage` and `TripSummaryPage` (+104/-52). |
| `8e3d9e5` | 2026-11-11 | feat(itinerary): add drag-and-drop activity reordering synced with backend | 2 | Added HTML5 drag-and-drop reordering across/within days in `TripItineraryPage.jsx` with optimistic state update, rollback on failure, and `reorderItineraryActivities()` backend sync (+234/-85). |
| `e9636d3` | 2026-11-20 | feat(sharing): add share link controls and public read-only /shared/:token view | 5 | Added `/shared/:token` route, `shareApi.js`, `SharedTripPage.jsx`/`.css`, and share toggle/copy/regenerate controls in `TripOverviewPage.jsx` (+483/-1). |
| `6cc818a` | 2026-11-22 | feat(templates): add starter trip template picker and one-click clone flow | 4 | Added `templatesApi.js` and `TemplatePickerSection.jsx`/`.css` displaying starter Bangladesh trip cards with one-click cloning on `DashboardPage.jsx` (+250/-0). |
| `206bd6d` | 2026-11-25 | feat(export): add print stylesheet and PDF itinerary export button | 4 | Added `Project_Code/src/styles/print.css` (104 lines of `@media print` A4 rules), imported in `main.jsx`, and added "Export PDF / Print" buttons to `TripOverviewPage` and `TripItineraryPage` (+119/-0). |
| `ab4f9a1` | 2026-11-29 | chore(deploy): add Vercel SPA rewrite config and frontend env example | 2 | Added `Project_Code/vercel.json` SPA fallback rewrite and `Project_Code/.env.example` (+9/-0). |

### C2. Superseded `be-core/*` Local Branch Commits (15 commits — Pre-Rewrite History)

| Hash | Date | Message | Files | Relationship to `master` |
|---|---|---|---|---|
| `c27b0ae` | 2026-10-07 | Add files via upload | 1 | Original root commit uploading `TripForge_Project_Proposal.pdf` at repo root. |
| `34ae2c3` | 2026-10-13 | Create Documents | 1 | Created empty placeholder file `Documents` via GitHub web UI. |
| `28b5189` | 2026-10-13 | Delete Documents | 1 | Deleted placeholder file `Documents`. |
| `c38d532` | 2026-10-13 | Create n | 1 | Created `Documents/n` to create `Documents/` folder via GitHub web UI. |
| `36c3922` | 2026-10-13 | Add files via upload | 1 | Uploaded `Documents/TripForge_Project_Proposal.pdf` (same patch-id as `fee44eb`). |
| `f6b1f78` | 2026-10-13 | Delete Documents/n | 1 | Removed placeholder `Documents/n`. |
| `a561022` | 2026-10-13 | Delete TripForge_Project_Proposal.pdf | 1 | Removed root duplicate PDF. Identical tree to `fee44eb`. |
| `db2af30` | 2026-10-13 | Create n | 1 | Created `Project_Code/n` placeholder folder marker. |
| `bbb5f7c` | 2026-10-13 | Add files via upload | 1 | Identical tree and patch-id to `0694618`. |
| `1c2e12d` | 2026-11-11 | Updated TripForge frontend application and documentation | 8 | Identical tree and patch-id to `b4f1f9b`. |
| `cc5b9fc` | 2026-11-12 | Updated TripForge frontend application | 19 | Identical tree and patch-id to `5d69cee`. |
| `7a1fce8` | 2026-11-12 | Add trip invite code approval workflow and update trip creator roles | 9 | Identical tree and patch-id to `6af0527`. |
| `3599326` | 2026-11-13 | Add interactive Bangladesh district map with visitable spots explorer | 20 | Identical tree and patch-id to `3cbbfd4`. |
| `ffd329b` | 2026-11-20 | Add language switcher in navbar with English and Bangla translation support | 18 | Identical tree and patch-id to `74ec683`. |
| `a3f3114` | 2026-11-22 | Remove committed server node_modules and add server .gitignore | 5,191 | Deleted 5,190 `server/node_modules/` files and added `server/.gitignore`. Identical tree to `05d8328`. |

---

## D. Quality and Contribution Assessment

- **Contribution Types**: Primary frontend feature & UX engineer — owned visual design system evolution, Bangladesh district map, bilingual i18n, frontend-to-backend API integration, Google Maps embeds, drag-and-drop itinerary, public sharing UI, template picker, PDF print stylesheet, and Vercel deployment config.
- **Code Quality Observations**:
  - *Strengths*: Clean, idiomatic React hooks with unmount cancellation guards (`let active = true; ... return () => { active = false; }`), graceful optimistic-UI rollback on drag-and-drop failure (`8e3d9e5`), thorough empty/loading/error states, and cohesive CSS token usage.
  - *Areas for improvement*: Committed the exact same `bangladesh-districts-map.jpg` file twice (`Project_Code/public/` and `Project_Code/src/assets/`) in `3cbbfd4` (only `src/assets/` is imported); left `Project_Code/README.md` outdated after deleting `mockDb.js` in `9fece5d`; `BangladeshInteractiveMap.jsx` initially reused a single `tooltipId` across all 64 pins (fixed later by `ranatonmoy` in `c3b66ba`).
- **Commit Habits**: Very disciplined, feature-scoped commits from `6af0527` onward, adopting clean Conventional Commits (`feat(frontend):`, `feat(maps):`, `feat(weather):`, `feat(itinerary):`, `feat(sharing):`, `feat(templates):`, `feat(export):`, `chore(deploy):`). Early Oct 13 pre-rewrite commits showed GitHub web-UI file shuffling (`Create n` / `Delete n`), which was later cleaned up in the `master` history rewrite.
- **Notable Bugs Fixed / Introduced**:
  - *Fixed*: Cleaned up the 5,190 accidentally committed `server/node_modules/` files (`a3f3114` / `05d8328`) and eliminated all offline mock divergences by migrating to the live API (`8dc74fb`, `9fece5d`).
  - *Introduced*: Minor edge cases later caught in `c3b66ba` (e.g., `MapView` retaining stale `selectedStop` across trip navigation, `WeatherCard` `setState` in `useEffect` warning, hardcoded `#fff` contrast on map stop badges in dark mode, and `/map` missing from the 401 redirect exclusion list in `client.js`).
- **Large Data / Generated Code**: `Project_Code/src/data/bangladeshDistricts.js` (+1,985 lines in `3cbbfd4`) is a structured static geographic dataset of 64 Bangladesh districts and tourist spots, accounting for ~24% of Joy's meaningful lines added on `master`.
