# Phased Antigravity Prompts --- Parth Mane Portfolio

## Operating instructions

-   Treat `01-PRD.md`, `02-DESIGN-SYSTEM.md` and `03-ARCHITECTURE.md` as
    source-of-truth documents.
-   Read `05-CONTENT-DATA-AND-OPEN-QUESTIONS.md` before writing
    portfolio copy.
-   Work one phase at a time.
-   Do not invent missing personal details.
-   Do not start the next phase until the current phase's acceptance
    criteria are reported.
-   Preserve existing working code and deployment configuration.
-   Do not implement the future admin dashboard during the initial
    build.

------------------------------------------------------------------------

## Prompt 0 --- Repository audit and plan (no code changes)

Read all portfolio specification files in the repository.

Before coding: 1. Inspect the current repository, framework, package
scripts and deployment setup. 2. Inspect the existing portfolio if
present. 3. Identify reusable components and existing assets. 4.
Identify current domain/deployment configuration. 5. Compare the current
codebase with the target architecture. 6. Identify risks, missing
dependencies and likely breaking changes. 7. Identify content facts that
remain unverified. 8. Create or update `PROJECT_STATUS.md` with phases,
status, risks and next actions.

Do not modify application code yet.

Return: - Current architecture summary. - Recommended minimal changes. -
Files likely to be created/modified. - Deployment risks. - A realistic
2--3 day implementation plan. - Questions that require Parth's input.

Acceptance: repository audit is complete and no application code has
been changed.

## Prompt 1 --- Foundation and design tokens

Implement only the approved foundation phase.

Requirements: - Preserve a working existing stack where sensible. -
Otherwise use React + Vite + TypeScript. - Configure the selected
styling approach. - Implement design tokens from
`02-DESIGN-SYSTEM.md`. - Establish global typography, spacing, colour
and responsive rules. - Create the page shell, navigation and footer. -
Ensure keyboard and mobile navigation work. - Do not add a database,
auth or admin dashboard. - Do not build all content sections yet.

Verify build and TypeScript checks. Report files changed and acceptance
results. Stop.

## Prompt 2 --- Hero and visual language

Implement the hero and shared visual primitives.

Requirements: - Use the approved cinematic editorial direction. - Build
a distinctive typographic hero. - Use relevant imagery only if supplied
or approved. - Add compact metadata and clear CTAs. - Create reusable
section heading, reveal and marquee primitives only where needed. - Add
restrained entrance animation. - Respect reduced-motion preferences. -
Ensure the hero works on mobile and does not cause overflow.

Do not invent profile copy or claims. Use clearly marked content
placeholders where details are missing.

Run build and responsive checks. Stop and report.

## Prompt 3 --- Core sections and data-driven rendering

Implement About, Experience, Selected Work, Achievements, Skills,
Education and Contact.

Requirements: - Read the typed schemas in `03-ARCHITECTURE.md`. - Render
repeated entries from the data modules. - Keep content separate from
UI. - Use a curated editorial presentation, not a generic grid of
identical cards. - Prioritize projects only after their facts are
verified. - Keep unknown content out of public-facing copy. - Add clear
placeholders only in development, not as fake public content.

Do not add a backend or admin interface.

Run build, type checks and responsive checks. Stop and report.

## Prompt 4 --- Content data and update workflow

Implement the content-management foundation using local TypeScript data
files.

Requirements: - Create typed modules for profile, experience, projects,
achievements, skills and education. - Use stable IDs. - Support optional
links, images, dates and metadata. - Handle missing optional data
gracefully. - Ensure adding an experience, project or achievement
requires changing only its data file. - Create `CONTENT_GUIDE.md` with
exact examples for adding each content type. - Add one temporary test
entry, verify it renders, then remove it before final production unless
Parth approves it.

Do not modify visual components merely to add individual content
entries. Do not create a database.

Run build and type checks. Stop and report.

## Prompt 5 --- Motion and visual refinement

Audit the implemented experience against `02-DESIGN-SYSTEM.md`.

Improve only where needed: - Scroll-triggered word/line reveals. -
Staggered lists. - Image reveals. - Marquee behaviour. - Project hover
interactions. - Section transitions. - Responsive motion reduction.

Use CSS/Motion for standard interactions. Use GSAP only if a specific
complex sequence justifies it. Avoid scroll-jacking, excessive pinning,
always-on effects and mobile-heavy parallax.

Test reduced-motion behaviour and mobile performance. Stop and report.

## Prompt 6 --- QA, SEO and deployment

Perform a production-readiness audit.

Check: - Production build. - TypeScript and lint. - Broken links and
routes. - Missing assets. - Responsive widths: 1440, 1024, 768, 390 and
360. - Keyboard navigation and focus. - Reduced-motion behaviour. - SEO
metadata and social preview. - Favicon. - Image loading and layout
shifts. - Console errors. - Horizontal overflow.

Prepare: - README.md. - CONTENT_GUIDE.md. - PROJECT_STATUS.md. -
CHANGELOG.md. - Vercel deployment configuration if required.

Do not claim deployment is complete until the actual production URL and
custom domain are verified. Do not expose secrets.

Return a release report with build status, test results, deployment URL,
domain status and known issues. Stop.

## Prompt 7 --- Future admin planning only (not implementation)

After the public site is deployed, prepare a separate technical proposal
for a future private admin dashboard.

Evaluate the minimum required architecture for: - Private
authentication. - Add/edit/delete projects. - Add/edit experience. - Add
achievements. - Image upload. - Draft preview and publishing. -
Authorization and database security.

Do not implement this phase unless Parth explicitly approves a separate
scope and timeline.
