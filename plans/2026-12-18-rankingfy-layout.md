# 2026-12-18 Phase 3: layout rebuilt on the Rankingfy layout system

## Owner brief (2026-12-18)

- The phase 2 layout is not what the owner projected.
- Keep every SVG and image idea as it is. They may be resized, but never redesigned into a different idea.
- Use the layout system of the owner's Rankingfy project (`~/Desktop/Rankingfy`, read-only reference) and improve it to fit Northstar.
- Keep Northstar's content and information.
- The SVGs take too much space. Size them the way Rankingfy places its art: contained inside cards, at modest sizes.

## Patterns taken from Rankingfy, and how Northstar uses them

- **Canvas and surfaces.** Light canvas `#f6f8fc`, an aurora-tinted surface for alternating sections, and white cards. Dark is an accent only: one bento tile, the sticky story visual and the footer. Full-bleed dark sections on inner pages become rounded dark panels inside the content width.
- **Header.** Floating glass bar; the main nav sits in a pill with rounded hover states; pill CTA. The mega menu keeps its behaviour.
- **Labels.** Pill eyebrow with a dot instead of the mono line kicker.
- **Headings.** A gradient accent span in display headlines.
- **Section heads.** Split: eyebrow and heading on the left, intro and link on the right.
- **Cards.** Radius 1.5rem (bento tiles 2rem), soft long shadows, cursor spotlight.
- **Buttons.** Pill buttons; the primary gets a blue→violet gradient (the solid colour stays `#175bb5` for contrast and tests); glass ghost buttons.
- **Homepage order:**
  1. Hero: copy and pill goal launcher on the left; the ecosystem contained in a glass card on the right.
  2. Marquee of service chips.
  3. Bento of the five service groups, each with a small iso module.
  4. Outcome framework.
  5. Story: sticky dark visual card plus numbered steps.
  6. Demonstration projects.
  7. Configurator.
  8. Solutions card rail.
  9. Industries map card with industry list.
  10. Guides.
  11. CTA panel.
  12. Footer.
- **Art sizing.** Hero ecosystem at most half the content width. Story stack inside a roughly 28rem card. Bento modules about 7–9rem tall. Index-page hero art moves into the right column. Industry map capped at about 34rem.

## Kept unchanged

- Inter (required by `docs/WEBFX-DESIGN-SYSTEM.md`) and the Northstar blue palette.
- All SVG components and their designs, all interactive components and their test hooks.
- URLs, metadata, JSON-LD and copy.
- Enquiry gates: indexing off, endpoint and data-handling wording pending.

## Affected files

- `src/styles/ns.css` (phase 3 layer), `Header.astro`, `Footer.astro`, `EnquiryBand.astro`.
- `src/pages/index.astro`, plus new `home/ServiceBento.astro` and `home/ServiceMarquee.astro`.
- Restyles: StoryScroll, SolutionTrack, IndustryMap, Ecosystem (container only).
- Hero layouts in the services, industries and case-studies index pages.
- Then a template-by-template visual pass.

## Acceptance checks

- Homepage hero shows headline, primary CTA, scenario buttons and art at 1280×800 and above.
- No SVG wider than its card, and the 0-overflow scripted check passes.
- `astro check`, build, `verify-site`, the Playwright suite (update selectors only where the structure moved), axe on all routes, CLS check.
- Screenshots of the key templates at 1440 and 390.

## Progress

- [x] Global layer, header and footer (ns.css phase 3 layer; floating pill nav and mega sheet; dark-surface ghost buttons and pill eyebrows)
- [x] Homepage (split hero with contained scenario card, service marquee, 5-tile bento, tint bands, sticky dark story card, rounded CTA panel)
- [x] Inner page templates: shared `.ph-grid` / `.ph-art` split hero with art in a rounded card on services, category, solution and industries indexes; industry environments in an art card; case-studies hero as a rounded dark panel; company stats as a card; resources filter bar as a light card
- [x] Verification (see below)
- [ ] Deploy (needs owner approval)

## Deviations and fixes found during verification

- Old `.mq` marquee CSS in motion.css clashed with the new marquee, so the new classes are `smq-*`.
- Story steps used opacity .4 for inactive steps, which failed axe contrast. They now use AA-safe grey text instead.
- The hero event log is scrollable inside the smaller card, so it gets `tabindex="0"` (axe scrollable-region-focusable).
- The mega menu `ns-item` and `mp-in` animations no longer fade opacity. axe was catching links mid-fade (a timing failure that predates this phase).
- Resources filter bar changed from dark to a light card. This fixes the Reset button contrast.

## Verification evidence (2026-12-18)

- `astro check`: 0 errors, 0 warnings. `node scripts/verify-site.mjs`: all static checks passed (62 routes, 11,476 internal links, preview mode noindex).
- Playwright suite (Chrome, dist plus dist-live with mock endpoint): 47/47 passed.
- Sweep of all 62 routes at 1440: axe WCAG 2.1 A/AA clean after the resources fix. Load CLS max 0.020 at 1440 and 390. No SVG viewBox overflow above 4%.
- Screenshots reviewed: homepage at 1440 and 390; services, category, service, solutions, solution, industries, industry, case studies, company, how we work, contact and resources at 1440.
