# Acceptance checks

Include the GitHub connection evidence from GITHUB-PREFLIGHT.md in the handoff.

1. Run dependency install, Astro type checks, production build and existing tests. Document the actual commands and exit results. Run tools/check-kit.py for kit integrity.
2. Crawl the built or served preview and compare against docs/ROUTES.tsv. All required routes should work, with review-only routes gated. Validate internal links, fragments, metadata, images, canonical consistency, sitemap inclusion and unknown-path handling.
3. Check homepage, navigation, Services, representative detail templates and contact at approximately 390, 768 and 1440 pixels. Check reflow, contrast, keyboard, visible focus, reduced motion and touch. Exercise all four buyer-outcome selections, their service links, the required explainer dialog and its play, pause, restart and close controls, and resource filters. Verify the case-study placeholder and both dedicated migration pages. Capture screenshots if the environment supports them.
4. Verify enquiry validation, safe errors, success with a test destination, and retry behavior. Record any production delivery step that cannot be tested locally.
5. Inspect HTML, metadata, generated JSON and public assets for team identity leaks, placeholders and unapproved proof. Verify publication status for marketing claims. Confirm representative pages can be understood without animation.
6. Handoff with the local preview command, built-route counts and gaps, test evidence, decisions, approved production inputs and blockers. Production domain, contact destination, consent settings and approved legal/operator details require real owner inputs.

Verify both audience paths from the homepage to enquiry. Check that an individual can complete the form without a company name, that preselected choices can be edited and that approved direct contact links point to company channels.

Test menu disclosure, every visible link, Escape, focus restoration, pointer transitions, touch and contrast. Verify the Inter font and palette across representative templates.
