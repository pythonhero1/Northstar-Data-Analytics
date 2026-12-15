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
- **Playwright, local:** 44/47. The 3 failures were 60 s timeouts while other projects held the machine's load average at about 500. The same pages pass when re-checked alone, and pass in the deployed run.
- **Playwright, deployed site:** 44/47. The 3 failures are the enquiry-delivery tests, which need the local mock endpoint (`ECONNREFUSED :4399`). They passed in the local run.
- **Deployed routes:** all 61 routes plus the 404 return 200 with no redirect; `/nope` returns 404. The page carries `noindex, nofollow`.
- **Deployed screenshot sweep (124 shots, `qa-screenshots/deployed-phase2`):** no script errors and no horizontal overflow. 10 shots had elements still waiting to reveal after a fast scroll. All of them reveal on a re-check with normal scrolling.
- New tests: hero fits the first screen at three sizes; demonstration project tabs and arrow keys; no-JS shows all demo panels.

## Lighthouse

Lighthouse 12.8.2 ran on the deployed site: home on desktop and mobile, and the Shopify service page on mobile.

Machine-independent results:

| Page | Transfer | JS | Requests | CLS | Accessibility | Best practices | SEO |
|---|---|---|---|---|---|---|---|
| Home | 240 KB | 66 KB | 23 | 0.000 | 100 | 100 | 63* |
| Shopify service | 143 KB | 8 KB | 11 | 0.000 | 99 → fixed | 100 | 63* |

\* SEO fails only `is-crawlable`, because the preview build is deliberately `noindex` until the production domain is supplied.

The LCP element is the h1 text on both pages (no image), and Inter is preloaded.

The timing metrics from this machine are not representative. Other projects kept the load average at 300–560, so Lighthouse recorded 18 s of main-thread work for a page with 8 KB of JS, and its performance scores came out at 26–51. Google's PageSpeed Insights API, which runs on Google's hardware, refused keyless requests (HTTP 429). For representative performance scores, run PageSpeed Insights in a browser (pagespeed.web.dev) on the preview URL, or provide an API key.

The accessibility point lost on the service page was `heading-order` (Storefront product names were h4 directly under an h2). It is fixed.
