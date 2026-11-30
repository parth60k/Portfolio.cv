# Content Maintenance Guide — Parth Mane Portfolio

This portfolio separates **editorial data** (`src/data/*.ts`), **live coding API configuration** (`src/data/coding.ts` & `api/_lib/config.ts`), and **UI components** (`src/components/`, `src/sections/`).

**Golden rule:** Adding or updating a resume bullet, project, achievement, leadership role, skill, or education item requires editing **only** the corresponding TypeScript file in `src/data/`—never a React component.

---

## 1. Content Integrity Rules

Before committing any update:
1. **No invented facts:** Never fabricate metrics, dates, technologies, user counts, or awards.
2. **Distinguish team vs. individual work:** Explicitly qualify collaborative work (e.g., YOJAK Virtual Lab modules across the intern team vs. your individual Google Sheets/Docs/Autocrat automation).
3. **Preserve prototype & simulation boundaries:** If a hackathon demo simulates blockchain transactions or uses local state (e.g., AI Campus Assistant simulated transactions), keep that caveat explicit.
4. **Keep `published: false` on incomplete projects:** Do not flip `published` to `true` until repository URLs, exact role, stack, and summary are verified.
5. **Do not manually edit live Codeforces numbers to chase submissions:** Let `/api/coding-stats` pull live Codeforces metrics automatically; `src/data/coding.ts` holds fallback baseline defaults only.
6. **Never commit secrets or private info:** Do not add private phone numbers (unless explicitly approved), `.env` secrets, or Codolio cookies/credentials.

---

## 2. File-by-File Update Reference

### 2.1 `src/data/profile.ts`
Update hero positioning, bio summary, location, public email, or social links.

```ts
import type { ProfileData } from '../types/content';

export const profile: ProfileData = {
  name: 'Parth Mane',
  headline: 'Building backend APIs, AI tools, and practical full-stack software.',
  tagline: 'Computer Science Undergraduate · Backend & Full-Stack Engineering',
  summary:
    'Computer Science undergraduate with hands-on experience building backend APIs and full-stack applications through internships and hackathon projects. Experienced in REST APIs, database design, role-based access control and AI integrations, with a CodeSprint 2026 Top 35 finalist achievement.',
  location: 'Pune, India',
  domain: 'parth.zya.me',
  email: 'parthmane140@gmail.com',
  // resumeUrl: '/resume.pdf', // Uncomment once a final public PDF exists in public/
  socials: [
    { label: 'GitHub', url: 'https://github.com/parth60k' },
    { label: 'LinkedIn', url: 'https://linkedin.com/in/parth-mane-b28287367' },
    { label: 'Codolio', url: 'https://codolio.com/profile/static_2007' },
    { label: 'Codeforces', url: 'https://codeforces.com/profile/parth_mane6' },
  ],
};
```

### 2.2 `src/data/experience.ts`
Add an object with a unique `id` to add a role. Optional fields (`links`, `location`, `collaborativeNote`) omit cleanly if unused.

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
];
```

### 2.3 `src/data/projects.ts`
Use stable `id` slugs and `published: true` only when all displayed claims are verified. Set `featured: true` for flagship editorial highlights.

```ts
import type { ProjectItem } from '../types/content';

// Example entry structure:
const exampleProject: ProjectItem = {
  id: 'kinova',
  name: 'KINOVA',
  tagline: 'Family Care Coordination Platform',
  recognition: 'CodeSprint 2026 Finalist — Top 35 of 1,500+ ideas',
  description:
    'Family care coordination platform with role-based permissions, guarded APIs, and durable persistence for care tasks and medication schedules.',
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
  // repositoryUrl: 'https://github.com/...',
  // liveUrl: 'https://...',
  // coverImage: '/images/kinova-cover.webp',
  // coverAlt: 'Kinova care circle dashboard overview',
  status: 'in-progress',
  year: '2026',
  featured: true,
  published: true,
};
```

### 2.4 `src/data/achievements.ts`

```ts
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
```

### 2.5 `src/data/leadership.ts`

```ts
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
    year: '2026',
    kind: 'program',
  },
  {
    id: 'nvidia-6g',
    organization: 'NVIDIA 6G Developer Program',
    role: 'Program Participant',
    kind: 'program',
  },
];
```

### 2.6 `src/data/skills.ts` & `src/data/education.ts`

- Add or remove strings inside `items: [...]` in `skills.ts` without proficiency percentages.
- Update `education.ts` entries (`institution`, `degree`, `field`, `startYear`, `endYear`, `gpa`).

### 2.7 `src/data/coding.ts` & Codolio Verified Snapshot

- `src/data/coding.ts` holds profile links and **fallback baseline defaults** (`totalSolvedOverall: 202`, `codeforcesRating: 1090`).
- **How to refresh Codolio aggregate totals honestly:** Because Codolio has no official public API and uses on-demand sync when logged into your Codolio profile (`15-minute` cooldown), log in to `https://codolio.com/profile/static_2007` to trigger Codolio's own sync, then update the verified Codolio snapshot constant (`CODOLIO_VERIFIED_SNAPSHOT` in `api/_lib/config.ts` and `src/data/coding.ts`) with the new total and `asOf` date (or via future KV snapshot tool). Codeforces rating, rank, solved count, contest history, and recent accepted submissions update automatically without manual edits.

---

## 3. Verification After Any Content Edit

```powershell
npx tsc --noEmit
npm run build
```

Verify in local preview (`npm run preview` or `vercel dev` if testing `/api/coding-stats`) across `1440px`, `768px`, and `360px` before pushing to GitHub.
