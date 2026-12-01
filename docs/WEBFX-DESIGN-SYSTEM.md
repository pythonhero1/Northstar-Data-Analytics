# WebFX-led visual direction and navigation

WebFX is the primary reference for typography, palette, header structure, navigation and homepage composition. The reference was checked on the live homepage with Websites & AI Services open. EnDevSols informs service depth and technical illustration. DEVROCKETZ informs service scope and handover. Express the navigation, graphics and copy through Northstar's own content and visual identity.

## Typography and colors

Use Inter for headings, body copy, navigation and controls, with a system sans-serif fallback. Use a licensed Inter distribution and follow its attribution requirements. Use approximately 400–500 for body text and 600–800 for navigation, controls and headings. Set a responsive scale in rem and preserve a strong hierarchy.

| Role | Token | Source or application |
|---|---|---|
| Primary blue | #207DE9 | Observed on WebFX's hero label and proposal button. Use for highlights and graphical accents. |
| Heading | #222222 | Observed on the main hero headline. |
| Navigation/body ink | #374046 | Observed on the submenu. Use for readable text. |
| Panel surface | #F9FBFF | Observed on a WebFX submenu. |
| Main surface | #FFFFFF | Observed on the live body. |
| Muted neutral | #6E7B81 | Observed on the body element. Check contrast against the actual surface. |
| Accessible solid CTA | #175BB5 | Northstar's darker blue for normal-size white button text. Check contrast in every state. |

Use pale blue sections, white panels and deep ink text. Use primary and accent blues to emphasize key interfaces. Keep graphic accents subordinate to the blue-led site palette. Check text, controls and focus states for WCAG AA contrast.

## Header and mega menu

WebFX uses a utility strip above the main navigation, followed by a logo, category triggers with chevrons and a separate primary proposal button. Its Websites & AI Services panel groups links under icon-led headings including Design, AI Services, Development and Challenges We Solve. Adapt this information hierarchy to Northstar.

- Utility strip with approved company contact links and a short direct-client message if useful. Main row with the Northstar wordmark, Services, Solutions, Industries, Case Studies, Resources, Company and a distinct Discuss Your Project button.
- Services panel uses icon-led groups for Web & E-commerce, Custom Software, AI & Automation, Data & Analytics, and Cloud & Support. Each group has a hub link and a curated set of prominent service links. Keep every service accessible through the corresponding hub. Include a compact “Explore All Services” link and a distinct project enquiry panel with business and individual options.
- Solutions and Industries panels group their destinations with concise labels. Resources and Company may use shorter disclosures where appropriate. Link Case Studies directly. Take links from the route manifest or the app's shared route data.
- Desktop supports click and optional hover. Provide a safe pointer path into the panel, visible focus, native disclosure buttons, aria-expanded, Escape to close and focus return. Close with outside click. Only one panel is open at a time. Mobile uses stacked disclosures, reachable section links and a visible enquiry action. Test touch and keyboard without hover.
