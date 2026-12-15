# Phase 2 report: premium visual refinement

Date: 2026-12-15.

Plan: `plans/2026-12-15-visual-refinement.md`.

Constraints kept:
- Interactive functionality preserved.
- Indexing still off (preview build, noindex), awaiting the production domain.
- Enquiry endpoint and data-handling wording untouched, pending owner approval.

## What changed

### 1. Homepage hero

Two-column composition: headline, goal picker and CTAs sit on the left, and the live ecosystem on the right. Headline, primary CTA, scenario buttons and illustration share the first screen at 1440×900, 1366×768 and 1280×800. A Playwright test now enforces this.

### 2. Illustration primitives

These changes improve every scene on the site.
- **Prism:** lit face gradients per tone, soft shadow plus contact ambient occlusion, corner and rear edge lines, and a front-edge highlight.
- **Flow:** shadowed track, tinted glow, a white core and socket endpoints.
- **Scene:** per-tone light gradients and an AO filter.

### 3. Scenario control panel

The console is now a dark glass deck overlapping the base of the scene:
- One row of scenario buttons.
- Below it, an event log and live KPIs.
- The record card floats next to the active system once a scenario runs.

### 4. Typography and rhythm

The `ns.css` phase 2 layer re-tunes:
- the display and heading scale;
- the lede measure and colour;
- `text-wrap: pretty`;
- section rhythm and split section heads.

Remaining title-case section headings were moved to sentence case.

### 5. Environments and transitions

There are three named environments:
- **Night:** aurora plus a dot field.
- **Blueprint:** a two-scale grid.
- **Studio:** soft light.

Sections can also lift as rounded **sheets** over the previous section, with a **horizon** line and glow on dark seams. The homepage alternates studio → blueprint → night (story) → white sheet (demos) → blueprint (configurator) → night sheet (solutions) → white sheet (industries) → blueprint (resources).

### 6. Page-by-page pass

Fixes from the review of 14 templates:
- **Scenes overflowing their viewBox:** the story stack overlapped its heading, the category scene ran into the lede, and the services atlas was clipped. A scripted bounding-box check now finds 0 overflows across all 62 routes.
- **Solution pages:** the "Delivery" card rendered pale text on white. This bug predates phase 2.
- **Solution track:** restyled as glass cards for the night environment.
- **Services and industries index heroes:** the art is constrained and centred instead of full-bleed.
- **Category pages:** the "All … services" header no longer squeezes against the filter chips.

### 7. Homepage storytelling

Removed sections that repeated other parts of the page:
- the capability explorer, which duplicated the outcome framework and the story;
- the audience split, which duplicated the hero CTAs and footer;
- the delivery timeline, which is covered on How we work;
- the "Case studies coming soon" block.

The order now runs from the outcome, to how one enquiry moves through the systems, to demos you can try, then configuring your own system, solutions, industries and guides.

### 8. Demonstration projects

`src/lib/showcase.ts` and `DemoProjects.astro` add six projects built from the existing working demos:
- Each project has a scenario, what it is built with, a "try this" prompt, links to the full demo and solution, and a "Demonstration project · not client work" label.
- They make no outcome claims.
- Four appear on the homepage. All six lead `/case-studies`, which keeps a smaller "Case studies coming soon" section with the publication gates and the template explorer.

### 9. Redirects

`build.format: 'file'` emits `contact.html` and similar files, which Cloudflare serves at `/contact` with no 308 to a trailing-slash URL. Internal links already used the no-slash form.

### 10. Layout shift

Measured with a `layout-shift` PerformanceObserver on 10 pages at 1440 and 390.
- **Causes found:**
  - The scenario deck and the demo tab rail were revealed by JS and pushed content down. Tailwind's layered `[hidden]{display:none!important}` blocked the CSS override, so the reservation now uses a `.js` class and `data-ready`.
  - Inter swapped in late; it is now preloaded.
  - GSAP pin spacing was added after GSAP loaded; the pin distance is now reserved from first paint.
- **Before:** homepage CLS 0.031 (desktop) and 0.006 (mobile); the first version of the new `/case-studies` showcase 0.045. The deployed homepage grew from about 13,300 px to 15,700 px after load.
- **After:** CLS 0 on all 20 measurements. Homepage height is identical at DOMContentLoaded, after load and after scrolling.

### 11. Accessibility

axe (WCAG 2.1 A/AA) now runs on all 62 routes; previously it covered 15 templates. The routes previously untested had problems in demo and article content, all fixed:
- Contrast in two demos.
- `role="img"` on labelled status bars.
- Accessible names on the attribution chart.
- Labels on markdown checklist checkboxes, added by a rehype plugin in `astro.config.mjs`.

Result: 62 of 62 clean.

## Verification

- `astro check`: 0 errors, 0 warnings.
- `scripts/verify-site.mjs`: 62 routes, about 11,380 internal links, preview mode. All checks pass.
- Playwright suite: see the handoff for the final count.
- New tests: hero fits the first screen at three sizes; demonstration project tabs and arrow keys; no-JS shows all demo panels.

## Lighthouse

See the handoff. Audits ran against the deployed site on desktop and mobile presets.
