# Parth Mane — Engineering Portfolio

Editorial developer portfolio for **Parth Mane** (`parth.zya.me`), built with React 19, TypeScript, Vite, CSS Modules, Motion, and Vercel Serverless Functions.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6
- **Styling & Layout:** CSS Modules (`camelCase`), design tokens (`src/styles/tokens.css`, `src/styles/globals.css`), alternating `ink` / `paper` / `paperMuted` bands
- **Motion:** `motion` (`LazyMotion` + `domAnimation`) with full `prefers-reduced-motion` support
- **Backend / API:** Vercel Serverless Functions (`api/coding-stats.ts`, `api/coding-stats/refresh.ts`, `api/cron/sync-coding-stats.ts`)
- **Durable Cache & Locking:** Upstash Redis / Vercel KV REST API via atomic Lua scripts (`api/_lib/store.ts`)
- **Testing:** Node built-in test runner (`node --experimental-strip-types --test`)

## Features & Sections

- **Hero & Tech Marquee:** Full-bleed dark editorial hero (`HeroSection`) paired with a continuous marquee strip (`Marquee`).
- **01 · About (`#about`):** Engineering background, education (DY Patil International University, Pune), and backend/AI systems focus.
- **02 · Selected Work (`#work`):** Featured technical case study (`FeaturedProject`) and project dossiers (`ProjectDossier`) driven by typed content modules (`src/data/projects.ts`).
- **03 · Experience (`#experience`):** Internships and engineering roles (`FlyRank AI`, `YOJAK`).
- **04 · Community (`#community`):** Leadership and hackathon recognition (`CodeSprint 2026` finalist, campus technical initiatives).
- **05 · Coding & Competitive Programming (`#coding`):**
  - Server-side integration with the official **Codeforces REST API** (`user.info`, `user.rating`, and bounded `user.status` pagination up to 5 pages × 1,000 submissions).
  - Structural problem deduplication by `contestId + index` / `problemsetName + index`, with explicit partial-window disclosure when pagination limits are reached or submissions lack stable identifiers.
  - Custom responsive SVG **Rating Progression Chart** (`RatingChart.tsx`) supporting empty, single-contest, and multi-contest histories, interactive contest inspection, reduced motion, and a screen-reader-accessible `<table>`.
  - Compliant **Codolio** verified baseline card (`Verified Snapshot · Non-API Profile`) rather than client-side or unauthenticated scraping.
  - Clear UI status badges (`CHECKING API`, `LIVE API SYNC`, `SHARED CACHE`, `STALE CACHE`, `FALLBACK (NO SHARED CACHE)`, `FALLBACK BASELINE`, `BASELINE (API UNREACHABLE)`).
- **06 · Contact (`#contact`):** Anchor placeholder scheduled for completion after Phase 4 review.

## Coding Stats Backend Architecture

The `/api/coding-stats*` routes share a coordinated caching and locking pipeline (`api/_lib/coordinator.ts`):

- **Endpoints:**
  - `GET /api/coding-stats` — Returns a fresh durable snapshot (`15m` TTL) or triggers a locked upstream refresh; sets cooldown on success.
  - `POST /api/coding-stats/refresh` — Manual visitor refresh gated by a shared `300s` cooldown and distributed lock.
  - `GET /api/cron/sync-coding-stats` — Scheduled daily sync (`0 2 * * *` in `vercel.json`) protected by `Bearer <CRON_SECRET>`; bypasses manual cooldown while still acquiring the distributed lock.
- **Distributed Lease & Fencing (`api/_lib/store.ts`):**
  - `acquireLease`: Atomically acquires the lock with TTL (`15s`) and increments a monotonic fence epoch.
  - `renewLease`: Verifies token ownership before extending lease TTL (`5s` heartbeat interval, `45s` max refresh budget).
  - `commitSnapshotWithLease`: Atomically verifies lock ownership and fencing epoch before committing snapshot, epoch, and cooldown, preventing stale lock owners from overwriting newer state.
- **Safe Degradation:** When durable storage (`KV_REST_API_*` / `UPSTASH_REDIS_REST_*`) is not configured, visitor `GET`/`POST` endpoints return the verified baseline snapshot without triggering unrestricted upstream Codeforces requests.

## Project Structure

```text
├── api/
│   ├── _lib/
│   │   ├── adapters/        # Codeforces API & Codolio snapshot adapters
│   │   ├── config.ts        # TTLs, Redis keys, env config reader
│   │   ├── coordinator.ts   # Shared cache, lock, cooldown & HTTP orchestration
│   │   ├── http.ts          # Method guard, headers & error boundary helpers
│   │   ├── normalize.ts     # Unified payload normalizer
│   │   ├── store.ts         # Upstash REST store + atomic Lua scripts
│   │   └── types.ts
│   ├── coding-stats/
│   │   └── refresh.ts       # POST /api/coding-stats/refresh
│   ├── cron/
│   │   └── sync-coding-stats.ts
│   └── coding-stats.ts      # GET /api/coding-stats
├── public/
│   └── favicon.svg
├── src/
│   ├── app/                 # Root layout & section ordering
│   ├── components/
│   │   ├── coding/          # RatingChart, ProblemList
│   │   ├── layout/          # Band, Container, Navigation, Footer, PageShell
│   │   ├── ui/              # Button, Marquee, Reveal, SectionLabel
│   │   └── work/            # FeaturedProject, ProjectDossier
│   ├── data/                # Typed portfolio content modules
│   ├── hooks/               # useCodingStats, useReducedMotion
│   ├── lib/                 # codingStatsClient
│   ├── sections/            # Hero, About, SelectedWork, Experience, Community, Coding
│   ├── styles/              # Design tokens & global styles
│   └── types/               # Shared frontend/backend TypeScript contracts
├── tests/
│   ├── codingStats.test.ts  # Coordinator, fencing, cooldown & handler integration tests
│   └── upstashStore.test.ts # UpstashRestStore Lua & error handling tests
├── vercel.json              # Function maxDuration (60s) & cron schedule
└── vite.config.ts
```

## Local Development

### Prerequisites

- Node.js 22+ (uses `--experimental-strip-types` for running `.ts` tests directly)
- npm

### Commands

```bash
# Install dependencies
npm install

# Run frontend dev server (serves baseline/API-unreachable state unless paired with vercel dev)
npm run dev

# Run full serverless routes + frontend locally via Vercel CLI
npx vercel dev

# Type-check app, API functions, and build config
npm run typecheck

# Run backend & Upstash store unit/integration tests
npm run test:coding

# Build production bundle
npm run build
```

## Environment Variables

Configure these variables in Vercel Project Settings or `.env.local` (gitignored) when running with durable cache and cron sync:

| Variable | Required | Purpose |
| --- | --- | --- |
| `KV_REST_API_URL` / `UPSTASH_REDIS_REST_URL` | For live refresh & cache | Upstash Redis / Vercel KV REST endpoint URL |
| `KV_REST_API_TOKEN` / `UPSTASH_REDIS_REST_TOKEN` | For live refresh & cache | Upstash Redis / Vercel KV REST bearer token |
| `CRON_SECRET` | For scheduled cron | Bearer token checked by `GET /api/cron/sync-coding-stats` |
| `CODEFORCES_HANDLE` | Optional | Overrides default handle (`parth_mane6`) |
| `CODOLIO_HANDLE` | Optional | Overrides default handle (`static_2007`) |

> **Note:** Without Upstash/KV credentials configured, the API intentionally stays in `fallback-baseline` mode (`durableStorageConfigured: false`) so public traffic cannot bypass shared rate-limiting.

## Status

Phases 1–4 (Foundation, Hero, Core Sections, and Coding & Competitive Programming backend + frontend + test suite) are implemented and verified locally (`npm run test:coding`, `npm run typecheck`, `npm run build`). Full `#contact` implementation, motion polish, and production Vercel + Upstash deployment remain next.
