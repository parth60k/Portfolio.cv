# Design System — Parth Mane Portfolio

## 1. Design thesis

**Cinematic editorial meets experimental engineering.**

The site should feel art-directed and custom-built: expressive typography, intentional whitespace, contrasting visual chapters, restrained details, and motion that rewards scrolling.

It should not look like a standard developer template, a generic AI-generated SaaS landing page, or a bright neon analytics dashboard.

## 2. Reference interpretation

The supplied references suggest four compatible visual ingredients:

1. Dark agency/editorial layouts: compact navigation, high contrast, dark surfaces, and restrained details.
2. Cinematic hero compositions: large immersive typography, layered metadata, and clear CTA placement.
3. Editorial typography: large grotesk/serif combinations, repeated marquee text, refined lists, and content-led layouts.
4. Museum/gallery layouts: warm cream surfaces, generous spacing, hairline borders, and disciplined visual hierarchy.

Use these as inspiration, not as templates to copy.

## 3. Art direction & visual chapters

The experience uses intentional visual chapters rather than one monotonous surface:

- **Dark Ink (`--color-ink`, `#090909`):** Hero, Selected Work, and Contact/Footer for technical/cinematic impact.
- **Dark Elevated (`--color-panel`, `#141414`):** Marquee divider, Achievements, and **Live Coding Activity** editorial telemetry block.
- **Warm Paper (`--color-paper`, `#F1EFE8` / `--color-paper-muted`, `#E5E1D7`):** About, Experience, Leadership & Community, Skills, and Education for calm, highly legible editorial reading.

Do not alternate background colours mechanically. Each surface shift signals a narrative boundary between technical work, professional background, and editorial metrics.

## 4. Design tokens

Confirmed styling system: **CSS Modules + CSS custom properties** (`src/styles/tokens.css`, `src/styles/globals.css`). Do not introduce Tailwind CSS alongside CSS Modules.

| Token | Value | Use |
| --- | --- | --- |
| `--color-ink` | `#090909` | Main dark background |
| `--color-panel` | `#141414` | Elevated dark surfaces |
| `--color-panel-soft` | `#1D1D1B` | Hover surfaces and subtle overlays |
| `--color-paper` | `#F1EFE8` | Warm light editorial sections |
| `--color-paper-muted` | `#E5E1D7` | Secondary light surfaces |
| `--color-text` | `#F5F3EE` | Primary text on dark |
| `--color-text-muted` | `#A6A39C` | Secondary text on dark |
| `--color-ink-text` | `#171715` | Primary text on light |
| `--color-ink-muted` | `#68665F` | Secondary text on light |
| `--color-line-dark` | `rgba(255,255,255,.16)` | Dark hairline separators |
| `--color-line-light` | `rgba(20,20,20,.16)` | Light hairline separators |
| `--color-accent` | `#C8A58E` | Restrained warm accent (never a loud glow/gradient) |

## 5. Typography

Use a deliberate type system:
- **Display:** Expressive modern grotesk (`Space Grotesk` or equivalent) for oversized hero and section titles.
- **Editorial:** Refined serif (`Newsreader` or equivalent) for selected editorial statements, quotes, or emphasis.
- **Body:** Highly readable sans (`Inter` / `Plus Jakarta Sans` or clean system fallback).
- **Metadata & Numerals:** Monospace (`IBM Plex Mono` / `JetBrains Mono`) with `font-variant-numeric: tabular-nums` for dates, section indices, skill tags, and live coding metrics.

Typography rules:
- Hero scale should be bold and responsive using `clamp()`.
- Body copy measure constrained (`60ch`–`68ch`) for comfortable reading.
- Avoid using too many font families (max 3: display/sans, editorial serif, monospace).
- Use uppercase micro-labels sparingly.

## 6. Layout and composition

- Consistent maximum content width (`--container-max`, e.g., `1200px`–`1280px`) with generous side gutters.
- Controlled vertical section rhythm (`clamp(4.5rem, 9vw, 8.5rem)`).
- Asymmetric editorial grids for featured work rather than uniform 3-column card walls.
- Hairline horizontal rules (`1px solid var(--color-line-*)`) instead of heavy rounded cards or glowing borders.
- Clean scannable row layouts for Experience, Leadership, Education, and Recent Accepted Problems.

## 7. Hero direction

Preferred direction:
- Oversized typographic identity (`Parth Mane`).
- Short honest positioning and concise summary.
- Compact metadata strip (`Pune, India`, `B.Tech CSE · DYPIU`).
- Clear primary (`Selected Work`) and secondary (`Contact`) actions + verified external links (`GitHub`, `LinkedIn`, `Codolio`, `Codeforces`).
- Do not default to a generic centered profile photo with a gradient background.

## 8. Live Coding Activity visual language

The **LIVE CODING ACTIVITY** section must belong visually to the rest of the editorial portfolio:

- **No generic analytics dashboard:** Do not use bright coloured stat boxes, circular progress rings, neon glow effects, or badge spam.
- **Editorial telemetry layout:**
  - Header bar: Section index + `LIVE CODING ACTIVITY` title + `Last synced` timestamp + restrained `Refresh` text/icon button (showing cooldown state cleanly when active) + profile links (`Codolio`, `Codeforces`).
  - Summary metric strip: Large tabular-numeral typography separated by `1px` vertical/horizontal hairlines (e.g., `Problems Solved`, `Codeforces Rating`, `Peak Rating`, `Rank`) with subtle source micro-labels (`Codolio Snapshot` vs. `Codeforces Live`).
  - **Restrained progression chart:** Custom lightweight SVG line/step chart (`stroke: var(--color-accent)` or `--color-text`, subtle hairline grid, contest point markers, accessible hover/focus inspection + concise data summary for screen readers). No third-party heavy charting library needed.
  - **Recent accepted problems & platform breakdown:** Clean editorial hairline table/list (`Problem`, `Contest / Index`, `Rating`, `Language`, `Accepted`) + compact platform breakdown strip when verified data exists.
- **Required visual states (all styled calmly):**
  - `Loading`: Minimal hairline placeholder rows preserving exact section height (prevent layout shift).
  - `Fresh`: Shows synced timestamp (e.g., `Synced 12m ago`) and live source status.
  - `Stale`: Subtle inline notice (`Showing cached data from <timestamp> — live refresh temporarily unavailable`).
  - `Fallback / Error`: Renders verified baseline constants (`202` overall / `1090` CF) or direct profile links with clear attribution—never blank crashes or fake live indicators.
  - `Codolio sync note`: Quiet caption explaining that Codolio aggregates update via verified snapshot / on-demand profile sync (`15 min` Codolio cooldown), while Codeforces syncs automatically via official API.

## 9. Motion principles

Motion should reward scrolling and help reveal information without obstructing content.

Approved patterns:
- Word/line reveal on section entry (`Motion for React`).
- Staggered entrance for experience, project, leadership, and problem lists.
- Horizontal marquee with controlled speed (`aria-hidden` on duplicated track, hover pause).
- Subtle directional hover feedback on project rows and buttons.
- Restrained SVG stroke/point reveal on the rating progression chart.

Motion rules:
- Prefer `transform` and `opacity`.
- Avoid continuous layout-property animation, scroll-jacking, or long pinned sequences.
- Disable or simplify animations for `prefers-reduced-motion`.
- Never leave content stuck at `opacity: 0` if scroll triggers miss on edge viewports.
- Defer GSAP unless a specific Phase 5 interaction truly requires it.

## 10. Interaction details

- Navigation: clear active/hover state, keyboard accessible (`Tab`, `Enter`, `Escape` on mobile drawer).
- Buttons: visible `:focus-visible` outline (`2px solid var(--color-accent)`), tactile hover/press feedback.
- Refresh control: clear disabled/cooldown visual feedback (`Refresh` -> `Syncing...` -> `Cooldown active`) without jarring layout jumps.
- External links: obvious destination and subtle external arrow indicator (`target="_blank" rel="noopener noreferrer"`).
- Mobile: disable hover-dependent shifts on touch devices.

## 11. Imagery

- Use real project screenshots or verified event visuals only once supplied and approved.
- Do not invent product screenshots or use unrelated stock photos.
- Provide explicit width/height or aspect ratios to prevent CLS.
- Descriptive `alt` text for meaningful images; empty `alt=""` for decorative elements.

## 12. Responsive design

Test at: `1440px`, `1024px`, `768px`, `390px`, `360px`.
- Desktop (`>=1024px`): Asymmetric featured layouts, multi-column metric strip + chart/list pairing.
- Tablet (`768px`–`1023px`): Clean 2-column split or stacked grid.
- Mobile (`<=767px`): Single-column layout, compact navigation drawer, `min-width: 0` grid safeguards, scrollable or stacked problem rows with **zero horizontal overflow**, touch-friendly targets (`>=44px`).

## 13. Visual QA checklist

- Does the first viewport communicate Parth's backend/AI/full-stack identity immediately?
- Does `LIVE CODING ACTIVITY` feel like an editorial section rather than a SaaS widget?
- Are dark and light chapters balanced with clear visual rhythm?
- Are all loading, stale, fallback, and reduced-motion states clean?
- Does every viewport (`360px` to `1440px`) render with zero clipping or horizontal overflow?
