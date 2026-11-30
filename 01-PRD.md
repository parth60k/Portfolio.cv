# Product Requirements Document — Parth Mane Portfolio

## 1. Product summary

Build a personal engineering portfolio for Parth Mane (`parth.zya.me`, deploying first to Vercel).
The site should communicate technical interests, real internship experience, selected projects, meaningful achievements, leadership involvement, and live competitive-programming activity through a distinctive, cinematic editorial experience.

This is not a generic resume template, a SaaS landing page, or a project-card dump. It is a curated personal identity and engineering work archive backed by verified facts and live official coding-platform data.

## 2. Goals

### Primary goals

1. Present Parth's identity, background, and current technical direction clearly.
2. Make FlyRank AI and YOJAK internship experience easy to understand and verify while separating individual contributions from collaborative work.
3. Showcase high-signal projects (`Kinova`, `Humified`, `AI Campus Assistant`, and conditional candidates once confirmed) with accurate technical context and honest prototype boundaries.
4. Present the CodeSprint 2026 finalist achievement and community leadership roles accurately.
5. Integrate automated, server-cached **Live Coding Activity** statistics (Codeforces live API + Codolio verified baseline/supported sync architecture) so solved counts and ratings stay current without manual edits.
6. Make future portfolio content updates straightforward through typed TypeScript data files.
7. Deliver a fast, responsive, accessible site on Vercel first, with `parth.zya.me` configured afterward.

### Secondary goals

- Create a foundation for future detailed project case studies.
- Keep the content layer ready for a future private admin interface.
- Keep the live coding statistics layer extensible via platform adapters (`Codolio`, `Codeforces`, `LeetCode`, `CodeChef`, `GitHub`).

### Non-goals for initial release

- No admin dashboard.
- No relational database or CMS for editorial portfolio content.
- No user authentication or login flows.
- No server-backed contact form.
- No heavy 3D/WebGL experience unless the core site is complete and performance remains strong.
- No undocumented Codolio scraping, DOM scraping, or credential-based bypassing.

*(Note: Minimal Vercel serverless endpoints and an optional serverless key-value cache are explicitly in scope solely for the **Live Coding Activity** integration.)*

## 3. Audience

- Technical recruiters and internship hiring teams.
- Engineering managers and software developers.
- Hackathon organizers and collaborators.
- Technology communities and peers.

## 4. Positioning and voice

Position Parth as a Computer Science undergraduate with hands-on experience building backend APIs and full-stack applications through internships and hackathon projects—specifically REST APIs, database design, role-based access control, and AI integrations.

Tone:
- Direct, technical, practical, and honest.
- Confident without exaggeration.
- Specific rather than buzzword-heavy.
- No claims of seniority, proficiency percentages, or unsupported expertise.
- Avoid generic phrases such as "passionate visionary" and "revolutionizing the future."

Confirmed summary baseline:
> Computer Science undergraduate with hands-on experience building backend APIs and full-stack applications through internships and hackathon projects. Experienced in REST APIs, database design, role-based access control and AI integrations, with a CodeSprint 2026 Top 35 finalist achievement.

## 5. Information architecture

Initial experience is a polished single-page portfolio with anchor navigation. Separate project-detail routes may be added later only if content justifies them.

### 5.1 Hero

- Name (`Parth Mane`), location (`Pune, India`), and concise positioning.
- Short supporting introduction.
- Primary action to explore selected work.
- Secondary contact action.
- Direct profile links: GitHub (`https://github.com/parth60k`), LinkedIn (`https://linkedin.com/in/parth-mane-b28287367`), Codolio (`https://codolio.com/profile/static_2007`), Codeforces (`https://codeforces.com/profile/parth_mane6`).
- Optional availability indicator only when accurate.
- Strong typography and cinematic visual composition.

### 5.2 About

- Concise technical introduction grounded in Parth's confirmed summary.
- Current education context (`DY Patil International University, Pune`, `B.Tech Computer Science`, `2025–2029`).
- Areas of technical focus (Backend APIs, databases, RBAC, AI integrations, full-stack execution, DSA/CP).
- Editable in `src/data/profile.ts`.

### 5.3 Experience

Initial verified entries:
1. **FLYRANK AI** — `AI Intern — Backend AI Engineering` (`August 2026 – Present`)
   - Built a RESTful Task CRUD API with Node.js and Express.js.
   - Implemented `GET`, `POST`, `PUT`, and `DELETE` endpoints backed by SQLite.
   - Documented endpoints with Swagger.
   - Tested request/response behaviour using Postman and curl.
   - Debugged and validated backend workflows.
2. **YOJAK** — `Content & Automation Intern` (`May 2026 – July 2026`, `Pune`)
   - Created curriculum-aligned resources for an E-Resources platform serving 500+ students.
   - Collaborated on interactive Virtual Lab modules.
   - Automated admission document generation using Google Sheets, Google Docs, and Autocrat, reducing manual processing time by 80% and digitizing/verifying 500 student records.

Preserve clear wording distinguishing individual deliverables from collaborative team modules.

### 5.4 Selected work

Confirmed initial projects:
1. **KINOVA — Family Care Coordination Platform**
   - Recognition: `CodeSprint 2026 Finalist — Top 35 of 1,500+ ideas`.
   - Stack: `React`, `TypeScript`, `Node.js`, `Express`, `Supabase`, `PostgreSQL`, `Zod`, `Render`, `Cloudflare Pages`.
   - Verified details: Role-based access control across owner, family member, caretaker, and recipient roles; Supabase authentication guarding API routes; Express REST endpoints with Zod request validation; PostgreSQL persistence for care tasks and medication schedules; API deployed on Render and frontend on Cloudflare Pages.
2. **HUMIFIED — AI Prompt Coach**
   - Event: `IIIT Pune HCI Hackathon`.
   - Stack: `React 19`, `TypeScript`, `TanStack Start`, `Tailwind CSS v4`, `AI SDK`, `Gemini`.
   - Verified details: Gemini-powered prompt evaluation system, seven-dimensional Prompt DNA framework, question-driven prompt coaching, before/after comparison, and prompt export.
   - Links: `https://github.com/parth60k/IIIT-Pune-HCI-`, `https://iiit-pune-hci.vercel.app`.
3. **AI CAMPUS ASSISTANT**
   - Event: `Monad Blitz Pune Hackathon`.
   - Resume-declared stack: `Gemini API`, `Ethers.js`, `Monad Testnet` *(repository README also lists React, TypeScript, Tailwind CSS, Framer Motion, Node.js, Express.js, MongoDB; see `CONTENT_VERIFICATION_REPORT.md` for codebase discrepancy notes)*.
   - Verified details: Gemini-powered student tools for attendance tracking, assignment planning, club matching, timetable/syllabus parsing, and certificate evaluation; wallet-based sign-in with Ethers.js. **On-chain certificate transactions are simulated in the demo** and must never be described as production blockchain transactions.
   - Links: `https://github.com/parth60k/monad-blitz-pune`, `https://monad-blitz-ruddy.vercel.app`.

Conditional project candidates (excluded via `published: false` until confirmed):
- **PickPoint** — pending repository handoff.
- **Vericove** — pending confirmation of Parth's individual contributions and hackathon context.

### 5.5 Achievements & Leadership

#### Achievements
- **CodeSprint 2026** — Finalist, Top 35 of 1,500+ ideas; UPES Dehradun; Team Outlaw Builders; Project: Kinova.
- Keep finalist status strictly separate from any unverified award wording (e.g., do not publish *"Best Social Welfare Project"* unless verified with Parth).

#### Leadership & Community
- **Kotlin User Group (KUG), Pune** — `Community Management Member — Core Team` (`October 2026 – Present`).
- **Google ELP Pune Circle** — `ELP Circle Campus Lead, DYPIU` (`April 2026 – October 2026`).
- **Additional programs:** `GSSoC 2026 Contributor Track`, `NVIDIA 6G Developer Program`.

### 5.6 Live Coding Activity

Dedicated section integrating verified live coding data without requiring manual edits when problems are solved:
- Displays:
  - Total problems solved (clearly attributing Codolio baseline/snapshot vs. live Codeforces unique solved count).
  - Codeforces current rating, maximum rating, and rank (`parth_mane6`).
  - Platform-wise breakdown where supported data is available.
  - Recent accepted Codeforces problems.
  - Restrained Codeforces rating progression chart.
  - Last-synced timestamp and manual refresh action (server-enforced cooldown).
  - Direct links to Codolio (`https://codolio.com/profile/static_2007`) and Codeforces (`https://codeforces.com/profile/parth_mane6`).
- Fallback baseline (resume values used only when external/cached data is unavailable): `202` problems solved overall, Codeforces rating `1090`.
- Must clearly handle loading, stale-data, unavailable, and error states without faking live Codolio refreshes.

### 5.7 Skills

Grouped strictly by category without proficiency percentages or "expert" claims:
- **Languages:** `C++`, `JavaScript`, `TypeScript`, `Python`, `C`
- **Frontend:** `React`, `Next.js`, `HTML5`, `CSS3`, `Tailwind CSS`
- **Backend & Databases:** `Node.js`, `Express.js`, `REST APIs`, `SQLite`, `PostgreSQL`, `Supabase`, `Firebase Firestore`
- **Tools:** `Git`, `GitHub`, `Docker`, `Postman`, `Swagger`, `curl`, `npm`, `Vite`, `Render`, `Cloudflare Pages`
- **Additional:** `Authentication and Authorization`, `API Design`, `Gemini API`, `OpenAI API`, `Ethers.js`

### 5.8 Education

- **Institution:** DY Patil International University, Pune
- **Program:** B.Tech Computer Science (`2025–2029`)
- **Academic highlight:** First-year CGPA: `9.10`

### 5.9 Contact

- Email: `parthmane140@gmail.com` (`mailto:parthmane140@gmail.com`)
- LinkedIn: `https://linkedin.com/in/parth-mane-b28287367`
- GitHub: `https://github.com/parth60k`
- Codolio: `https://codolio.com/profile/static_2007`
- Codeforces: `https://codeforces.com/profile/parth_mane6`
- Optional downloadable Resume PDF (only if Parth supplies a final public PDF).
- Phone number must **not** be displayed unless Parth explicitly approves public display.

## 6. Functional requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-01 | Responsive navigation to all main sections | Must |
| FR-02 | Hero with identity, intro, profile links, and working CTAs | Must |
| FR-03 | Experience rendered from structured data | Must |
| FR-04 | Selected projects rendered from structured data (with `published` visibility gate) | Must |
| FR-05 | Achievement and leadership entries rendered from structured data | Must |
| FR-06 | Categorized skills and education sections | Must |
| FR-07 | Working GitHub, LinkedIn, Codolio, Codeforces, email, and project links | Must |
| FR-08 | Scroll-triggered text/section reveals | Should |
| FR-09 | Marquee or editorial scrolling typography | Should |
| FR-10 | Reduced-motion support | Must |
| FR-11 | SEO and social sharing metadata | Must |
| FR-12 | Clear content-update documentation (`CONTENT_GUIDE.md`) | Must |
| FR-13 | Future admin-ready separation of data and UI | Must |
| FR-14 | Admin dashboard and editorial CMS database | Future |
| FR-15 | Server-side Live Coding Activity endpoint with official Codeforces API (`user.info`, `user.status`, `user.rating`) | Must |
| FR-16 | Server-side cache, rate-limit protection, cooldown-gated manual refresh, and stale fallback with timestamp | Must |
| FR-17 | Compliant Codolio integration (verified baseline/snapshot + transparency note; zero unauthorized scraping/auth bypass) | Must |
| FR-18 | Extensible platform adapter architecture (`Codolio`, `Codeforces`, future `LeetCode`, `CodeChef`, `GitHub`) | Should |

## 7. Non-functional requirements

- Mobile-first responsive behaviour (`1440px`, `1024px`, `768px`, `390px`, `360px`).
- Semantic HTML and keyboard-accessible interactions.
- Respect `prefers-reduced-motion`.
- Avoid scroll-jacking and blocking transitions.
- Optimized images and fonts.
- No secrets, API tokens, or private credentials in client code or repository.
- Clean production build and TypeScript checks (`tsc --noEmit` & `npm run build`).
- Respect external API limits (Codeforces max 1 request per 2 seconds; visitors never trigger uncached direct API bursts).

## 8. Content integrity requirements

- Do not fabricate project descriptions, technologies, roles, dates, metrics, users, awards, or outcomes.
- Preserve clear distinctions between simulated demo functionality (e.g., Monad simulated on-chain tx), assignment deliverables, individual work, and collaborative work.
- Do not fake live updates for platforms lacking a supported public API (Codolio).
- Clearly distinguish live Codeforces metrics from fallback/snapshot Codolio totals.
- Keep incomplete or unconfirmed candidates (`PickPoint`, `Vericove`) unpublished until confirmed.

## 9. Success metrics / acceptance

The initial release is accepted when:
1. Production build and TypeScript checks pass cleanly.
2. All sections work on desktop and mobile with zero horizontal overflow (`360px`–`1440px`).
3. All displayed profile, experience, project, and coding-platform links work.
4. Portfolio content is strictly data-driven (`src/data/*.ts`), and adding an entry requires changing only a data file.
5. **Live Coding Activity** updates dynamically from Codeforces official APIs via the server-side cache, displays the last synchronization time, serves cached/stale data gracefully during external outages, enforces refresh cooldowns so multiple visitors do not trigger excessive API calls, and exposes zero secrets in the browser.
6. Codolio stats accurately show verified aggregate data / supported sync status without violating platform terms.
7. Reduced-motion preference, metadata, favicon, OG tags, `README.md`, `CONTENT_GUIDE.md`, and `LIVE_STATS_INTEGRATION.md` are verified.
8. Deployed and verified on Vercel (`*.vercel.app`), with `parth.zya.me` ready for follow-up cutover.

## 10. Release priorities

### P0 — Must ship
- Hero, About, Experience, Selected Work, Achievements & Leadership, **Live Coding Activity** (server-cached Codeforces + compliant Codolio baseline), Skills, Education, Contact.
- Responsive editorial layout (`CSS Modules` + CSS variables).
- Data-driven content + `CONTENT_GUIDE.md` + `LIVE_STATS_INTEGRATION.md`.
- Vercel deployment (`*.vercel.app`) & SEO metadata.

### P1 — Ship if time allows
- Refined scroll-triggered reveals (`Motion`) & marquee divider.
- Detailed project modal or expanded drawer.
- Optional scheduled GitHub Actions refresh complementing Vercel daily cron.

### P2 — Future
- Private admin dashboard & CMS/database.
- Additional coding adapters (`LeetCode`, `CodeChef`, `GitHub`) plugged into the adapter registry.
- Detailed standalone case-study routes and writing/blog.
- Custom domain cutover (`parth.zya.me`) once Vercel deployment is verified.
