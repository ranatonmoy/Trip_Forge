# TripForge — Git Contribution Audit: Executive Summary

## Presentation / Supervisor Summary

TripForge is a full-stack collaborative trip-planning web application (React 19 + Vite frontend in `Project_Code/`, Express 5 + Knex SQLite/PostgreSQL backend in `server/`) developed by **3 human contributors** (`ranatonmoy`, `Joy`, and `Tanvirul`) over a 2-month window (`2026-10-02` to `2026-12-07` on `master`). Across all Git references (`git rev-list --all --count`), the repository contains **76 total commits**, which decompose cleanly into **38 canonical commits on `master`**, **26 superseded pre-rewrite commits** on two unmerged local branches (`be-core/foundation`, `be-core/itinerary-reorder`), and **12 automated AI-agent checkpoint snapshots** under `refs/agents/*`. On the canonical `master` branch, **`ranatonmoy`** served as the lead full-stack architect (17 commits / 44.7%, **58.9%** of meaningful lines changed, **60.5%** of surviving HEAD lines), owning the initial React SPA scaffold, the entire Express/Knex backend and database schema, Render/PostgreSQL deployment, all automated Vitest tests, documentation, and the final 76-file QA hardening pass. **`Joy`** served as the lead frontend feature and UX engineer (17 commits / 44.7%, **35.3%** of meaningful lines changed, **33.2%** of surviving HEAD lines), delivering the visual design overhaul, invite-code approval workflow, 64-district Bangladesh interactive map, English/Bangla i18n, live REST API wiring (retiring `mockDb.js`), Google Maps embeds, drag-and-drop itinerary reordering, public sharing UI, template picker, PDF print stylesheet, and Vercel config. **`Tanvirul`** served as a focused backend feature engineer (4 commits / 10.5%, **5.8%** of meaningful lines changed, **6.4%** of surviving HEAD lines), retiring the monolithic `moduleRoutes.js` into 8 modular route/controller pairs and implementing the backend APIs for Open-Meteo 5-day weather, public trip sharing, and starter Bangladesh trip templates. Key remaining risks include the absence of CI/CD and frontend tests, high bus-factor concentration in testing/deployment/data modules, N+1 queries in several backend controllers, stale sub-READMEs, and unpruned local pre-rewrite branches.

---

## High-Level Metrics (`master` vs. `--all`)

| Contributor | Email Alias(es) | `master` Commits | `master` % Commits | Meaningful Lines (`master` +/-) | `master` % Meaningful Churn | Surviving Lines (`master` HEAD) | `be-core/*` Commits | `refs/agents/*` Commits | Total (`--all`) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **ranatonmoy** (Mahmud Rana Tonmoy) | `ranatonmoy33@gmail.com` (+ `175636385+ranatonmoy@users.noreply.github.com.` on agent refs) | 17 *(2 merges)* | 44.7% | +17,506 / -1,498 *(19,004)* | **58.9%** | 13,792 *(60.5%)* | 11 | 12 *(bot/tool)* | 40 |
| **Joy** (Joy M) | `bijoyhasan1612@gmail.com` | 17 | 44.7% | +8,313 / -3,089 *(11,402)* | **35.3%** | 7,563 *(33.2%)* | 15 | 0 | 32 |
| **Tanvirul** | `tanvirul241-35-277@diu.edu.bd` | 4 | 10.5% | +1,719 / -144 *(1,863)* | **5.8%** | 1,452 *(6.4%)* | 0 | 0 | 4 |
| **Total** | | **38** | **100.0%** | **+27,538 / -4,731 *(32,269)*** | **100.0%** | **22,807 *(100.0%)*** | **26** | **12** | **76** |

> **Methodology Note**: Meaningful line counts exclude lockfiles (`package-lock.json`), vendored dependencies (`node_modules/`), build outputs (`dist/`), binary/database/media files (`.sqlite`, `.pdf`, `.png`, `.jpg`, `.svg`). All 76 commits reported by `git rev-list --all --count` are explicitly accounted for across this report.

---

## Report Index

- [01-project-timeline.md](01-project-timeline.md) — Chronological development phases, major milestones, and forensic analysis of the `master` vs. `be-core/*` history rewrite.
- [02-contribution-matrix.md](02-contribution-matrix.md) — Contributor vs. application area matrix, percentage breakdown, file ownership map, and collaboration patterns.
- [contributor-ranatonmoy.md](contributor-ranatonmoy.md) — Full profile, work breakdown, commit-by-commit log (17 `master` + 11 `be-core/*` + 12 `refs/agents/*`), and quality assessment.
- [contributor-joy.md](contributor-joy.md) — Full profile, work breakdown, commit-by-commit log (17 `master` + 15 `be-core/*`), and quality assessment.
- [contributor-tanvirul.md](contributor-tanvirul.md) — Full profile, work breakdown, commit-by-commit log (4 `master`), and quality assessment.
- [99-risks-and-gaps.md](99-risks-and-gaps.md) — Testing gaps, bus-factor modules, abandoned branches, dead/duplicate assets, stale docs, and technical debt.
