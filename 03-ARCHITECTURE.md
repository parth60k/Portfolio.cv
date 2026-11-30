# Technical Architecture — Parth Mane Portfolio

## 1. Architecture goals

- Clean, understandable frontend + minimal serverless statistics backend.
- Fast static frontend delivery on Vercel paired with cached Vercel serverless API routes for live coding statistics.
- Strictly typed, data-driven editorial content (`src/types/content.ts`, `src/data/*.ts`).
- Platform-adapter architecture for live coding profiles (`Codolio`, `Codeforces`, future `LeetCode`, `CodeChef`, `GitHub`).
- No relational database, authentication, or admin dashboard in the initial release.
- Clear seam for a future private admin/CMS (`Phase 7`) without premature complexity.

## 2. Confirmed stack

- **Frontend:** React + Vite + TypeScript
- **Styling:** CSS Modules (`*.module.css`) + CSS custom properties (`tokens.css`, `globals.css`)
- **Standard animation:** Motion for React (`motion`)
- **Advanced animation:** GSAP only when genuinely required (deferred to Phase 5 evaluation)
- **Icons:** `lucide-react` (minimal) or inline SVG
- **Live statistics API:** Vercel Serverless Functions (`api/*.ts`) + optional serverless cache (Upstash Redis / Vercel KV or Vercel Blob; in-memory + static baseline fallback)
- **Deployment:** Vercel (`*.vercel.app` first; `parth.zya.me` DNS configured afterward)
- **Source control:** Git + GitHub (`parth60k`)

## 3. High-level architecture

```text
Browser (React + Vite + TS + CSS Modules)
  |
  +-- Static Content Layer (compile-time imported from src/data/*.ts)
  |     +-- profile, experience, projects, achievements,
  |         leadership, skills, education, codingBaseline
  |
  +-- Layout & Sections
  |     +-- PageShell (Navigation, Footer)
  |     +-- HeroSection
  |     +-- AboutSection
  |     +-- ExperienceSection
  |     +-- SelectedWorkSection
  |     +-- AchievementsSection
  |     +-- LeadershipSection
  |     +-- LiveCodingSection  <--- fetches /api/coding-stats (with fallback)
  |     +-- SkillsSection
  |     +-- EducationSection
  |     +-- ContactSection
  |
  +-- Vercel Serverless Statistics Service (api/)
        +-- GET  /api/coding-stats          (cached + SWR + stale fallback)
        +-- POST /api/coding-stats/refresh  (cooldown-gated manual refresh)
        +-- GET  /api/cron/sync-coding-stats (CRON_SECRET-protected scheduled sync)
        |
        +-- Cache Layer (Upstash/KV/Blob if configured + memory + static fallback)
        +-- Normalized Aggregator (CodingStatsSnapshot)
        +-- Platform Adapters (CodingPlatformAdapter interface)
              +-- CodeforcesAdapter (Official API: user.info, user.rating, user.status)
              +-- CodolioAdapter    (Verified baseline / supported sync mode only)
              +-- [Future: LeetCodeAdapter, CodeChefAdapter, GitHubAdapter]
```

## 4. Target directory structure

```text
e:\portfolio\
├── api/                                # Vercel Serverless Functions (Node.js TS)
│   ├── coding-stats.ts                 # GET cached/live normalized stats
│   ├── coding-stats/
│   │   └── refresh.ts                  # POST cooldown-protected manual refresh
│   ├── cron/
│   │   └── sync-coding-stats.ts        # GET CRON_SECRET scheduled refresh
│   └── _lib/
│       ├── adapters/
│       │   ├── types.ts                # CodingPlatformAdapter contract
│       │   ├── codeforces.ts           # Official Codeforces REST adapter (>=2.1s pacing)
│       │   └── codolio.ts              # Verified snapshot / supported sync adapter
│       ├── cache.ts                    # KV/Blob + in-memory + single-flight lock
│       ├── config.ts                   # Handles, TTL, cooldown, fallback constants
│       ├── normalize.ts                # Merge adapter results -> NormalizedCodingStats
│       └── types.ts                    # Shared API response & stats types
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   ├── sitemap.xml
│   └── images/                         # Verified screenshots/assets once supplied
├── src/
│   ├── app/
│   │   └── App.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navigation.tsx (+ .module.css)
│   │   │   ├── Footer.tsx (+ .module.css)
│   │   │   └── PageShell.tsx (+ .module.css)
│   │   ├── ui/
│   │   │   ├── Button.tsx (+ .module.css)
│   │   │   ├── SectionLabel.tsx (+ .module.css)
│   │   │   ├── Reveal.tsx
│   │   │   └── Marquee.tsx (+ .module.css)
│   │   ├── work/
│   │   │   ├── FeaturedProject.tsx (+ .module.css)
│   │   │   ├── ProjectRow.tsx (+ .module.css)
│   │   │   └── ProjectMeta.tsx (+ .module.css)
│   │   ├── experience/
│   │   │   └── ExperienceEntry.tsx (+ .module.css)
│   │   ├── achievements/
│   │   │   └── AchievementEntry.tsx (+ .module.css)
│   │   ├── leadership/
│   │   │   └── LeadershipEntry.tsx (+ .module.css)
│   │   └── coding/
│   │       ├── RatingChart.tsx (+ .module.css)
│   │       ├── ProblemList.tsx (+ .module.css)
│   │       └── PlatformBreakdown.tsx (+ .module.css)
│   ├── sections/
│   │   ├── HeroSection.tsx (+ .module.css)
│   │   ├── AboutSection.tsx (+ .module.css)
│   │   ├── ExperienceSection.tsx (+ .module.css)
│   │   ├── SelectedWorkSection.tsx (+ .module.css)
│   │   ├── AchievementsSection.tsx (+ .module.css)
│   │   ├── LeadershipSection.tsx (+ .module.css)
│   │   ├── LiveCodingSection.tsx (+ .module.css)
│   │   ├── SkillsSection.tsx (+ .module.css)
│   │   ├── EducationSection.tsx (+ .module.css)
│   │   └── ContactSection.tsx (+ .module.css)
│   ├── data/
│   │   ├── profile.ts
│   │   ├── experience.ts
│   │   ├── projects.ts
│   │   ├── achievements.ts
│   │   ├── leadership.ts
│   │   ├── skills.ts
│   │   ├── education.ts
│   │   └── coding.ts                   # Profile URLs, handles & fallback baseline
│   ├── hooks/
│   │   ├── useReducedMotion.ts
│   │   └── useCodingStats.ts
│   ├── services/
│   │   └── codingStatsClient.ts
│   ├── types/
│   │   ├── content.ts
│   │   └── codingStats.ts
│   ├── styles/
│   │   ├── tokens.css
│   │   └── globals.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vercel.json
```

## 5. Portfolio content data model (`src/types/content.ts`)

Use strongly typed interfaces with optional fields (`?`) for unconfirmed items and explicit `published` gating where candidates remain conditional:

```ts
export interface ExternalLink {
  label: string;
  url: string;
}

export interface ProfileData {
  name: string;
  headline: string;
  tagline: string;
  summary: string;
  location: string;
  domain: string;
  availability?: string;
  email?: string;
  phone?: string; // Omit unless Parth explicitly approves public display
  resumeUrl?: string;
  socials: ExternalLink[];
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  focus?: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  summary?: string;
  responsibilities?: string[];
  collaborativeNote?: string;
  technologies?: string[];
  links?: ExternalLink[];
}

export type ProjectStatus = 'completed' | 'prototype' | 'in-progress' | 'archived';

export interface ProjectItem {
  id: string;
  name: string;
  tagline?: string;
  description?: string;
  problem?: string;
  contribution?: string;
  technicalHighlight?: string;
  category?: string;
  role?: string;
  year?: string;
  status?: ProjectStatus;
  technologies: string[];
  highlights?: string[];
  caveat?: string; // e.g., simulated demo boundaries
  repositoryUrl?: string;
  liveUrl?: string;
  event?: string;
  recognition?: string;
  coverImage?: string;
  coverAlt?: string;
  gallery?: string[];
  featured: boolean;
  published: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  result: string;
  scale?: string;
  team?: string;
  year?: string;
  date?: string;
  location?: string;
  projectId?: string;
  projectName?: string;
  description?: string;
  evidenceUrl?: string;
}

export interface LeadershipItem {
  id: string;
  organization: string;
  role: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  kind: 'leadership' | 'program';
  summary?: string;
  link?: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startYear: string;
  endYear: string;
  location?: string;
  gpa?: string;
  details?: string[];
}
```

*(Full live statistics interfaces live in `LIVE_STATS_INTEGRATION.md` and `IMPLEMENTATION_READINESS.md`.)*

## 6. Data flow

### Editorial content flow
- Static TypeScript modules (`src/data/*.ts`) are compiled directly into the Vite bundle.
- Presentation components receive typed props and hide optional fields cleanly when absent.

### Live Coding Statistics flow
1. On load, `LiveCodingSection` renders immediately using static fallback/initial state (`coding.ts` baseline: `202` overall, `1090` CF) with a non-blocking loading indicator while calling `GET /api/coding-stats`.
2. `GET /api/coding-stats` reads the server-side cache (KV/Redis/Blob if configured, or warm serverless memory):
   - **Fresh cache (`age < TTL`):** Returns immediately (`Cache-Control: s-maxage=900, stale-while-revalidate=3600`).
   - **Stale cache (`age >= TTL`):** Triggers a coalesced single-flight refresh across enabled adapters (Codeforces API paced at `>= 2.1s` between endpoints; Codolio verified snapshot adapter). If upstream succeeds, updates cache and returns fresh data + new `lastSyncedAt`. If upstream fails or rate-limits, returns the last good cached payload marked `isStale: true` (or static baseline if no prior cache exists).
3. Manual refresh button calls `POST /api/coding-stats/refresh`, which enforces a server-side cooldown (`300s` default) before hitting upstream APIs.
4. Scheduled sync (`GET /api/cron/sync-coding-stats`, authenticated via `CRON_SECRET`) refreshes cache periodically (daily on Vercel Hobby cron, or higher cadence via external/GitHub Actions scheduler if desired).

## 7. Security & privacy boundaries

- Never put API secrets (`CRON_SECRET`, KV/Redis tokens, or any future platform keys) in `VITE_*` client env vars.
- Never store Codolio login credentials or scrape undocumented/authenticated Codolio endpoints.
- Never expose Parth's phone number or private records in public JSON/TS data.
- Enforce server-side cooldowns and single-flight deduplication so browser traffic never triggers excessive external requests.

## 8. Future admin seam (`Phase 7` — deferred)

Future admin dashboard remains explicitly outside the initial build. Later additions (Supabase Auth, Postgres/Storage for editorial content and Codolio snapshot updates) can sit behind a `ContentRepository` seam without rewriting presentation components.

## 9. SEO and deployment

- Title, meta description, Open Graph, Twitter/X card, favicon, canonical URL, semantic landmarks, `sitemap.xml`, `robots.txt`.
- Deploy frontend + `api/` serverless functions to Vercel (`*.vercel.app`) first; verify `GET /api/coding-stats` and `POST /api/coding-stats/refresh` in production; configure `parth.zya.me` DNS/cutover afterward.

## 10. Quality and testing

- `npm run build` and `tsc --noEmit` must pass.
- Lint must pass if configured.
- Test internal anchors, external profile/project links, missing optional images, `1440/1024/768/390/360` widths, reduced motion, zero console errors, zero horizontal overflow.
- Test all live-coding acceptance criteria (live Codeforces sync, cooldown enforcement, stale cache fallback on upstream failure, zero leaked secrets, Codolio snapshot transparency).

## 11. Dependency policy

Keep frontend dependencies lean (`react`, `react-dom`, `motion`, optional `lucide-react`). Keep serverless adapter dependencies native (`fetch` built into Node 20/24; add `@upstash/redis` or `@vercel/kv` only if persistent serverless caching is provisioned). Avoid overlapping animation frameworks, UI component libraries that impose a template look, or heavy charting packages.
