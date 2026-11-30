# Content Data Inventory — Parth Mane Portfolio

## Purpose

This document tracks verified portfolio facts (from Parth's latest resume, confirmed project repositories, and live API inspection) separately from items that remain conditional or open. **Do not invent or exaggerate unverified details.**

---

## 1. Profile & Contact (Confirmed from Latest Resume)

| Field | Verified Value | Status |
| --- | --- | --- |
| **Name** | Parth Mane | Confirmed |
| **Location** | Pune, India | Confirmed |
| **Email** | `parthmane140@gmail.com` (`mailto:parthmane140@gmail.com`) | Confirmed |
| **LinkedIn** | `https://linkedin.com/in/parth-mane-b28287367` | Confirmed |
| **GitHub** | `https://github.com/parth60k` | Confirmed |
| **Codolio** | `https://codolio.com/profile/static_2007` | Confirmed |
| **Codeforces** | `https://codeforces.com/profile/parth_mane6` | Confirmed |
| **Phone Number** | Excluded by default | Do **not** publish unless Parth explicitly approves |
| **Downloadable Resume PDF** | Not yet supplied in `E:\portfolio` | Optional (`NEEDS PARTH'S CONFIRMATION` if PDF desired) |
| **Target Domain** | `parth.zya.me` (deploy Vercel first, domain cutover later) | Confirmed |

**Professional Summary (Confirmed baseline):**
> Computer Science undergraduate with hands-on experience building backend APIs and full-stack applications through internships and hackathon projects. Experienced in REST APIs, database design, role-based access control and AI integrations, with a CodeSprint 2026 Top 35 finalist achievement.

---

## 2. Technical Skills (Confirmed — No Percentages or "Expert" Claims)

- **Languages:** `C++`, `JavaScript`, `TypeScript`, `Python`, `C`
- **Frontend:** `React`, `Next.js`, `HTML5`, `CSS3`, `Tailwind CSS`
- **Backend & Databases:** `Node.js`, `Express.js`, `REST APIs`, `SQLite`, `PostgreSQL`, `Supabase`, `Firebase Firestore`
- **Tools:** `Git`, `GitHub`, `Docker`, `Postman`, `Swagger`, `curl`, `npm`, `Vite`, `Render`, `Cloudflare Pages`
- **Additional:** `Authentication and Authorization`, `API Design`, `Gemini API`, `OpenAI API`, `Ethers.js`

---

## 3. Experience (Confirmed from Latest Resume)

### FLYRANK AI
- **Role:** `AI Intern — Backend AI Engineering`
- **Period:** `August 2026 – Present`
- **Verified Points:**
  - Built a RESTful Task CRUD API with Node.js and Express.js.
  - Implemented `GET`, `POST`, `PUT`, and `DELETE` endpoints backed by SQLite.
  - Documented endpoints with Swagger.
  - Tested request/response behaviour using Postman and curl.
  - Debugged and validated backend workflows.
- **Note on Repo Evidence:** `https://github.com/parth60k/Flyrank-01-CRUD-API` also contains PostgreSQL (`pg`), Supabase Auth JWT middleware, Docker Compose, and a `scraper/` subpackage, explicitly labeled as the FlyRank backend assignment. Portfolio copy follows the verified resume bullets above and must not fabricate separate AI model/agent production metrics.

### YOJAK
- **Role:** `Content & Automation Intern`
- **Period:** `May 2026 – July 2026` (`Pune`)
- **Verified Points:**
  - Created curriculum-aligned resources for an E-Resources platform serving 500+ students.
  - Collaborated on interactive Virtual Lab modules *(collaborative team effort across 13 interns in `Yojak-Interns-Website`)*.
  - Automated admission document generation using Google Sheets, Google Docs, and Autocrat.
  - Reduced manual processing time by 80%.
  - Digitized and verified 500 student records.
- **Copy rule:** Clearly preserve the boundary between Parth's individual automation/curriculum deliverables and collaborative Virtual Lab work. Optional link (`Yojak-Interns-Website` / `Yojak-testing1`) pending Parth's preference.

---

## 4. Selected Projects

### Included (Verified Resume + Repository Evidence)

1. **KINOVA — Family Care Coordination Platform**
   - **Recognition:** CodeSprint 2026 Finalist — Top 35 of 1,500+ ideas.
   - **Stack:** `React`, `TypeScript`, `Node.js`, `Express`, `Supabase`, `PostgreSQL`, `Zod`, `Render`, `Cloudflare Pages`.
   - **Verified Details:** Role-based access control across owner, family member, caretaker, and recipient roles; Supabase authentication guarding API routes; Express REST endpoints with Zod request validation; PostgreSQL persistence for care tasks and medication schedules; API deployed on Render and frontend on Cloudflare Pages.
   - **Pending optional items:** Public GitHub URL (`https://github.com/parth60k/kinova` is currently private), live frontend URL, and screenshots.

2. **HUMIFIED — AI Prompt Coach**
   - **Event:** IIIT Pune HCI Hackathon.
   - **Stack:** `React 19`, `TypeScript`, `TanStack Start`, `Tailwind CSS v4`, `AI SDK`, `Gemini`.
   - **Verified Details:** Gemini-powered prompt evaluation system, seven-dimensional Prompt DNA framework, question-driven prompt coaching, before/after comparison, and prompt export.
   - **Links:** `https://github.com/parth60k/IIIT-Pune-HCI-`, `https://iiit-pune-hci.vercel.app`.
   - **Pending optional items:** Hackathon date, any result/placement, and UI screenshots.

3. **AI CAMPUS ASSISTANT**
   - **Event:** Monad Blitz Pune Hackathon.
   - **Stack (as stated in resume):** `Gemini API`, `Ethers.js`, `Monad Testnet` *(note: repo README also lists React, TypeScript, Tailwind CSS, Framer Motion, Node.js, Express.js, MongoDB, while `package.json` uses Firebase Firestore; see `CONTENT_VERIFICATION_REPORT.md` for full conflict notes)*.
   - **Verified Details:** Gemini-powered student tools for attendance tracking, assignment planning, club matching, timetable/syllabus parsing, and certificate evaluation; wallet-based sign-in with Ethers.js. **On-chain certificate transactions are simulated in the demo** (0-MON self-tx data payload in `web3.ts`) — never describe them as production blockchain transactions.
   - **Links:** `https://github.com/parth60k/monad-blitz-pune`, `https://monad-blitz-ruddy.vercel.app`.
   - **Pending optional items:** UI screenshots and event outcome/date.

### Conditional Projects (Keep `published: false` Until Confirmed)

- **PICKPOINT:** Repository and all details remain pending until supplied separately. Do not invent or substitute another project.
- **VERICOVE:** (`https://github.com/parth60k/Vericove`, `https://vericove.vercel.app`) Remains conditional until Parth confirms exact hackathon context and his individual contribution (visible git commits in the repo are authored by teammates).

### Explicit Exclusions

- Do not add generic CRUD demos, tutorial clones, `PromptForge`, or the previously mentioned ESP32 project.

---

## 5. Achievements, Leadership & Education (Confirmed from Resume)

### Achievements
- **CodeSprint 2026:** Finalist — Top 35 of 1,500+ ideas; UPES Dehradun; Team Outlaw Builders; Project: Kinova.
- **Pending confirmation:** Whether *"Best Social Welfare Project"* is a verified, separately awardable recognition (keep separate from finalist status and omit unless verified) + certificate/photo link.

### Leadership & Community
- **Kotlin User Group (KUG), Pune:** `Community Management Member — Core Team` (`October 2026 – Present`).
- **Google ELP Pune Circle:** `ELP Circle Campus Lead, DYPIU` (`April 2026 – October 2026`).
- **Additional Programs:** `GSSoC 2026 Contributor Track`, `NVIDIA 6G Developer Program`.

### Education
- **Institution:** DY Patil International University, Pune
- **Degree:** B.Tech Computer Science (`2025–2029`)
- **Highlight:** First-year CGPA: `9.10`

---

## 6. Competitive Programming & Live Stats Baseline

- **Codolio Profile:** `https://codolio.com/profile/static_2007` (Handle: `static_2007`) — initial fallback baseline: `202` problems solved overall.
- **Codeforces Profile:** `https://codeforces.com/profile/parth_mane6` (Handle: `parth_mane6`) — initial fallback rating: `1090` (live official Codeforces API verified: `1090` rating, `1090` maxRating, `newbie` rank, `5` rated contests, `135` unique solved problems across `290` submissions as of audit).
- **Important Rule:** These numbers are **fallback baselines only**, replaced dynamically via the server-cached Live Coding Statistics service described in `LIVE_STATS_INTEGRATION.md`.

---

## 7. Remaining Open Confirmations

1. **PickPoint** repository URL & project details (when ready to include).
2. **Vericove** individual contribution & whether to include it or leave excluded.
3. **Kinova** public GitHub/live deployment URL (if shareable) and whether `Best Social Welfare Project` should be listed alongside CodeSprint 2026 Top 35 Finalist.
4. **Visual assets:** Project UI screenshots, favicon/portrait preference (if any), and downloadable `resume.pdf` file (if desired on Contact section).
5. **Phone number:** Confirm keeping phone number omitted from the public site (recommended).
6. **YOJAK link preference:** Whether to link `Yojak-Interns-Website`, `Yojak-testing1`, or keep text-only.
