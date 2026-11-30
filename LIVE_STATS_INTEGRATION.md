# Live Coding Statistics Integration Specification

**Document status:** Approved architecture specification (pre-implementation; no code written yet).  
**Target section:** `LIVE CODING ACTIVITY`  
**Initial platforms:** `Codeforces` (`parth_mane6`) and `Codolio` (`static_2007`)  
**Future adapters:** `LeetCode`, `CodeChef`, `GitHub`

---

## 1. Platform Investigation & Constraints

### 1.1 Codolio (`https://codolio.com/profile/static_2007`)

**Investigation findings:**
- **No official public API:** Codolio does not expose an official, documented public REST/GraphQL developer API for external portfolios.
- **Sync model:** Codolio uses an **on-demand synchronization** mechanism triggered only when the **authenticated owner visits their own Codolio profile**, subject to a **15-minute cooldown** between syncs. It does not continuously poll every connected external platform in the background.
- **Compliance boundary (strictly enforced):**
  - Do **not** scrape undocumented internal Codolio endpoints.
  - Do **not** rely on fragile browser DOM scraping.
  - Do **not** bypass authentication or store Codolio login credentials/cookies.
  - Do **not** expose private account data or fake live Codolio refresh timestamps.

**Approved Alternative Architecture for Codolio:**
1. **Verified Aggregate Snapshot (`sourceMode: 'verified-snapshot'`):**
   - Store Parth's verified Codolio aggregate baseline (`202` problems solved overall, `asOf` date, handle `static_2007`, and optional per-platform snapshot breakdown if Parth exports/supplies it) in a structured snapshot store (`api/_lib/config.ts` fallback + optional KV/Blob snapshot key updatable without code edits or via a protected sync endpoint later).
2. **Honest Attribution & Separation:**
   - Display **Codeforces live data** (current rating, peak rating, rank, unique solved count, recent accepted problems, contest rating progression) directly from the official Codeforces API with its exact `syncedAt` timestamp.
   - Display the **Codolio Cross-Platform Total** (`202+` / `202` verified snapshot) alongside a transparent source badge/caption explaining:
     - Codolio has no official public API and syncs on-demand when logged into Codolio (`15-minute` cooldown).
     - Live automated updates come from connected official platform APIs (starting with Codeforces), while the Codolio link opens the full cross-platform profile directly.
3. **Future Upgrade Seam (`CodolioAdapter`):**
   - Keep `CodolioAdapter` registered under the shared `CodingPlatformAdapter` interface. If Codolio releases an official public API (or Parth supplies an authorized JSON export/webhook), only `api/_lib/adapters/codolio.ts` changes.

### 1.2 Codeforces (`https://codeforces.com/profile/parth_mane6`)

**Official API documentation:** `https://codeforces.com/apiHelp`

**Official endpoints used:**
1. `GET https://codeforces.com/api/user.info?handles=parth_mane6`
   - Verified fields returned for `parth_mane6`: `handle`, `rating` (`1090`), `maxRating` (`1090`), `rank` (`"newbie"`), `maxRank` (`"newbie"`), `firstName`, `lastName`, `organization`, `lastOnlineTimeSeconds`.
2. `GET https://codeforces.com/api/user.rating?handle=parth_mane6`
   - Returns chronological contest rating transitions: `contestId`, `contestName`, `rank`, `ratingUpdateTimeSeconds`, `oldRating`, `newRating` (observed `5` rated contests for `parth_mane6`: `399 → 722 → 1053 → 1087 → 1090`).
3. `GET https://codeforces.com/api/user.status?handle=parth_mane6&from=1&count=1000` *(paginate if submission count grows beyond `1000`)*
   - Returns submissions with `id`, `creationTimeSeconds`, `verdict`, `programmingLanguage`, and `problem` (`contestId`, `problemsetName`, `index`, `name`, `rating`, `tags`).
   - Observed baseline for `parth_mane6`: `290` total submissions, `136` `OK` submissions, **`135` unique solved problems**.

**Unique Solved Problem Definition (Codeforces):**
- Filter submissions where `sub.verdict === 'OK'`.
- Compute deterministic canonical key per submission:
  - `${sub.problem.contestId ?? sub.problemsetName ?? 'custom'}-${sub.problem.index}-${sub.problem.name}`
  - Count distinct keys in a `Set<string>` (`uniqueSolvedCount`).
  - Also report `acceptedSubmissionsCount` separately if helpful, never conflating duplicate `OK` submissions on the same problem with unique solved problems.
- **Recent Accepted Problems:** Sort unique `OK` problems (or latest `OK` submission per unique key) by `creationTimeSeconds` descending and take the top `5`–`8` entries (`id`, `name`, `contestId`, `index`, `rating`, `programmingLanguage`, `solvedAtIso`, `problemUrl`).

**Rate-Limit Compliance:**
- Codeforces restricts callers to **at most 1 request per 2 seconds** (returning `"FAILED"` / `"Call limit exceeded"` if exceeded).
- Server adapter must space the 3 Codeforces calls (`user.info` → wait `>= 2,100 ms` → `user.rating` → wait `>= 2,100 ms` → `user.status`) sequentially with an explicit abort timeout (`<= 8,000 ms` per request) and **never** allow browser visitors to call `codeforces.com/api` directly.

---

## 2. Server-Side Architecture (Vercel Serverless)

```text
Browser (LiveCodingSection)
  │
  ├─── GET /api/coding-stats ───────────────────────┐
  ├─── POST /api/coding-stats/refresh (cooldown) ───┤
  │                                                 ▼
Vercel Cron / Optional GitHub Action          Vercel Serverless Layer (api/)
  └─── GET /api/cron/sync-coding-stats ──────► Cache & Single-Flight Coordinator
       (Authorization: Bearer CRON_SECRET)          │
                                                    ├──► Durable Cache (Upstash/KV/Blob if configured)
                                                    ├──► Warm Instance Memory Cache (fallback)
                                                    └──► Adapter Registry:
                                                           ├── CodeforcesAdapter (Live Official API)
                                                           ├── CodolioAdapter (Verified Snapshot)
                                                           └── [Future: LeetCode, CodeChef, GitHub]
```

### 2.1 Endpoints

1. **`GET /api/coding-stats`**
   - Reads cached `CodingStatsCacheRecord`.
   - If cache is **fresh** (`now - syncedAt < TTL_MS`, e.g., `15 minutes`): returns immediately (`200 OK`, `Cache-Control: public, s-maxage=300, stale-while-revalidate=1800`).
   - If cache is **stale or missing**: awaits a single coalesced server refresh (`singleFlightRefresh()`).
     - On success: persists new record, returns `200` with `isStale: false`.
     - On upstream failure/rate-limit: returns last successful cached record with `isStale: true`, `staleReason`, and original `lastSyncedAt` (or static resume fallback if cache is completely cold).

2. **`POST /api/coding-stats/refresh`**
   - Intended for the portfolio's understated manual `Refresh` action.
   - Checks server-enforced cooldown (`MANUAL_REFRESH_COOLDOWN_MS`, e.g., `5 minutes` / `300,000 ms` since `lastManualAttemptAt` or `lastSyncedAt`).
   - If inside cooldown: **does not call external APIs**; returns cached data (`200` or `429` with `cooldownRemainingSeconds` and `nextRefreshAt`) so UI shows calm feedback.
   - If outside cooldown: runs `singleFlightRefresh()`, updates cache + cooldown timestamp, and returns updated normalized payload (or graceful stale fallback on error).

3. **`GET /api/cron/sync-coding-stats`**
   - Protected by `Authorization: Bearer ${process.env.CRON_SECRET}` (never exposed to browser).
   - Forces a background refresh and updates durable cache.
   - **Vercel Hobby Plan Limitation (important):** Vercel Hobby restricts cron schedules to **at most once per day** (e.g., `"0 2 * * *"` in `vercel.json`). Interval crons like `*/30 * * * *` fail deployment on Hobby.
   - **Why freshness still stays high:** Combining Vercel's daily cron + **stale-while-revalidate on `GET /api/coding-stats` (`15–30 min` TTL)** + optional scheduled GitHub Actions ping (every `2–6 hours` with `CRON_SECRET`) keeps data automatically fresh on Hobby tier without extra cost.

### 2.2 Server-Side Cache & Fallback Hierarchy

1. **Primary Durable Cache (Recommended for Production):** Upstash Redis / Vercel KV (REST-based, works across cold starts and all serverless regions) or Vercel Blob JSON document.
2. **Secondary Warm Cache:** In-process memory cache + `inFlightPromise` single-flight mutex (prevents concurrent visitors on a cold/stale spike from issuing parallel Codeforces calls).
3. **Final Guaranteed Fallback:** Bundled verified resume constants (`totalSolved: 202`, `rating: 1090`, `handle: 'parth_mane6'`, `codolioHandle: 'static_2007'`) with `sourceMode: 'fallback-baseline'` and `isStale: true` so the page never renders blank or throws unhandled errors.

---

## 3. Revised Folder Structure (Live Stats Additions)

```text
api/
├── coding-stats.ts                 # GET handler
├── coding-stats/
│   └── refresh.ts                  # POST cooldown-gated manual refresh handler
├── cron/
│   └── sync-coding-stats.ts        # GET CRON_SECRET scheduled sync handler
└── _lib/
    ├── config.ts                   # Handles, URLs, TTL (15m), cooldown (5m), fallback baseline
    ├── types.ts                    # Server-side raw/normalized types
    ├── cache.ts                    # KV/Redis + memory cache + single-flight lock
    ├── normalize.ts                # Merges adapter outputs into NormalizedCodingStats
    └── adapters/
        ├── types.ts                # CodingPlatformAdapter interface
        ├── codeforces.ts           # Official Codeforces REST adapter (>=2.1s pacing)
        └── codolio.ts              # Verified snapshot adapter (+ sync capability descriptor)

src/
├── types/
│   └── codingStats.ts              # Client-facing shared response types
├── services/
│   └── codingStatsClient.ts        # Typed fetch wrapper for /api/coding-stats & refresh
├── hooks/
│   └── useCodingStats.ts           # State machine: loading | fresh | stale | error + cooldown timer
├── data/
│   └── coding.ts                   # Profile links, handles, and initial fallback baseline
├── components/
│   └── coding/
│       ├── RatingChart.tsx (+ .module.css)
│       ├── ProblemList.tsx (+ .module.css)
│       └── PlatformBreakdown.tsx (+ .module.css)
└── sections/
    └── LiveCodingSection.tsx (+ .module.css)
```

---

## 4. Typed Interfaces (`src/types/codingStats.ts` & `api/_lib/adapters/types.ts`)

```ts
export type CodingPlatformId =
  | 'codolio'
  | 'codeforces'
  | 'leetcode'
  | 'codechef'
  | 'github';

export type PlatformSyncMode =
  | 'live-api'          // Official automated API (e.g., Codeforces)
  | 'verified-snapshot' // Verified baseline/snapshot where no public API exists (Codolio)
  | 'fallback-baseline' // Emergency bundled resume fallback
  | 'unavailable';

export interface PlatformProfileLink {
  platform: CodingPlatformId;
  label: string;
  handle: string;
  profileUrl: string;
}

export interface PlatformBreakdownItem {
  platform: CodingPlatformId;
  label: string;
  handle: string;
  profileUrl: string;
  syncMode: PlatformSyncMode;
  solvedCount?: number;
  rating?: number;
  maxRating?: number;
  rank?: string;
  lastSyncedAt?: string;
  note?: string;
}

export interface RatingPoint {
  contestId: number;
  contestName: string;
  rank: number;
  oldRating: number;
  newRating: number;
  delta: number;
  timestampIso: string;
}

export interface RecentAcceptedProblem {
  id: string;                 // Canonical key e.g. "2290-H-Extra Road"
  contestId?: number;
  index: string;
  name: string;
  rating?: number;
  tags: string[];
  language: string;
  solvedAtIso: string;
  problemUrl: string;
  platform: CodingPlatformId;
}

export interface NormalizedCodingStats {
  /** Verified aggregate solved total (Codolio baseline or live aggregate when supported) */
  totalSolvedOverall: number;
  totalSolvedSource: {
    platform: CodingPlatformId;
    syncMode: PlatformSyncMode;
    asOf: string;
    note: string;
  };
  /** Live Codeforces competitive stats */
  codeforces: {
    handle: string;
    profileUrl: string;
    syncMode: PlatformSyncMode;
    currentRating: number;
    maxRating: number;
    rank?: string;
    maxRank?: string;
    uniqueSolvedCount: number;
    acceptedSubmissionsCount?: number;
    ratedContestsCount: number;
    ratingHistory: RatingPoint[];
    recentAccepted: RecentAcceptedProblem[];
    lastSyncedAt?: string;
  };
  /** Platform breakdown strip (extensible for future LeetCode/CodeChef/GitHub adapters) */
  platforms: PlatformBreakdownItem[];
}

export interface CodingStatsApiResponse {
  data: NormalizedCodingStats;
  meta: {
    lastSyncedAt: string;
    isStale: boolean;
    staleReason?: string;
    cacheSource: 'durable-cache' | 'memory-cache' | 'live-fetch' | 'fallback-baseline';
    cooldownRemainingSeconds: number;
    nextRefreshAvailableAt?: string;
  };
}
```

### Extensible Server Adapter Contract (`api/_lib/adapters/types.ts`)

```ts
export interface AdapterFetchContext {
  handle: string;
  nowIso: string;
  signal?: AbortSignal;
}

export interface AdapterResult<TPayload> {
  platform: CodingPlatformId;
  syncMode: PlatformSyncMode;
  fetchedAtIso: string;
  ok: boolean;
  payload?: TPayload;
  error?: string;
}

export interface CodingPlatformAdapter<TPayload> {
  readonly id: CodingPlatformId;
  readonly label: string;
  readonly supportsAutomatedLiveSync: boolean;
  fetchStats(ctx: AdapterFetchContext): Promise<AdapterResult<TPayload>>;
}
```

Adding **LeetCode**, **CodeChef**, or **GitHub** later requires only implementing a new adapter conforming to `CodingPlatformAdapter`, registering it in `api/_lib/normalize.ts`, and appending its entry to `platforms` without rewriting UI components.

---

## 5. UI & State Specification (`LIVE CODING ACTIVITY`)

### 5.1 Displayed Elements
- **Headline & Controls:** `LIVE CODING ACTIVITY` heading, `Last synced` formatted timestamp, quiet `Refresh` button (respecting cooldown), and links to Codolio (`static_2007`) and Codeforces (`parth_mane6`).
- **Editorial Metrics Row:**
  - `Problems Solved (All Platforms)` → `202` *(labeled `Codolio Verified Snapshot · On-demand sync` unless automated sync is available)*
  - `Codeforces Current Rating` → live `rating` (`1090` fallback)
  - `Codeforces Max Rating` → live `maxRating` (`1090` fallback) + `rank` (`newbie`)
  - `Codeforces Solved` → live `uniqueSolvedCount` (`135` observed)
- **Platform Breakdown Strip:** Renders enabled `platforms` entries cleanly (`Codeforces — Live API`, `Codolio — Verified Snapshot`, ready for future platforms).
- **Rating Progression Chart (`RatingChart.tsx`):** Restrained SVG polyline/dots showing contest-by-contest progression (`399 → 722 → 1053 → 1087 → 1090`) with subtle gridlines, accessible `<figcaption>`/`<table>` toggle or `aria-label`, and hover/focus point detail.
- **Recent Accepted Problems (`ProblemList.tsx`):** Clean 5-row hairline list linking directly to each Codeforces problem, showing problem code, title, rating (if rated), language (`C++20`), and date.

### 5.2 Required UI States
1. **Loading:** Renders baseline/skeleton placeholders preserving layout geometry (zero layout shift).
2. **Fresh:** Shows exact `Last synced` timestamp and active `Refresh` trigger.
3. **Stale:** Displays cached metrics + non-alarmist caption (`Cached data from <timestamp> — live upstream sync temporarily unavailable`).
4. **Cooldown Active:** Disables manual refresh button cleanly and shows remaining cooldown (`Refresh available in Xm`).
5. **Error / Completely Unavailable:** Falls back to verified resume baseline (`202` overall, `1090` CF rating) with explicit fallback note and working direct links to Codeforces & Codolio.

---

## 6. Environment Variables & Secrets

| Variable | Scope | Purpose |
| --- | --- | --- |
| `CODEFORCES_HANDLE` | Server (`api/`) | Defaults to `parth_mane6` |
| `CODOLIO_HANDLE` | Server (`api/`) | Defaults to `static_2007` |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` *(or `UPSTASH_REDIS_REST_*`)* | Server only (never `VITE_*`) | Durable serverless cache & cooldown persistence |
| `CRON_SECRET` | Server only (never `VITE_*`) | Authorizes `/api/cron/sync-coding-stats` |

---

## 7. Acceptance & Verification Test Plan (Mandatory before Release)

| # | Acceptance Requirement | How to Test & Verify |
| --- | --- | --- |
| **AC-1** | **New Codeforces submission updates portfolio** | Mock or observe `user.status` returning a new `OK` problem (`uniqueSolvedCount` increments and new problem appears at top of `Recent Accepted Problems`); verify after cache TTL expires or authorized cron/refresh runs that UI displays the updated problem and count without editing source code. |
| **AC-2** | **Rating change reflects after successful refresh** | Mock or observe `user.info` & `user.rating` returning an updated contest rating; verify `currentRating`, `maxRating` (if peak), and `RatingChart` final point update dynamically after refresh. |
| **AC-3** | **Aggregate Codolio stats update when supported sync is available** | Verify `CodolioAdapter` returns verified snapshot data transparently (`sourceMode: 'verified-snapshot'`) without scraping/auth bypass, and confirm unit test proves swapping the adapter payload updates `totalSolvedOverall` and `platforms` cleanly without UI code changes. |
| **AC-4** | **Visitors see last synchronization time** | Verify `meta.lastSyncedAt` renders visibly in `LIVE CODING ACTIVITY` in both fresh and stale states. |
| **AC-5** | **Site works when external API is unavailable** | Simulate Codeforces HTTP `503` / timeout / `"Call limit exceeded"`: confirm `GET /api/coding-stats` returns HTTP `200` with cached/baseline data (`isStale: true`) and UI renders cleanly without crashing. |
| **AC-6** | **Cached statistics remain visible during temporary failures** | Populate cache (`uniqueSolvedCount = 136`, `rating = 1120`), then simulate upstream failure: confirm API serves the cached `136` / `1120` payload (not regressing to `1090`) while setting `isStale: true`. |
| **AC-7** | **Multiple visitors do not trigger excessive API calls** | Fire concurrent `GET /api/coding-stats` requests on stale cache and rapid `POST /api/coding-stats/refresh` calls: confirm single-flight locking issues at most **1** upstream Codeforces sequence (`>= 2.1s` spaced), and subsequent refresh clicks inside cooldown (`300s`) hit **0** upstream calls. |
| **AC-8** | **Zero credentials exposed in browser code** | Run `npm run build` and inspect `dist/assets/*.js`: confirm zero occurrences of `CRON_SECRET`, `KV_REST_API_TOKEN`, `UPSTASH_`, or any Codolio session/auth tokens, and confirm no direct `codeforces.com/api` or `codolio.com` XHR/fetch calls originate from client JS. |
