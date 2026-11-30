# Implementation Readiness Report — Parth Mane Portfolio (`parth.zya.me`)

**Date:** 2026-11-30  
**Phase:** Phase 0.5 (Updated with Resume Baseline & Live Coding Statistics Architecture)  
**Status:** Architecture & content specifications complete; **awaiting Parth's approval before Phase 1 code creation**.

---

## 1. Confirmed Technical Stack (Final)

| Layer | Confirmed Choice | Notes |
| --- | --- | --- |
| **Frontend** | React + Vite + TypeScript | Matches `03-ARCHITECTURE.md`; verified local toolchain (`Node.js v24.13.1`, `npm 11.8.0`). |
| **Styling** | **CSS Modules + CSS variables** | Single styling system (`tokens.css`, `globals.css`, `*.module.css`). Tailwind CSS is **not** used. |
| **Standard Animation** | **Motion for React** (`motion`) | Entrance reveals, list staggers, subtle hover feedback, reduced-motion aware. |
| **Advanced Animation** | **GSAP** *(only if genuinely required)* | Deferred to Phase 5 evaluation. |
| **Live Stats Backend** | **Vercel Serverless Functions (`api/`)** | Official Codeforces REST adapter + verified Codolio snapshot adapter + server cache + manual refresh cooldown. |
| **Cache Storage** | Upstash Redis / Vercel KV (or Blob) + in-memory + static fallback | Ensures multi-visitor protection and graceful stale fallback across cold starts. |
| **Deployment & Domain** | **Vercel** first (`*.vercel.app`), **`parth.zya.me`** later | Avoids InfinityFree/ByetHost `/aes.js` DNS gate delaying launch. |
| **Exclusions** | No CMS DB, no auth, no admin dashboard | Admin (`Phase 7`) explicitly deferred. |

---

## 2. Final Folder Structure

```text
e:\portfolio\
├── api/
│   ├── coding-stats.ts
│   ├── coding-stats/
│   │   └── refresh.ts
│   ├── cron/
│   │   └── sync-coding-stats.ts
│   └── _lib/
│       ├── config.ts
│       ├── types.ts
│       ├── cache.ts
│       ├── normalize.ts
│       └── adapters/
│           ├── types.ts
│           ├── codeforces.ts
│           └── codolio.ts
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   ├── sitemap.xml
│   └── images/                        # Verified screenshots/assets once supplied
├── src/
│   ├── app/
│   │   └── App.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── PageShell.tsx (+ .module.css)
│   │   │   ├── Navigation.tsx (+ .module.css)
│   │   │   └── Footer.tsx (+ .module.css)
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
│   │   └── coding.ts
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
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── vercel.json
├── CONTENT_GUIDE.md
├── CONTENT_VERIFICATION_REPORT.md
├── IMPLEMENTATION_READINESS.md
├── LIVE_STATS_INTEGRATION.md
├── PROJECT_STATUS.md
├── README.md                          # Phase 6
└── CHANGELOG.md                       # Phase 6
```

---

## 3. Page Section Sequence (Visual Chapters)

| # | Section | Surface | Summary |
| --- | --- | --- | --- |
| 0 | `Navigation` | Dark ink | Compact bar + accessible mobile menu drawer (`#about`, `#experience`, `#work`, `#coding`, `#contact`). |
| 1 | `HeroSection` | `--color-ink` (`#090909`) | Oversized typographic identity (`Parth Mane`), concise summary, `Pune, India`, CTAs + GitHub/LinkedIn/Codolio/Codeforces links. |
| — | `Marquee` divider | `--color-panel` (`#141414`) | Subtle discipline strip (`aria-hidden` duplicates, pauses under reduced motion). |
| 2 | `AboutSection` | `--color-paper` (`#F1EFE8`) | Editorial narrative, technical focus areas, DYPIU context. |
| 3 | `ExperienceSection` | `--color-paper-muted` (`#E5E1D7`) | **FLYRANK AI** (`August 2026 – Present`) & **YOJAK** (`May 2026 – July 2026`) with clear individual vs. collaborative scope. |
| 4 | `SelectedWorkSection` | `--color-ink` (`#090909`) | **KINOVA**, **HUMIFIED**, and **AI CAMPUS ASSISTANT** (explicitly marking simulated on-chain tx); conditional candidates gated by `published: false`. |
| 5 | `AchievementsSection` | `--color-panel` (`#141414`) | **CodeSprint 2026** (`Finalist — Top 35 of 1,500+ ideas`, Team Outlaw Builders, UPES Dehradun). |
| 6 | `LeadershipSection` | `--color-paper` (`#F1EFE8`) | **KUG Pune**, **Google ELP Pune Circle**, **GSSoC 2026 Contributor Track**, **NVIDIA 6G Developer Program**. |
| 7 | `LiveCodingSection` | `--color-panel` (`#141414`) | **`LIVE CODING ACTIVITY`** — live Codeforces metrics, rating progression SVG chart, recent accepted problems, Codolio aggregate baseline (`202`), last-synced timestamp, cooldown refresh, fallback/error states. |
| 8 | `SkillsSection` | `--color-paper` (`#F1EFE8`) | Categorized skills (Languages, Frontend, Backend & Databases, Tools, Additional — no percentages). |
| 9 | `EducationSection` | `--color-paper-muted` (`#E5E1D7`) | DY Patil International University, Pune · B.Tech Computer Science (`2025–2029`) · First-year CGPA `9.10`. |
| 10 | `ContactSection` & `Footer` | `--color-ink` (`#090909`) | Email, LinkedIn, GitHub, Codolio, Codeforces, optional Resume PDF (phone excluded unless approved). |

---

## 4. Shared Component Inventory

| Component | Layer | Key Behaviour & Edge Cases |
| --- | --- | --- |
| `PageShell` | `layout` | Semantic landmarks, skip-to-content link, container rhythm. |
| `Navigation` | `layout` | Sticky compact nav, mobile drawer with `Escape` key & focus trap/return. |
| `Footer` | `layout` | Minimal colophon + direct profile links. |
| `Button` | `ui` | Link/button polymorphism, `:focus-visible` ring, external link indicator. |
| `SectionLabel` | `ui` | Monospace index (`01 / ...`) + editorial heading. |
| `Reveal` | `ui` | Motion viewport reveal with reduced-motion bypass (never leaves elements stuck invisible). |
| `Marquee` | `ui` | CSS-keyframe strip with `aria-hidden="true"` clone and reduced-motion pause. |
| `FeaturedProject`, `ProjectRow`, `ProjectMeta` | `work` | Asymmetric featured layout + compact secondary rows; omit missing images/links cleanly; displays `caveat` banner/caption (e.g. simulated tx). |
| `ExperienceEntry` | `experience` | Renders role, dates, bullets, optional `collaborativeNote`, and stack pills. |
| `AchievementEntry`, `LeadershipEntry` | `achievements` / `leadership` | Editorial hairline rows distinguishing awards, finalist status, leadership roles, and programs. |
| `RatingChart`, `ProblemList`, `PlatformBreakdown` | `coding` | Restrained SVG rating progression chart with accessible data summary, recent accepted problem links, and platform breakdown distinguishing live APIs from verified snapshots. |

---

## 5. Animation Implementation Strategy

- **Motion for React (`motion/react`):** Section entrances, staggered lists, subtle SVG point reveals, wrapped in `<MotionConfig reducedMotion="user">` + `useReducedMotion.ts`.
- **CSS:** Marquee scrolling, link underlines, hairline border transitions.
- **GSAP:** Not installed in Phases 1–4; evaluate in Phase 5 only if a specific sequence requires it.
- **Performance & Accessibility:** Compositor properties (`transform`, `opacity`) only; zero scroll-jacking; full instant visibility under `prefers-reduced-motion`.

---

## 6. Content-Data Structure & Final Typed Schemas

### 6.1 `src/types/content.ts` & `src/types/codingStats.ts`
Defined completely in [03-ARCHITECTURE.md](file:///E:/portfolio/03-ARCHITECTURE.md) §5 and [LIVE_STATS_INTEGRATION.md](file:///E:/portfolio/LIVE_STATS_INTEGRATION.md) §4.

### 6.2 Verified-Only Example Objects (Derived Strictly from Resume + Verified Repos)

#### `src/data/profile.ts`
```ts
import type { ProfileData } from '../types/content';

export const profile: ProfileData = {
  name: 'Parth Mane',
  headline: 'Building backend APIs, AI tools, and practical full-stack systems.',
  tagline: 'Computer Science Undergraduate · Backend & Full-Stack Engineering',
  summary:
    'Computer Science undergraduate with hands-on experience building backend APIs and full-stack applications through internships and hackathon projects. Experienced in REST APIs, database design, role-based access control and AI integrations, with a CodeSprint 2026 Top 35 finalist achievement.',
  location: 'Pune, India',
  domain: 'parth.zya.me',
  email: 'parthmane140@gmail.com',
  // phone intentionally omitted unless Parth approves public display
  // resumeUrl omitted until a public PDF is placed in public/
  socials: [
    { label: 'GitHub', url: 'https://github.com/parth60k' },
    { label: 'LinkedIn', url: 'https://linkedin.com/in/parth-mane-b28287367' },
    { label: 'Codolio', url: 'https://codolio.com/profile/static_2007' },
    { label: 'Codeforces', url: 'https://codeforces.com/profile/parth_mane6' },
  ],
};
```

#### `src/data/experience.ts`
```ts
import type { ExperienceItem } from '../types/content';

export const experience: ExperienceItem[] = [
  {
    id: 'flyrank-ai',
    organization: 'FLYRANK AI',
    role: 'AI Intern — Backend AI Engineering',
    startDate: 'August 2026',
    endDate: 'Present',
    responsibilities: [
      'Built a RESTful Task CRUD API with Node.js and Express.js.',
      'Implemented GET, POST, PUT and DELETE endpoints backed by SQLite.',
      'Documented endpoints with Swagger.',
      'Tested request/response behaviour using Postman and curl.',
      'Debugged and validated backend workflows.',
    ],
    technologies: ['Node.js', 'Express.js', 'SQLite', 'Swagger', 'Postman', 'curl'],
  },
  {
    id: 'yojak',
    organization: 'YOJAK',
    role: 'Content & Automation Intern',
    startDate: 'May 2026',
    endDate: 'July 2026',
    location: 'Pune',
    responsibilities: [
      'Created curriculum-aligned resources for an E-Resources platform serving 500+ students.',
      'Collaborated on interactive Virtual Lab modules.',
      'Automated admission document generation using Google Sheets, Google Docs and Autocrat.',
      'Reduced manual processing time by 80%.',
      'Digitized and verified 500 student records.',
    ],
    collaborativeNote: 'Virtual Lab modules were built collaboratively with the YOJAK intern team.',
    technologies: ['Google Sheets', 'Google Docs', 'Autocrat', 'HTML', 'CSS', 'JavaScript'],
  },
];
```

#### `src/data/projects.ts`
```ts
import type { ProjectItem } from '../types/content';

export const projects: ProjectItem[] = [
  {
    id: 'kinova',
    name: 'KINOVA',
    tagline: 'Family Care Coordination Platform',
    recognition: 'CodeSprint 2026 Finalist — Top 35 of 1,500+ ideas',
    event: 'CodeSprint 2026, UPES Dehradun',
    description:
      'Family care coordination platform with role-based access control, guarded APIs, and PostgreSQL persistence for care tasks and medication schedules.',
    technologies: [
      'React',
      'TypeScript',
      'Node.js',
      'Express',
      'Supabase',
      'PostgreSQL',
      'Zod',
      'Render',
      'Cloudflare Pages',
    ],
    highlights: [
      'Role-based access control across owner, family member, caretaker and recipient roles.',
      'Supabase authentication guarding API routes.',
      'Express REST endpoints with Zod request validation.',
      'PostgreSQL persistence for care tasks and medication schedules.',
      'API deployed on Render and frontend on Cloudflare Pages.',
    ],
    status: 'in-progress',
    year: '2026',
    featured: true,
    published: true,
    // repositoryUrl / liveUrl / coverImage omitted until Parth supplies public URLs/screenshots
  },
  {
    id: 'humified',
    name: 'HUMIFIED',
    tagline: 'AI Prompt Coach',
    event: 'IIIT Pune HCI Hackathon',
    description:
      'Gemini-powered prompt evaluation and question-driven coaching web application built around a seven-dimensional Prompt DNA framework.',
    technologies: ['React 19', 'TypeScript', 'TanStack Start', 'Tailwind CSS v4', 'AI SDK', 'Gemini'],
    highlights: [
      'Developed a Gemini-powered prompt evaluation system.',
      'Seven-dimensional Prompt DNA framework.',
      'Question-driven prompt coaching instead of silent rewriting.',
      'Before/after comparison and multi-target prompt export.',
    ],
    repositoryUrl: 'https://github.com/parth60k/IIIT-Pune-HCI-',
    liveUrl: 'https://iiit-pune-hci.vercel.app',
    status: 'prototype',
    year: '2026',
    featured: true,
    published: true,
  },
  {
    id: 'ai-campus-assistant',
    name: 'AI CAMPUS ASSISTANT',
    tagline: 'Student Productivity & Monad Testnet Prototype',
    event: 'Monad Blitz Pune Hackathon',
    description:
      'Gemini-powered student toolkit with attendance tracking, assignment planning, club matching, syllabus parsing, certificate evaluation, and wallet sign-in.',
    technologies: ['Gemini API', 'Ethers.js', 'Monad Testnet'],
    highlights: [
      'Gemini-powered student tools for attendance tracking, assignment planning, club matching, timetable/syllabus parsing and certificate evaluation.',
      'Wallet-based sign-in with Ethers.js.',
    ],
    caveat: 'On-chain certificate transactions are simulated in the demo (not production blockchain transactions).',
    repositoryUrl: 'https://github.com/parth60k/monad-blitz-pune',
    liveUrl: 'https://monad-blitz-ruddy.vercel.app',
    status: 'prototype',
    year: '2026',
    featured: false,
    published: true,
  },
  {
    id: 'pickpoint',
    name: 'PICKPOINT',
    technologies: [],
    featured: false,
    published: false, // Conditional until Parth supplies repository & verified details
  },
  {
    id: 'vericove',
    name: 'VERICOVE',
    technologies: ['Vite', 'JavaScript', 'CSS', 'Motion', 'Supabase'],
    repositoryUrl: 'https://github.com/parth60k/Vericove',
    liveUrl: 'https://vericove.vercel.app',
    featured: false,
    published: false, // Conditional until Parth confirms hackathon details & individual contribution
  },
];
```

#### `src/data/achievements.ts`, `src/data/leadership.ts`, `src/data/skills.ts`, `src/data/education.ts`, `src/data/coding.ts`
```ts
// src/data/achievements.ts
import type { AchievementItem } from '../types/content';

export const achievements: AchievementItem[] = [
  {
    id: 'codesprint-2026',
    title: 'CodeSprint 2026',
    organization: 'UPES Dehradun',
    result: 'Finalist — Top 35 of 1,500+ ideas',
    team: 'Team Outlaw Builders',
    year: '2026',
    location: 'Dehradun',
    projectId: 'kinova',
    projectName: 'Kinova',
  },
];

// src/data/leadership.ts
import type { LeadershipItem } from '../types/content';

export const leadership: LeadershipItem[] = [
  {
    id: 'kug-pune',
    organization: 'Kotlin User Group (KUG), Pune',
    role: 'Community Management Member — Core Team',
    startDate: 'October 2026',
    endDate: 'Present',
    kind: 'leadership',
  },
  {
    id: 'google-elp-pune',
    organization: 'Google ELP Pune Circle',
    role: 'ELP Circle Campus Lead, DYPIU',
    startDate: 'April 2026',
    endDate: 'October 2026',
    kind: 'leadership',
  },
  {
    id: 'gssoc-2026',
    organization: 'GSSoC 2026',
    role: 'Contributor Track',
    kind: 'program',
  },
  {
    id: 'nvidia-6g',
    organization: 'NVIDIA 6G Developer Program',
    role: 'Program Participant',
    kind: 'program',
  },
];

// src/data/skills.ts
import type { SkillGroup } from '../types/content';

export const skills: SkillGroup[] = [
  { id: 'languages', category: 'Languages', items: ['C++', 'JavaScript', 'TypeScript', 'Python', 'C'] },
  { id: 'frontend', category: 'Frontend', items: ['React', 'Next.js', 'HTML5', 'CSS3', 'Tailwind CSS'] },
  {
    id: 'backend-databases',
    category: 'Backend & Databases',
    items: ['Node.js', 'Express.js', 'REST APIs', 'SQLite', 'PostgreSQL', 'Supabase', 'Firebase Firestore'],
  },
  {
    id: 'tools',
    category: 'Tools',
    items: ['Git', 'GitHub', 'Docker', 'Postman', 'Swagger', 'curl', 'npm', 'Vite', 'Render', 'Cloudflare Pages'],
  },
  {
    id: 'additional',
    category: 'Additional',
    items: ['Authentication and Authorization', 'API Design', 'Gemini API', 'OpenAI API', 'Ethers.js'],
  },
];

// src/data/education.ts
import type { EducationItem } from '../types/content';

export const education: EducationItem[] = [
  {
    id: 'dypiu-btech',
    institution: 'DY Patil International University, Pune',
    degree: 'B.Tech',
    field: 'Computer Science',
    startYear: '2025',
    endYear: '2029',
    location: 'Pune, India',
    gpa: 'First-year CGPA: 9.10',
  },
];

// src/data/coding.ts (fallback baseline + links; live metrics fetched from /api/coding-stats)
export const codingFallbackConfig = {
  codolio: {
    handle: 'static_2007',
    profileUrl: 'https://codolio.com/profile/static_2007',
    baselineTotalSolved: 202,
    baselineAsOf: '2026-11-30',
  },
  codeforces: {
    handle: 'parth_mane6',
    profileUrl: 'https://codeforces.com/profile/parth_mane6',
    baselineRating: 1090,
  },
} as const;
```

---

## 7. Responsive Implementation Considerations

- Test breakpoints: `1440px`, `1024px`, `768px`, `390px`, `360px`.
- Fluid `clamp()` scales prevent display headline clipping at `360px`.
- `min-width: 0` across all grid/flex tracks, responsive `RatingChart` SVG (`viewBox` scaling), single-column stacking for `LiveCodingSection` metrics and `ProblemList` rows on mobile, `>=44px` touch controls, and zero horizontal overflow.

---

## 8. Vercel Deployment Approach

1. Initialize Git in `E:\portfolio` and push to a new repo under `https://github.com/parth60k`.
2. Deploy **both** Vite SPA (`npm run build` → `dist/`) and Vercel Serverless Functions (`api/**/*.ts`) to Vercel (`*.vercel.app` first).
3. Configure `vercel.json`:
   - Daily Hobby cron (`"0 2 * * *"` targeting `/api/cron/sync-coding-stats`) protected by `CRON_SECRET`. *(Note: Vercel Hobby rejects sub-daily crons; stale-while-revalidate on `/api/coding-stats` + optional GitHub Actions ping handles intra-day freshness.)*
4. Provision Upstash Redis / Vercel KV (or Blob) env vars server-side (`KV_REST_API_URL`, `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_*`) for durable cache + cooldown persistence across serverless cold starts.
5. Configure `parth.zya.me` DNS/cutover only after the Vercel deployment and `/api/coding-stats` endpoints are verified live.

---

## 9. Remaining Blockers

| Item | Impact | Blocks Phase 1? |
| --- | --- | --- |
| **Parth's approval to start Phase 1** | Hard phase gate (`Phase 0.5 → Phase 1`). | **Yes** |
| **Upstash/Vercel KV decision for durable cache** | Needed before Phase 3/6 serverless deploy (local dev & memory cache work without it). | No |
| **PickPoint repo & Vericove confirmation** | Kept safely hidden behind `published: false`. | No |
| **Kinova public repo/live URL & project screenshots** | Optional enhancements; cards render cleanly without images initially. | No |
| **Public phone display / Resume PDF / Best Social Welfare wording** | Excluded cleanly unless Parth explicitly supplies/approves them. | No |

---

## 10. Phase-Wise Execution Sequence

1. **Phase 1 — Foundation & Design Tokens:** `git init`, React + Vite + TS + CSS Modules scaffold, `tokens.css` & `globals.css`, `PageShell`, `Navigation`, `Footer`. Verify build & TS.
2. **Phase 2 — Hero & Visual Language:** `HeroSection`, `SectionLabel`, `Reveal`, `Marquee`, reduced-motion support, mobile overflow check.
3. **Phase 3 — Core Sections & Live Coding Activity:** Build `About`, `Experience`, `SelectedWork`, `Achievements`, `Leadership`, `LiveCodingSection` + `api/coding-stats` serverless endpoints & adapters, `Skills`, `Education`, `Contact`.
4. **Phase 4 — Data Modules & Maintenance Verification:** Finalize `src/data/*.ts`, confirm `CONTENT_GUIDE.md` matches implemented types, run temporary entry insertion/removal check.
5. **Phase 5 — Motion & Visual Refinement:** Refine Motion reveals/staggers, chart polish, evaluate GSAP need (likely unnecessary), audit reduced-motion & mobile FPS.
6. **Phase 6 — QA, SEO & Vercel Deployment:** Responsive QA (`1440`–`360`), run all 8 Live Coding acceptance tests (`AC-1`..`AC-8`), SEO/OG/favicon/sitemap, `README.md`, `CHANGELOG.md`, deploy to Vercel (`*.vercel.app` verified), then plan `parth.zya.me` cutover.
7. **Phase 7 — Future Admin Proposal (Post-launch only):** Separate architecture proposal for private CMS/admin.
