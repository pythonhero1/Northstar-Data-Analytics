# Redesign report: "Experience what we build"

Date: 2026-12-15. Status: implemented and verified locally. Not committed, pushed or deployed.

Plan: `plans/2026-12-15-ecosystem-redesign.md`. Visual comparisons: open `qa-screenshots/compare.html`. It shows before and after for every route at 1440 and 390 px; the folder is gitignored.

## 1. What changed across the site

- **Design language.** A true 30° isometric engine (`src/lib/iso.ts`) with art primitives (`src/components/art/`: Scene, Prism, Face, Flow, Glyph, ModuleArt). Every illustration on the site is drawn from code as inline SVG. There are no stock or third-party illustrations.
- **Type and palette.** Inter for display and body. JetBrains Mono is used for labels, logs and data readouts. Deep-ink sections, semantic accents (AI violet, data teal, human-review amber) and hairline borders.
- **Shared parts.**
  - Header with mega menu, mobile navigation and buttons.
  - Numbered FAQ, which keeps its FAQPage JSON-LD.
  - EnquiryBand: a light "new enquiry" ticket that shows the page's context.
  - Footer: an "Experience what we build" manifesto plus the module list.
- **Motion.**
  - GSAP and ScrollTrigger load lazily, and only when motion is allowed (`src/scripts/gsap.ts`).
  - CSS handles micro-interactions.
  - `iso-runtime` drives packets along data paths.
  - Every effect has a static final state for reduced motion and for the site pause control.
- **Unchanged.**
  - All 62 URLs, titles, descriptions, canonicals and JSON-LD (Service, FAQPage, ItemList, Article).
  - Enquiry behaviour, including the live/preview gates.
  - The review-route gating and company-only identity.
- **Labelling.** Every demo, simulation and dashboard value carries a "Sample data", "Illustrative" or "Example" label. No proof, statistics, testimonials or logos were added.

## 2. Page-by-page

| Route | New layout and sections | Signature interaction |
|---|---|---|
| `/` | Ecosystem hero (scene plus console); intent split; outcome framework; sticky story stack; capability explorer; configurator; pinned solution track; industry district map; proof placeholder with an illustrative CRM example; delivery timeline; editorial resources; enquiry ticket | 7-module hub with hotspots and 4 runnable scenarios (log, record, KPIs); configurator; GSAP story scrub; pinned horizontal track |
| `/services` | Atlas hero (5 modules with counts); problem quote row; filterable group directory with demo labels; configurator; related solutions (ink); guides plus FAQ | Search and chip filters; configurator → enquiry brief |
| 5 category hubs | CategoryScene hero (core plus satellite pins per service); numbered differences; service mosaic with demo labels; use-case blocks; ink process plus FAQ; other groups | Use-case highlight filter; scene pins link to each service |
| 29 service pages | Demo-first hero ("Try it"); problem and scenarios; migration paths where relevant; capabilities in one of 5 layouts per category (index, bento, ink pipeline, spec table, status strip); scope tabs; timeline; stack plus FAQ; related | A working demo per service (see §3) |
| `/solutions` | Hero with friction picker; switchboard of 9 workflows drawn as subway lines; anatomy of a solution (ink); enquiry ticket | Picking a friction swaps the workflow preview; hovering a row runs a packet along its line; group filter chips |
| 9 solution pages | SolutionScene hero (inputs → tiered core → outputs); friction quote; ProcessSim; checks, implementation and measures; services with demo links; next solution | ProcessSim: item tabs, stage rail, document fields that fill, human approval gate, counters, audit log |
| `/industries` | District map hero; sector comparator (workflows, operating conditions, solutions, tools, measures); personal-project panel | Map pins with hover-linked buildings; comparator tabs with arrow keys |
| 6 industry pages | IndustryEnv hero (4 zones made from a prop library); ink operating conditions; solution rows with workflow pills; services; other environments | Selecting a zone updates the inspector (workflow, constraint, measure) |
| `/company` | Hero with the ownership switch; catalogue ledger; sticky mission essay; capability rows with glyphs; ink delivery timeline; plain-language commitments shown as a contract; approved-work placeholder; module pills | "During the project / After handover" moves assets into your accounts (animated FLIP) |
| `/company/how-we-work` | Stage strip; sticky progress rail plus 5 stages, each with an example deliverable window; ink principles; business vs individual depth; FAQ | Rail and progress bar follow the scroll; the active stage lifts its artefact |
| `/case-studies` | Hero; "Case studies coming soon" with a publication-gate sequence; empty case-study template | Anatomy explorer: 6 sections expand to explain what each will contain. No invented content |
| `/resources` | Editorial hero; dark filter bar; list with generated topic covers | Search, topic and audience filters (hooks unchanged); covers lift on hover |
| 3 articles | Header with a numbered section map; reading layout; contents rail; dark CTA card; "See it applied" | Reading progress bar; contents highlight |
| `/contact` | Form (unchanged behaviour) plus a sticky live ticket; what happens next; data handling | The ticket summarises the form as you type: fields, progress meter, items left, route. A configurator brief prefills the message |
| 404 | Dead-end isometric route scene; six-way link grid | — |

The review routes (`[...review]`, case-study detail) still build behind `NORTHSTAR_INCLUDE_REVIEW` and inherit the new header, footer, FAQ and CTA.

## 3. Interactive components developed

Signature components:

1. **Ecosystem** (homepage hero): hub plus 7 modules, hotspot popovers, 4 scenarios, event log, record inspector, KPIs.
2. **Configurator** (homepage, `/services`): industry, objectives, services, platforms and automation level; live isometric architecture with a pulse loop; generated brief that goes to `/contact` and can be copied.
3. **StoryScroll**: sticky 4-layer stack with progressive lighting and a GSAP-scrubbed beam.
4. **SolutionTrack**: scroll-snap rail with prev/next and a counter; pinned and scrubbed on desktop.
5. **IndustryMap**: isometric district with linked HTML pins.
6. **ProcessSim** (9 solution pages): runnable workflow with a human gate.
7. **IndustryEnv** (6 industry pages): zone pins and an inspector.
8. **CategoryScene** (5 category hubs): pinned satellite tiles.

Smaller interactive components:

9. Friction picker (solutions index).
10. Switchboard rows (solutions index).
11. Comparator tabs (industries index).
12. Ownership switch (company).
13. Stage rail (how we work).
14. Case-study anatomy explorer.
15. Live enquiry ticket (contact).
16. Article reading progress bar and section map.
17. Scope tabs (service pages).
18. Use-case highlight filter (category hubs).
19. Retained and restyled: OutcomeFramework, ServiceExplorer, Walkthrough dialog, filters, mega menu, mobile navigation and the motion pause control.

The 29 service demos are in `src/components/demos/` and share the demo kit (reset, status, sample-data tag):

| Group | Demos |
|---|---|
| Web & E-commerce | SitePreview, BlockEditor, DragEditor, Storefront, CheckoutAdmin, BeforeAfter, MigrationJourney, ContentMap, EntityTransfer |
| Custom Software | SaasApp, PhoneProto, ClientPortal, JobTracker, ApiConsole, Strangler |
| AI & Automation | WorkflowBuilder, AgentRun, KnowledgeQA, DocExtract, EvalPlayground |
| Data & Analytics | BiDashboard, DataPipeline, ReportGen, Attribution, Bottleneck |
| Cloud & Support | DeployPipeline, HealthMonitor, PerfToggles, SecurityScan |

## 4. Distinct layouts (47)

**Homepage**
1. Ecosystem scene and console
2. Intent split
3. Dark outcome tabs
4. Sticky story stack
5. Capability explorer
6. Configurator
7. Pinned horizontal track
8. District map with pins
9. Proof placeholder with illustrative example
10. Dark horizontal timeline
11. Editorial resource list

**Shared**
12. Enquiry ticket band
13. Manifesto footer

**Services hub and category hubs**
14. Atlas hero
15. Problem quote row
16. Grouped filter directory
17. Category scene hero
18. Numbered differences row
19. Service mosaic

**Service pages**
20. Demo-first hero
21. Capability index
22. Capability bento
23. Ink pipeline
24. Spec table
25. Status strip
26. Scope tabs

**Solutions**
27. Solution scene hero
28. Process simulator
29. Checks / implementation / measures trio
30. Friction picker
31. Subway switchboard
32. Five-cell anatomy

**Industries**
33. Environment and inspector
34. Ink operating conditions
35. Solution rows with workflow pills
36. Comparator spec grid

**Company and how we work**
37. Ownership switch
38. Ledger strip
39. Sticky essay with drop cap
40. Capability rows
41. Contract clauses
42. Stage rail with artefacts
43. Ink principle grid

**Other pages**
44. Case anatomy explorer
45. Article header with section map
46. Form with live ticket
47. Dead-end 404 scene

## 5. Verification evidence (2026-12-15)

- **Type check.** `astro check`: 0 errors, 0 warnings.
- **Static verifier.** `scripts/verify-site.mjs` passes in preview mode (62 routes, 11,357 internal links, noindex, no canonical or sitemap) and in production mode with `SITE_URL` set (canonicals and sitemap). One allowlist entry was added: the GSAP licence banner in its bundled chunk contains the library author's email.
- **Builds.** `astro build` and the live-endpoint build (`dist-live`) both complete. The only warning is "caseStudies is empty", which is expected because no case studies are approved yet.
- **Playwright.** 46/46 passed in 6.6 min across `site.spec`, `motion.spec` and the new `experience.spec`. Coverage includes:
  - Navigation, mega menu and mobile navigation.
  - Both enquiry paths in preview and live (against a mock endpoint), plus the error/retry path.
  - Filters, the migration links and the 404 page.
  - Fonts and palette tokens, and no overflow at 390, 768 and 1440 px.
  - No JavaScript and reduced motion.
  - axe on representative pages, including with the menu and walkthrough open.
  - All 29 demos (each responds with no page errors).
  - The ecosystem scenario, configurator → contact brief, contact ticket, all ProcessSim items through the gate, the friction picker, industry zones, comparator keyboard navigation, the ownership switch, the stage rail, the case anatomy explorer, the pinned solution track and the pause control.
- **axe.** WCAG 2.1 A/AA is clean on 15 templates at 1440 px: `/`, `/services`, a category hub, a service page, `/solutions`, a solution, `/industries`, an industry, both company pages, `/case-studies`, `/resources`, an article, `/contact` and 404. Fixes made during this pass:
  - Small brand-blue labels were 4.06:1. They are now `--color-brand-strong`, sitewide.
  - Faint decorative numerals were 1.47:1. They are now `#6f8db8`.
  - A muted footnote on a dark panel was raised to pass.
  - The nested link inside the industry map SVG was removed; the HTML pins remain the accessible links.
- **Screenshots.** All 62 required routes at 1440×900 and 390×844 are in `qa-screenshots/after/`, with 0 page errors during capture. Measured horizontal overflow was 0 on the templates checked by script.

## 6. Performance (static build, measured from `dist/`)

| Page | HTML (gzip) | Page-entry JS (gzip) |
|---|---|---|
| `/` | 44.5 KB | 5.6 KB |
| `/services` | 27.1 KB | 3.7 KB |
| Category hub | 15.9 KB | 1.1 KB |
| Service (Shopify) | 15.6 KB | 2.1 KB |
| `/solutions` | 15.9 KB | 1.9 KB |
| Solution (invoice) | 17.3 KB | 2.6 KB |
| `/industries` | 17.5 KB | 1.1 KB |
| Industry | 15.7 KB | 1.1 KB |
| `/company` | 13.5 KB | 1.8 KB |
| How we work | 14.2 KB | 1.1 KB |
| Case studies | 12.3 KB | 1.1 KB |
| Resources | 12.5 KB | 1.9 KB |
| Article | 14.9 KB | 1.1 KB |
| Contact | 13.8 KB | 4.5 KB |
| 404 | 10.9 KB | 1.1 KB |

- **Shared site script.** `motion` is 3.4 KB gzip.
- **GSAP and ScrollTrigger.** 46 KB gzip combined. They are loaded only on pages that use scroll storytelling (homepage) and only when motion is allowed, so reduced-motion visitors never download them.
- **Art and fonts.** Illustrations are inline SVG with no image requests. Fonts are self-hosted.
- **Lottie.** No longer loaded: the hero prototype that used it was removed.
- **Not run.** A Lighthouse score was not measured, because Lighthouse is not installed in this environment. The figures above are measured transfer sizes. Recommendation: run Lighthouse or PageSpeed against a Cloudflare preview deploy.

## 7. Deviations and notes

- **Layout wrappers.** The planned `src/components/layouts/` wrappers were not built as separate files. The layouts live inside the page templates and components (listed in §4).
- **Industry pages.** They use the IndustryEnv zone inspector rather than a ProcessSim per workflow. ProcessSim is used on the solution pages.
- **Removed components.** Eight unused components were removed: Marquee, OrbitArt, ServicesHeroArt, Stats, SystemBuilder, WorkflowDiagram, HeroIllustration and HeroMotion.
- **Tests.** `tests/hero-motion.spec.ts` was replaced by `tests/experience.spec.ts`.
- **Styles.** `.btn-primary` keeps a solid `#175bb5` background colour under its gradient, so the brand colour assertion still holds.
- **Test URL.** `tests/site.spec.ts` now reads the live-build URL from `LIVE_URL`, defaulting to `http://localhost:4322`. This is needed because another local project sometimes holds that port.
- **Assets.** GSAP (Standard no-charge licence) and JetBrains Mono (OFL) are recorded in `docs/ASSETS.md`.
- **Outstanding owner inputs, unchanged by this work.** Approved case studies, the live enquiry endpoint, approved data-handling copy and the production `SITE_URL`.
