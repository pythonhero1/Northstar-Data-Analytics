# 2026-12-15 Full redesign: "Experience what we build"

Status: implemented and verified locally (2026-12-15); see docs/REDESIGN-REPORT.md. Owner brief (2026-12-15): complete redesign around interactive digital systems, immersive storytelling and premium custom SVG. No push or deploy is approved yet.

## Research (done)
- Text reading of Stripe, Linear, Databricks, WebFX, DEVROCKETZ, EnDevSols. Palantir rendered no text and Snowflake refused the request. A browser render of the references was blocked by the permission system, so none of the eight sites was studied visually.
- Borrowed principles (none copied): Stripe-style bento cards holding real UI fragments; Linear's numbered lifecycle and honest status tags; EnDevSols' "sample" label on illustrative dashboards and step durations; WebFX's drag-to-compare; Databricks' pill tabs and plain-language FAQ; intent-split CTAs ("starting new" vs "already running").
- Avoid: logo and badge walls, unverifiable stats, stock photos, repeated three-card grids, jargon heroes with no product visible.
- Before screenshots of all 62 routes at 1440 and 390: `qa-screenshots/before/`.

## Design language: Northstar Digital Ecosystem
- Isometric engine (`src/lib/iso.ts`): true 30° projection. Prisms with three shaded faces; flat UI drawn on top faces and walls via projection matrices; ground shadows; data paths along the grid with moving packets.
- Palette: existing brand blues and #222 headings stay. New deep-ink surfaces (#050d1d to #13306a) for immersive dark sections. Semantic accents: AI violet, data teal, human-review amber, success green.
- Type: Inter (display at up to 4.75rem, tight tracking) plus JetBrains Mono for data labels, logs and values.
- Shape: radii cut to 6, 10 and 14px. Hairline borders, layered depth and lighting replace pill-and-card styling.
- Patterns: isometric grid, blueprint dots and scanlines, set per section.
- Motion: GSAP and ScrollTrigger for scroll storytelling and diagram drawing; CSS for micro-interactions; requestAnimationFrame packets. Every effect has a static final state for reduced motion and the pause control.

## Signature components
- Home hero ecosystem: hub plus 7 isometric modules (website, store, software, AI, CRM, analytics, cloud), 4 scenario triggers, live event log, record inspector, hotspots.
- Solution configurator: industry, objectives, services, existing platforms, automation level, live SVG architecture, generated brief. The brief prefills the enquiry form through a `brief` parameter.
- 29 service demos (`src/components/demos/`), one per service; see the table below.
- Process simulator (`ProcessSim`) with 12 stage renderers, configured per solution and per industry workflow.

## Section layout library (`src/components/layouts/`)
Bento, StickyStory, SplitInteractive, LayeredShowcase, IllustratedEnvironment, ArchitectureDiagram, Compare, CapabilityExplorer, Timeline, TechMap, Editorial, OverlapComposition, Configurator, ExpandableExplorer, DataViz, Spotlight, IndustryDemo, StackedShowcase, IntegrationExplorer, BeforeAfter, DashboardSection, DarkTechnical, DeliverablePreview, ContextCTA, ProcessSim.

## Page plan
| Route(s) | Layout | Signature interaction | Artwork |
|---|---|---|---|
| / | Ecosystem hero, intent split, outcome framework (dark), sticky story, capability explorer, configurator, stacked solutions, industry map, project example, timeline, editorial resources, CTA | Scenario engine, framework and walkthrough, configurator | Ecosystem city |
| /services | Editorial hero, problem router, expandable explorer per group, tech map, configurator, FAQ | Service search and filters, configurator | Five-district service map |
| 5 category hubs | Category hero art, capability explorer, use-case split, timeline, FAQ, CTA | Explorer, mini demo strip | Unique scene per category |
| 29 services | Demo-first hero (demo is the visual), editorial problem, category-specific capability layout, deliverable preview, process, integration map, FAQ, related stack, CTA | One demo per service | Demo plus integration map |
| /solutions | Editorial index with filter chips and simulation previews | Filters | Problem-to-workflow art |
| 9 solutions | Hero art, ProcessSim, friction split, checks, implementation timeline, measures dashboard, services | ProcessSim per solution | Subject scene per solution |
| /industries | Industry map environment | Hover/tap environment | Six-district map |
| 6 industries | Illustrated environment hero, workflow tabs running ProcessSim, constraints, integrations, solutions | Workflow sims | Unique environment per industry |
| /company | Editorial manifesto, capability bento, ownership comparison, timeline, commitments | Ownership toggle | Northstar hub constellation |
| /company/how-we-work | Sticky story through five stages with deliverable previews | Stage scrubber | Stage artefacts |
| /case-studies | Labelled placeholder with structure preview | Case-study anatomy explorer | Document stack |
| /resources and 3 articles | Editorial library with filters; article reading layout, contents rail | Filters, contents highlight | Guide covers per article |
| /contact | Split: form and live brief summary | Brief prefill, step progress | Routing illustration |
| /404 | Lost-signal scene | Links | Broken-path scene |

## Service demo map
business-website-development: responsive site preview · wordpress-development: block editor and live preview · wix-development: visual drag editor · shopify-development: storefront and cart · woocommerce-development: checkout and order admin · website-redesign: before/after slider · website-store-migrations: migration journey and redirect tester · wix-to-wordpress-migration: content mapping explorer · woocommerce-shopify-migration: two-way entity transfer · web-applications: SaaS app · mobile-applications: phone prototype · client-portals: client dashboard · internal-business-tools: editable job tracker · api-integrations: integration architecture with test events and retries · legacy-modernization: phased strangler migration · n8n-workflow-automation: workflow builder · ai-agents: agent task run with approval gate · ai-knowledge-assistants: cited Q&A assistant · intelligent-document-processing: extraction with human correction · ai-product-development: evaluation playground · business-intelligence-dashboards: filterable dashboard with drill-down · data-integration-pipelines: transformation pipeline with quality checks · automated-reporting: report generator · sales-marketing-analytics: attribution and funnel · operational-analytics: bottleneck board · cloud-deployment: deploy pipeline, scaling and rollback · website-maintenance: health monitor · performance-optimization: optimisation toggles with metrics · security-hardening: scan and fix

## Constraints kept
URLs, titles, descriptions, JSON-LD, links, enquiry behaviour and test hooks; company-only identity; sample data labelled; no invented proof. Review routes stay gated.

## Acceptance
Type check, build, crawler (preview and SITE_URL), Playwright (updated and new), axe, reduced motion and no-JS checks, screenshots of all 62 routes at 1440 and 390, visual review, page-by-page report with before/after.

## Deviations
- The `src/components/layouts/` library was not built as separate wrappers. Layouts live inside the page templates and components; the 25+ distinct layouts are listed in the final report.
- Industry pages use IndustryEnv zone inspection rather than ProcessSim per workflow; ProcessSim stays on the 9 solution pages.
- Removed unused components: Marquee, OrbitArt, ServicesHeroArt, Stats, SystemBuilder, WorkflowDiagram, HeroIllustration, HeroMotion (Lottie no longer loaded).
- Replaced `tests/hero-motion.spec.ts` with `tests/experience.spec.ts`.

## Progress
- [x] Foundation: tokens, fonts, iso engine, art primitives, GSAP helper
- [x] Header, mega menu, mobile nav, footer, buttons, FAQ, CTA (FAQ → numbered faq-ns; CTA → light brief ticket)
- [x] Homepage: hero ecosystem, story scroll, configurator, solution track, industry map, sections
- [x] 29 service demos and service template (2026-12-15: all 29 smoke-tested at 1280/390, 0 page errors, no overflow)
- [x] 5 category hubs (CategoryScene) and /services (atlas hero, directory, configurator)
- [x] ProcessSim, 9 solutions and index (friction picker + switchboard)
- [x] 6 industries (IndustryEnv) and index (district map + comparator tabs)
- [x] Company (ownership switch), how we work (stage rail + artefacts), case studies (anatomy explorer), resources (editorial list), articles (progress bar, section map), contact (live ticket), 404 (dead-end scene)
- [x] Tests (46/46), axe (15 templates clean), verifier (preview + production), 124 screenshots, report
