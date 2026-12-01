# WebFX design reference for Northstar

Source: user-supplied WebFX homepage HTML snapshot, the user-supplied screen recording, and [WebFX homepage](https://www.webfx.com/). This document extracts the structure and behavior for implementation in Astro.

| Reference pattern | Evidence in the supplied material | Northstar implementation |
|---|---|---|
| Conversion-led hero | A left-aligned outcome, a short proposal entry form and nearby trust copy. Source section label includes header-text-left-grid. | Outcome headline, concise company introduction, a first-step project selector and a secondary link to capabilities. Use only approved evidence. |
| Interactive framework | Inline SVG geometry, segment labels along paths, data-driven segment callouts and a central play control. The recording shows segments highlighting and an explainer opening in a dismissible overlay. | Original Northstar outcome map specified in ../HOMEPAGE-SPEC.md. Selecting a stage reveals its outcome, related capability and a service link. Play opens an original animated walkthrough in an accessible dialog. |
| Trust and featured work | A compact proof band and a gradient featured case-study section. Source section labels include cx-proof and gradient-featured-case-study. | Feature approved metrics and project outcomes when supplied. Until then use an explicitly labeled case-study placeholder and company process evidence. |
| Service and outcome exploration | Rotating pillar and card carousel blocks, followed by deeper explanatory sections. Source labels include rotating-3-pillars-carousel and wu-cards-carousel-block. | Use a segmented control and a responsive grid or manual carousel, with service categories tied to concrete buyer outcomes and links to dedicated pages. |
| Technical graphics | Inline vector paths, interface-style graphics and layered backgrounds support the content. The recorded explainer uses an isometric process illustration. | Use original diagrams, product-style UI mockups, restrained gradients and an original animated workflow to explain how Northstar's systems connect. |

Suggested homepage sequence: navigation and proposal entry, split hero, interactive framework, service pillars, solution and industry links, proof or case-study placeholder, delivery approach, resources and final project enquiry. Preserve the full B2B site map from the route manifest.

Build with original shapes, colors, copy and assets. The attachment is a WordPress page snapshot with external styles and scripts, analytics and form configuration. Treat the extracted structure as reference material. Implement equivalent behavior natively in Astro and keep reference material outside public assets.
