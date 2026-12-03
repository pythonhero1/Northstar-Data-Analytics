# 2026-12-01 Full site build

Status: complete locally (2026-12-01). Evidence: handoff/2026-12-01-handoff.md. Owner instruction for this session: build and verify locally. Ask before pushing or publishing.

## Goal
Ship the full Northstar Data Analytics site in Astro + TypeScript covering every `required` route in docs/ROUTES.tsv, with `review` routes gated.

## Preflight (2026-12-01)
- Folder is not a Git repository. No remote, no upstream, `gh` not installed. GitHub target unconfirmed. Local work continues in this dedicated folder; no `git init`, remote, commit or push without owner instruction.
- No Node on PATH and no Homebrew. Installed official Node v22.23.5 (SHA-256 verified) user-locally at `~/.local/node`. Package manager: npm 10.9.9 (no existing lockfile).

## Architecture decisions
- Astro 5, `output: 'static'`, `trailingSlash: 'never'`, `build.format: 'directory'`. 404 served from `dist/404.html` (Astro preview and most static hosts return status 404).
- Tailwind CSS v4 via `@tailwindcss/vite`; design tokens in `@theme` (WebFX-led palette, Inter via `@fontsource-variable/inter`, OFL-1.1).
- Content collections (`src/content.config.ts`): `categories`, `services`, `solutions`, `industries` (YAML, `file()` loader), `articles` and `caseStudies` (Markdown, `glob()` loader). Cross-links use `reference()` so bad IDs fail the build.
- Navigation and mega menu derive from the collections (`src/lib/site.ts`).
- Review routes (`/privacy`, `/terms`, `/cookies`, `/pricing`, `/resources/project-readiness-assessment`) are built only when `NORTHSTAR_INCLUDE_REVIEW=true` and always `noindex`. No public links to them.
- `site` comes from `SITE_URL`. Without it, pages render `noindex`, no canonical and no sitemap (preview mode). Production domain is an owner input.
- Enquiry: static form with shared dependency-free validation (`src/lib/enquiry.ts`). Posts JSON to `PUBLIC_ENQUIRY_ENDPOINT` when configured; otherwise a labeled preview mode that never claims delivery. Honeypot checked on both sides, minimum fill time enforced server-side; production server adapter is an open production input.

## Steps
1. [x] Scaffold, tokens, layout, header/mega menu, footer.
2. [x] Collections + content for 5 categories, 29 services, 9 solutions, 6 industries, 3 articles.
3. [x] Homepage: hero + goal selector, audience entry points, outcome framework, walkthrough dialog, service groups, solutions/industries, case-study placeholder, approach, resources, enquiry.
4. [x] Hubs and templates: services (animated hero), category, service, solution, industry, case studies, resources (filter), article, company, how we work, contact, 404, gated review routes.
5. [x] QA tooling: route/link/metadata/privacy crawler (`scripts/verify-site.mjs`), Playwright interaction + viewport screenshots, axe.
6. [x] Handoff + memory updates.

## Acceptance checks
See docs/VERIFICATION.md. Evidence goes to handoff/2026-12-01-handoff.md.

## Future resource proposals
- "Choosing between WordPress, Wix and Shopify" — individuals and small businesses — web-ecommerce services.
- "What to prepare before commissioning a client portal" — service firms — client-portals, api-integrations.
- "Human review in AI document workflows" — operations leads — intelligent-document-processing, invoice-processing.
- "Maintenance plans: what ongoing support should cover" — site owners — website-maintenance, security-hardening.

## Deviations
- 29 service routes (manifest count), not 30 as first estimated.
- Playwright uses installed Chrome: bundled Chromium unsupported on macOS 13.
- Live enquiry additionally gated on `PUBLIC_DATA_HANDLING_APPROVED=true` to enforce the approved-copy requirement.
- Technology groups use text labels with monogram tiles instead of vendor logos pending owner confirmation of offered stacks.
