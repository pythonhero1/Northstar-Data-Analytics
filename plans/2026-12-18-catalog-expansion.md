# Catalog expansion: AI services, more services, more industries, pricing, policies, assessment

Owner request (2026-12-18), after the EnDevSols comparison: add the AI services and the missing industries. Build the pricing, privacy and resources pages. Add as many services and industries as possible. Add no articles for now; the owner will write them, and about 30 is the starting target.

Owner approval: the owner listed these services and industries, so they count as approved offerings. Compliance language stays evidence-aware: we work within the client's obligations, with no certification claims.

## Routes

New service pages (19), all `service`, status `required`:
- Web & E-commerce: `landing-page-optimization`, `technical-seo`, `web-accessibility`
- Custom Software: `saas-product-development`, `crm-erp-customization`, `mvp-development`
- AI & Automation: `rag-systems`, `ai-chatbots`, `generative-ai-development`, `nlp-text-analytics`, `computer-vision`, `machine-learning-models`, `ai-saas-development`, `ai-integration`
- Data Analytics: `data-warehousing`, `predictive-analytics`
- Cloud & Support: `devops-ci-cd`, `cloud-migration`, `backup-disaster-recovery`

New industry pages (10), all `industry`, status `required`: `healthcare`, `financial-services`, `legal`, `insurance`, `manufacturing`, `logistics-transport`, `hospitality-travel`, `construction`, `nonprofits`, `media-publishing`.

Existing review routes promoted to `required`: `/pricing`, `/privacy`, `/terms`, `/cookies`, `/resources/project-readiness-assessment`.

Total: 62 → 96 routes.

## Components and data
- `src/data/services.yaml`: 19 entries in the existing schema. Illustration kinds reuse the existing set, so no new art concepts.
- `src/components/demos/`: one new interactive demo per new service (sample data, works without JS, has a reset), mapped in `ServiceDemo.astro`. This keeps "every service page has a working demo" true.
- `src/data/industries.yaml`: 10 entries. `IndustryEnv` gets prop sets drawn from its existing building kinds. `IndustryMap` keeps its six-building district (only industries with a map spot are drawn); the full list renders beside it.
- `src/data/pricing.yaml`: engagement models with a `from` price that stays `null` until the owner approves figures. Pages render "Quoted after discovery" when null.
- Policy pages: shared policy layout. While `PUBLIC_DATA_HANDLING_APPROVED` is not `true`, a visible notice says "Draft, pending owner approval". Company-level contact only: the contact form, no personal names or emails.
- Assessment: an interactive readiness self-check, scored client-side. No data leaves the page; the result links to the enquiry form with a prefilled summary.
- Footer: legal links plus pricing. Header Company menu: pricing. Resources menu: assessment.

## Acceptance checks
- `astro check` reports 0 errors; `verify-site` passes with 96 required routes.
- Playwright suite passes. Count assertions are updated where counts legitimately grew: services 29 → 48 and industry tabs 6 → 16.
- axe is clean on all routes; no SVG viewBox overflow; load CLS stays below 0.05.
- Screenshots reviewed: a new service page, a new industry page, pricing, privacy and assessment.
- No team names, no invented prices, client results or certifications.

## Progress
- [x] Services data and demos (19 services, 19 new demos, demo labels; CategoryScene uses numbered pins when a group has more than 9 services)
- [x] Industries data and environments (10 industries; IndustryEnv prop sets; IndustryMap draws its six buildings; homepage lists 6 plus a "more industries" row; sector tabs restyled as wrapping pills; mega menu 4 columns; footer shows 8 plus a link to all)
- [x] Pricing, policies, assessment (`src/lib/pricing.ts` prices null; `PolicyPage` draft notice tied to PUBLIC_DATA_HANDLING_APPROVED)
- [x] Navigation, routes, tests (ROUTES.tsv 96 required; header Company → Pricing, Resources → Assessment; footer legal links; tests updated 29→48 and 6→16, plus pricing, assessment and policy tests)
- [x] Verification (see below)
- [ ] Commit / push (ask the owner)

## Deviations
- Built terms and cookies as well as privacy, because the footer's legal set needs all three. They are drafts, like privacy.
- Pricing shows indicative build windows (3–6, 6–12 and 8–16 weeks) in the estimator, labelled indicative and confirmed in the written scope. Remove them if the owner prefers.
- Demo copy avoids the words "guaranteed" and example email addresses, because verify-site blocks guarantee claims and stray emails even inside demo data.
- The accessibility demo's "broken" form is an aria-hidden, inert illustration, so the page itself stays axe-clean.

## Verification evidence (2026-12-18)
- `astro check`: 0 errors, 0 warnings. Build: 96 pages. `verify-site`: all static checks passed with 96 required routes.
- Playwright: 49 of 50 passed on the first full run. The failure was an assessment `data-count` attribute colliding with the site's count-up script; it was renamed to `data-answered` and the affected tests rerun and passed. The every-service-demo test also passed again after the final demo change (48 demos).
- Sweep of 96 routes: axe WCAG 2.1 A/AA found one issue (MVP demo button name mismatch), now fixed and rechecked clean. Max load CLS 0.020 at 1440 and 390. No SVG viewBox overflow.
- Screenshots reviewed: AI category (numbered pins), RAG service, healthcare industry, pricing, assessment and privacy.

## 2026-12-19 — Remove art frames (owner request)

Owner: "remove the box on the svg you inherit from the rankingfy project".
- `.art-card` is now frameless (position only); `.ph-art` size limits kept so art stays small.
- Removed: dark story card (labels recoloured for the light background), `.fw-map` panel, hero glass card.
- Hero "Illustrative · sample data" tag moves out of the art below 64rem so it no longer covers node labels.
- Left as is: content cards where art sits beside copy (service bento, resource cards, configurator panel). These are text cards, not frames around art; owner to confirm.
- Verification: astro check 0 errors/0 warnings; build 96 pages; verify-site passed; sweep of 96 routes at 1440/390 found 0 axe violations, max CLS 0.020, no viewBox overflow; Playwright 50/50.

## 2026-12-19 — Frameless service groups, new outcome map (owner request)

Owner: "Remove the boxes on the service group cards too" and upgrade the homepage outcome map SVG to "a more dynamic and interactive svg".
- ServiceBento: no card background, border, shadow or dark tile; hairline top rule per group; art lifts on hover. Cursor-spotlight script removed.
- OutcomeFramework map rebuilt as an orbital "Northstar core" (same idea: four outcomes around a hub, walkthrough, detail panel):
  - core orb with star emblem, rotating tick rings, pulse rings and a 4-segment ring that lights the active outcome;
  - orbit lines with travelling moons, twinkling star field, pointer parallax on decorative layers;
  - beams with glow, comet trail, packets and three step markers synced to a live step ticker (text read from the panel's steps; aria-hidden);
  - nodes are frameless glass orbs plus labels; hover/focus previews the beam and ring segment.
  - Motion off / reduced motion: no infinite animation, comet hidden, ticker shows all steps joined.
  - Mobile keeps the stacked selector (map hidden below 1024px, as before).
- Verification: astro check 0 errors/0 warnings; build 96 pages; verify-site passed; sweep of 96 routes found 0 axe violations, max CLS 0.020, no viewBox overflow; Playwright 50/50 (an earlier run stalled with no output and was rerun).
