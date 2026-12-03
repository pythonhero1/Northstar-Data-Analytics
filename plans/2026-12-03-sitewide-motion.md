# 2026-12-03 Site-wide motion and interaction

Status: built and tested; push approved by the owner on 2026-12-03. Owner request (2026-12-03): the design is too simple; make the whole site more dynamic and interactive, with as many design animations as possible. This approves extending motion past the homepage prototype.

## Scope
All 62 required routes, through shared components (no route or claim changes).

- Global: scroll reveals, scroll progress, header that condenses, menu motion, card tilt/spotlight, button effects, page transitions, back to top, pause-animations control.
- Heroes: animated heading, moving backdrop with pointer-reactive star network; new orbit art on pages that had none.
- Interactive: hero scenarios, service explorer, system builder, solution carousel, workflow player, live illustrations, process timelines, service search, filter chips, article contents highlight.

## Rules
- Content is complete in server HTML: no-JS, reduced motion and "pause animations" show everything.
- No scroll-jacking, background video, custom cursor or invented metrics. Counters use catalog counts only. Sample data stays labelled illustrative.
- Endless motion can be paused (WCAG 2.2.2). No new third-party assets.

## Acceptance
Type check, build, crawler (preview and SITE_URL modes), full Playwright suite plus new motion tests, axe, screenshots at 390/768/1440.

## Result (2026-12-03)
Built and tested locally. Type check, build (62 pages) and crawler passed in preview and SITE_URL modes. Playwright: 40/40, then the affected 6 rerun after a final fix to the outcome diagram dots. Screenshots reviewed by eye for the homepage, /services, two solution pages and /company; other templates were checked by automated tests only.
