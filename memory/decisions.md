# Decisions

- Owner requires Astro, Claude Code, a full B2B website and private team identities.
- Owner supplied EnDevSols, DEVROCKETZ and WebFX as references and highlighted service-page motion, icon use and WebFX's interactive framework.
- Working kit defaults: TypeScript, reusable Astro templates, Tailwind for a new repo and an original buyer-outcome framework. The owner flagged the earlier generic process labels as too basic. Use the four buyer-facing outcomes in docs/HOMEPAGE-SPEC.md.
- Owner approved a case-study placeholder until implementation is complete. WebFX structure and graphics are design references. The required walkthrough and dedicated migration routes are part of build acceptance.

- Owner clarified that Northstar serves both businesses and individual clients, and works with them directly. Public-facing team identities remain private.

- Owner designated WebFX as the primary reference for visual structure, font, colors and mega menu. The build uses Inter and the verified WebFX-led tokens and adapted navigation in docs/WEBFX-DESIGN-SYSTEM.md.

- 2026-12-01 (build session, agent-recorded; owner to confirm): Astro 5 static build, no trailing slash, `SITE_URL` gates canonicals/sitemap/indexing, review routes gated by `NORTHSTAR_INCLUDE_REVIEW`, live enquiry gated by endpoint + `PUBLIC_DATA_HANDLING_APPROVED`. Owner instruction this session: ask before pushing or publishing.

- 2026-12-03 (owner): the static design was too simple. The owner wants dynamic, interactive motion across the whole site. Implementation and limits: plans/2026-12-03-sitewide-motion.md.
