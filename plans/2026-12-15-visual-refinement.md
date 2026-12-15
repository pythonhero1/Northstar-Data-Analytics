# 2026-12-15 Phase 2: premium visual refinement

Owner brief (2026-12-15, after the first redesign deploy): art-directed visual refinement. Keep the interactive functionality working. Deploying to Cloudflare Pages for review is approved. Indexing stays off until the owner supplies the production domain. The enquiry endpoint and the data-handling wording stay pending.

## Scope and approach
1. **Hero.** Headline, ecosystem and CTAs visible together at 1440×900 and 1280×800. Two-column composition. The scenario controls become a glass HUD inside the scene; the log and record become floating panels.
2. **Illustrations.** Upgrade the primitives so every scene benefits:
   - Prism: lit face gradients, edge highlights, contact shadow plus soft shadow.
   - Flow: socket endpoints and a glow track.
   - Scene: ambient light and floor.
   - Richer UI detail on the module faces.
3. **Scenario panel.** Integrated into the ecosystem (item 1).
4. **Type and spacing.** Re-tune the heading scale, measure, balance/pretty wrapping and section rhythm in `ns.css`.
5. **Environments.** A defined set (white, paper, blueprint, ink, night) plus seam transitions between light and dark sections.
6. **Page-by-page pass.** Remove generic components and repeated layouts, from screenshots.
7. **Homepage story.** Remove repetition:
   - Drop the capability explorer (it duplicates the outcome framework and the story).
   - Drop the intent split (it duplicates the hero CTA and the footer); "Start a personal project" moves into the hero.
   - Fold the delivery timeline into a compact "how it runs" strip.
   - Final order: hero → outcome framework → story → demonstration projects → configurator → solutions → industries → resources → enquiry.
8. **Demonstration projects.** A labelled showcase built from the existing working demos. It replaces the prominent "Case studies coming soon" block on the homepage and leads the `/case-studies` page, which keeps a smaller "Case studies coming soon" heading.
9. **Redirects.** `build.format: 'file'`, so Cloudflare serves `/contact` from `contact.html` without a 308. Verify every route returns 200 with no redirect after deploy.
10. **CLS.** Measure layout shifts locally and on the deployed site. Reserve the space for the pinned solution track so the page height does not jump.
11. **Lighthouse.** Install it. Audit representative pages on desktop and mobile against the deployed site.
12. **Delivery.** Screenshots of all routes, then commit, push, Cloudflare deploy and remote verification.

## Constraints
URLs, metadata, JSON-LD, test hooks and enquiry behaviour unchanged. Sample data labelled. No invented proof. Preview mode (noindex) stays.

## Progress
- [x] Redirect fix. `build.format: 'file'`. The local preview serves all 62 routes with 200 and no redirect.
- [x] Primitives. Prism (gradients, AO, edges), Flow (sockets, glow track) and Scene (per-tone light gradients).
- [x] Type, spacing, environments. `ns.css` phase 2 layer; night, blueprint and studio environments; sheet seams.
- [x] Homepage hero, story and showcase:
  - The hero fits at 1280×800, 1366×768 and 1440×900 (new test).
  - The console is integrated into the scene.
  - Order as planned; the delivery timeline was dropped rather than folded in, because the outcome framework and the story already cover the flow.
- [x] Case studies showcase. Six demonstration projects in a dark hero. "Case studies coming soon" kept as a secondary section.
- [x] Page-by-page pass, from 1440 screenshots of 14 templates plus mobile on the homepage. Fixes:
  - Scenes overflowing their viewBox: StoryScroll, the services atlas and CategoryScene. Added a scripted check: 0 overflows across 62 routes.
  - Solution "Delivery" card was white on white (an earlier bug).
  - Solution track restyled for the night environment.
  - Category list header stacked.
  - Industries and services hero art constrained.
- [x] CLS. Space for the scenario deck and the demo tab rail is reserved before JS runs (the cause was Tailwind's layered `[hidden]{display:none!important}`). Inter is preloaded. The pinned track's distance is reserved before GSAP loads. Load CLS is 0 on 10 pages × 2 viewports, and homepage height is stable from DOMContentLoaded through scroll.
- [x] axe across all 62 routes. Fixed earlier demo issues: contrast in DragEditor and DocExtract, `role=img` on labelled divs, Attribution accessible names, labels on markdown task-list checkboxes (rehype plugin).
- [x] Deploy 9fe7b20 → Cloudflare success. Remote checks: routes have no redirects, screenshots and tests pass. See `docs/REFINEMENT-REPORT.md`.
- [x] Lighthouse. Lab timing is unreliable on this overloaded machine; byte weight, CLS, accessibility and best-practices results are recorded. PageSpeed Insights is recommended for timing.
