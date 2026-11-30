# Content Verification Report — Parth Mane Portfolio (`parth.zya.me`)

**Date:** 2026-11-30  
**Phase:** Phase 0.5 (Updated with Latest Resume + Live Coding API Research)  
**Status:** Documentation-only phase — no application code written or modified.

> **Evidence Source Tags**  
> - `[Source: Parth resume]` — Supplied in Parth's latest resume update (`Phase 0.5 Update`).  
> - `[Source: Parth supplied]` — Confirmed directly in user prompts.  
> - `[Source: existing docs]` — Recorded in `00`–`05` baseline documents.  
> - `[Source: README]` / `[Source: source code]` — Inspected directly in repo READMEs, `package.json`, source files, or git history.  
> - `[Source: API/Web check]` — Verified directly via live HTTP/DNS check, official Codeforces API, or web documentation search.  
> - **`NEEDS PARTH'S CONFIRMATION`** — Remaining open, conflicting, or conditional items.

---

## 1. Verified Profile Information

| Field | Verified Value | Source | Status |
| --- | --- | --- | --- |
| **Name** | Parth Mane | `[Source: Parth resume]`, `[Source: existing docs]` | Verified |
| **Location** | Pune, India | `[Source: Parth resume]` | Verified |
| **Email** | `parthmane140@gmail.com` | `[Source: Parth resume]` | Verified for public display |
| **LinkedIn** | `https://linkedin.com/in/parth-mane-b28287367` | `[Source: Parth resume]` | Verified |
| **GitHub** | `https://github.com/parth60k` | `[Source: Parth resume]`, `[Source: API/Web check]` | Verified |
| **Codolio** | `https://codolio.com/profile/static_2007` (`static_2007`) | `[Source: Parth resume]` | Verified |
| **Codeforces** | `https://codeforces.com/profile/parth_mane6` (`parth_mane6`) | `[Source: Parth resume]`, `[Source: API/Web check]` | Verified |
| **Phone Number** | Excluded unless explicitly approved | `[Source: Parth supplied]` | Omit by default (`NEEDS PARTH'S CONFIRMATION` if desired) |
| **Education** | DY Patil International University, Pune · B.Tech Computer Science (`2025–2029`) · First-year CGPA: `9.10` | `[Source: Parth resume]` | Verified |
| **Resume PDF** | Not yet placed in `E:\portfolio` | `[Source: source code]` | Optional (`NEEDS PARTH'S CONFIRMATION` if PDF desired) |

**Verified Professional Summary (`[Source: Parth resume]`):**
> Computer Science undergraduate with hands-on experience building backend APIs and full-stack applications through internships and hackathon projects. Experienced in REST APIs, database design, role-based access control and AI integrations, with a CodeSprint 2026 Top 35 finalist achievement.

---

## 2. Experience Breakdown

### 2.1 FLYRANK AI
- **Title & Dates:** `AI Intern — Backend AI Engineering` · `August 2026 – Present` `[Source: Parth resume]`
- **Verified Resume Deliverables (`[Source: Parth resume]`):**
  - Built a RESTful Task CRUD API with Node.js and Express.js.
  - Implemented `GET`, `POST`, `PUT`, and `DELETE` endpoints backed by SQLite.
  - Documented endpoints with Swagger.
  - Tested request/response behaviour using Postman and curl.
  - Debugged and validated backend workflows.
- **Repository Audit Notes (`Flyrank-01-CRUD-API`):**
  - Repo `https://github.com/parth60k/Flyrank-01-CRUD-API` (`C:\Users\HP\OneDrive\Desktop\flyrank 01 CRUD API`) explicitly states *"Built as part of the FlyRank backend assignment"* and includes Express `5`, `better-sqlite3` (`tasks.db` locally), PostgreSQL (`pg`), Supabase Auth JWT middleware, Docker Compose, Swagger UI, and a `scraper/` subpackage (`cheerio`, `zod`). `[Source: README]`, `[Source: source code]`
  - **Integrity rule:** Use Parth's verified resume scope accurately without conflating assignment code or inventing unverified AI-model deliverables.

### 2.2 YOJAK
- **Title, Location & Dates:** `Content & Automation Intern` · `May 2026 – July 2026` · `Pune` `[Source: Parth resume]`
- **Verified Resume Deliverables (`[Source: Parth resume]`):**
  - Created curriculum-aligned resources for an E-Resources platform serving `500+` students.
  - Collaborated on interactive Virtual Lab modules.
  - Automated admission document generation using Google Sheets, Google Docs, and Autocrat.
  - Reduced manual processing time by `80%`.
  - Digitized and verified `500` student records.
- **Repository Audit Notes (`Yojak-Interns-Website`, `Yojak-testing1`, `E:\eduplatform`, `yojak new website data`):**
  - `Yojak-Interns-Website` (`README.md`) lists **13 contributors** collaborating on the Virtual Labs & E-Resources portal (vanilla HTML/CSS/JS, JSON datasets `class8–10.json`, `.glb` 3D Biology models). `Yojak-testing1` (`https://yojak-testing1-24b8.vercel.app`, HTTP `200`) is an earlier `EduVerse` static prototype containing dummy counters (`50000`/`10000`/`500`) that must be ignored. `[Source: README]`, `[Source: source code]`
  - **Integrity rule:** Explicitly distinguish Parth's individual curriculum/automation work from collaborative Virtual Lab work.
  - **Optional pending detail:** Preferred public link (`Yojak-Interns-Website` vs. text-only) **`NEEDS PARTH'S CONFIRMATION`**.

---

## 3. Individual Project Breakdown

### 3.1 KINOVA — Family Care Coordination Platform (`Published` Candidate)
- **Recognition:** `CodeSprint 2026 Finalist — Top 35 of 1,500+ ideas` (`UPES Dehradun`, `Team Outlaw Builders`). `[Source: Parth resume]`, `[Source: Parth supplied]`
- **Verified Features & Stack (`[Source: Parth resume]`, `[Source: source code]` at `E:\kinova`):**
  - Stack: `React`, `TypeScript`, `Node.js`, `Express`, `Supabase`, `PostgreSQL`, `Zod`, `Render`, `Cloudflare Pages`.
  - Role-based access control across owner, family member, caretaker (`HELPER` in shared permission matrix), and recipient roles; Supabase auth guarding Express API routes; Zod request validation; PostgreSQL persistence (`001`–`005` migrations) for care tasks and medication schedules; API configured for Render (`render.yaml`) and frontend for Cloudflare Pages (`_redirects`).
  - Commit attribution in `E:\kinova`: `8` commits by `parth60k`, `1` by `Surendra(Suren)`.
  - Planned PRD capabilities (Redis/BullMQ worker, Meta WhatsApp Cloud API, R2 storage) are **not** yet implemented in `apps/api/package.json` and must not be claimed as shipped.
- **Pending Optional Items:** Public GitHub URL (`https://github.com/parth60k/kinova.git` is currently private), live deployed URL, and screenshots — **`NEEDS PARTH'S CONFIRMATION`**.

### 3.2 HUMIFIED — AI Prompt Coach (`Published` Candidate)
- **Event:** `IIIT Pune HCI Hackathon` (`[Source: Parth supplied]`, `[Source: Parth resume]`).
- **Verified Features & Stack (`[Source: Parth resume]`, `[Source: README]`, `[Source: source code]`):**
  - Stack: `React 19`, `TypeScript`, `TanStack Start`, `Tailwind CSS v4`, `AI SDK`, `Gemini`.
  - Gemini-powered prompt evaluation (`0–100`), seven-dimensional Prompt DNA framework (`goal`, `context`, `audience`, `constraints`, `examples`, `tone`, `format`), question-driven prompt coaching (`Teach > Rewrite`), before/after comparison, and multi-target export (`ChatGPT`, `Claude`, `Gemini`, `Cursor`, `GitHub Copilot`).
  - Repository: `https://github.com/parth60k/IIIT-Pune-HCI-` (`parth60k` commits). Live URL: `https://iiit-pune-hci.vercel.app` (HTTP `200`). `[Source: API/Web check]`
- **Pending Optional Items:** Hackathon date, any result, and UI screenshots — **`NEEDS PARTH'S CONFIRMATION`**.

### 3.3 AI CAMPUS ASSISTANT (`Published` Candidate)
- **Event:** `Monad Blitz Pune Hackathon` (`[Source: Parth resume]`).
- **Verified Features (`[Source: Parth resume]`, `[Source: source code]`):**
  - Gemini-powered student tools for attendance tracking, assignment planning, club matching, timetable/syllabus parsing, and certificate evaluation (`server.ts` `/api/gemini/*` endpoints).
  - Wallet-based sign-in with Ethers.js (`src/lib/web3.ts`, Monad Testnet `chainId 10143`).
  - **Simulation boundary (mandatory):** `web3.ts` (`mintReputationProof`) broadcasts a `0 MON` self-transaction carrying JSON proof metadata in `tx.data`. Per `[Source: Parth resume]`: **on-chain certificate transactions are simulated in the demo** and must never be described as production blockchain transactions.
  - Repository: `https://github.com/parth60k/monad-blitz-pune` (`parth60k` commits). Live URL: `https://monad-blitz-ruddy.vercel.app` (HTTP `200`). `[Source: API/Web check]`
- **Stack Conflict Note (Documented):**
  - Resume lists: `Gemini API`, `Ethers.js`, `Monad Testnet` `[Source: Parth resume]`.
  - Repo `README.md` declares: `React`, `TypeScript`, `Tailwind CSS`, `Framer Motion`, `Node.js`, `Express.js`, `MongoDB`, `Gemini / OpenAI API`, `Monad Testnet`, `Ethers.js`, `MetaMask` `[Source: README]`.
  - `package.json` & `src/lib/firebase.ts` actually implement **Firebase Auth/Firestore** (`firebase ^12.15.0`) and **`@google/genai`** (`gemini-3.5-flash`) with no MongoDB or OpenAI SDK `[Source: source code]`.
  - **Portfolio display rule:** Use Parth's verified resume stack (`Gemini API`, `Ethers.js`, `Monad Testnet`, plus confirmed React/TypeScript/Express if desired) without falsely claiming MongoDB in production or production blockchain transactions.

### 3.4 PICKPOINT (`Conditional — published: false`)
- All fields remain pending until Parth supplies the repository and verified details. Do not invent or substitute another repo. **`NEEDS PARTH'S CONFIRMATION`**

### 3.5 VERICOVE (`Conditional — published: false`)
- Repo: `https://github.com/parth60k/Vericove`, live URL: `https://vericove.vercel.app` (HTTP `200`). Vite `8` + vanilla ES Modules JS + CSS + `motion` + `@supabase/supabase-js` `localStorage` women's health prototype.
- Remains conditional (`published: false`) until Parth confirms the hackathon/event context and his individual contribution (all 9 visible repo commits are authored by `Prem Sonawane` and `Chaitanya Kendhe`, and `README.md` notes unverified attribution for bundled sample media). **`NEEDS PARTH'S CONFIRMATION`**

---

## 4. Technical Skills, Leadership & Community Evidence

- **Technical Skills (`[Source: Parth resume]`):** Languages (`C++`, `JavaScript`, `TypeScript`, `Python`, `C`), Frontend (`React`, `Next.js`, `HTML5`, `CSS3`, `Tailwind CSS`), Backend & Databases (`Node.js`, `Express.js`, `REST APIs`, `SQLite`, `PostgreSQL`, `Supabase`, `Firebase Firestore`), Tools (`Git`, `GitHub`, `Docker`, `Postman`, `Swagger`, `curl`, `npm`, `Vite`, `Render`, `Cloudflare Pages`), Additional (`Authentication and Authorization`, `API Design`, `Gemini API`, `OpenAI API`, `Ethers.js`). *(No percentages or expert claims.)*
- **Leadership & Community (`[Source: Parth resume]`):**
  - `Kotlin User Group (KUG), Pune` — `Community Management Member — Core Team` (`October 2026 – Present`).
  - `Google ELP Pune Circle` — `ELP Circle Campus Lead, DYPIU` (`April 2026 – October 2026`).
  - Additional programs: `GSSoC 2026 Contributor Track`, `NVIDIA 6G Developer Program`.

---

## 5. Competitive Programming & Live Stats Verification

- **Codolio (`https://codolio.com/profile/static_2007`):**
  - Resume fallback baseline: `202` problems solved overall (`static_2007`). `[Source: Parth resume]`
  - Platform investigation (`[Source: API/Web check]`): Codolio provides **no official public developer API** and syncs connected platforms **on-demand** when the logged-in owner visits their profile (`15-minute` cooldown). Scraping undocumented internal endpoints, DOM scraping, or storing Codolio auth credentials is prohibited. See [LIVE_STATS_INTEGRATION.md](file:///E:/portfolio/LIVE_STATS_INTEGRATION.md) for the compliant Verified Snapshot + Adapter architecture.
- **Codeforces (`https://codeforces.com/profile/parth_mane6`):**
  - Official REST API verified live (`[Source: API/Web check]` on `2026-11-30`):
    - `user.info?handles=parth_mane6` → `rating: 1090`, `maxRating: 1090`, `rank: "newbie"`, `organization: "DYPIU"`.
    - `user.rating?handle=parth_mane6` → `5` rated contests (`399 → 722 → 1053 → 1087 → 1090`).
    - `user.status?handle=parth_mane6&from=1&count=1000` → `290` total submissions, `136` `OK` submissions, **`135` unique solved problems** (`C++20 (GCC 13-64)`).
  - Rate limit (`[Source: API/Web check]`): **1 request per 2 seconds** — must run behind cached serverless API endpoints (`>= 2.1s` sequential pacing + single-flight lock + cooldown).

---

## 6. Available Visual Assets & Missing Items

- **In `E:\portfolio`:** Zero images, screenshots, or resume PDFs exist yet (`fav` / `og-image` / project screenshots will need to be created/supplied in later phases).
- **In external repos:** `IIIT-Pune-HCI-` has `public/favicon.svg`; `Flyrank-01-CRUD-API` has Swagger/DB assignment screenshots; `Vericove` sample media cannot be used due to unverified attribution.

---

## 7. Remaining Confirmations (`NEEDS PARTH'S CONFIRMATION`)

1. **PickPoint** repository URL & verified details (when ready).
2. **Vericove** individual contribution & inclusion decision.
3. **Kinova** public GitHub/live deployment URL (if shareable) & whether *"Best Social Welfare Project"* is a verified award to display separately from `Top 35 of 1,500+ ideas`.
4. **Assets:** Project UI screenshots, downloadable `resume.pdf` (if desired), and confirmation to keep phone number private.
5. **YOJAK link preference** & **Vercel KV / Upstash Redis** provisioning preference for persistent serverless coding-stats caching.
