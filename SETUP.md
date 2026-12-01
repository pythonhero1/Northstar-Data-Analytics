# Set up the Northstar agent kit

1. Extract this ZIP into a dedicated Northstar project folder. Put CLAUDE.md, AGENTS.md, the hidden .claude folder and the other folders directly at the project root. Merge instructions deliberately if the repo already has project instructions.
2. Open a terminal in that folder and run `claude`. Run `/memory` to check that the repository's instructions loaded. Keep the kit under version control with the future site.
3. Paste the prompt in BOOTSTRAP-PROMPT.md. Claude can scaffold Astro if this is a new project. For an existing repo it should inspect the code and continue from the current state.
4. Review the handoff for launch inputs. A local build and local preview can proceed while the production domain, enquiry destination and approved proof are being finalized.

The kit defines the scope and build workflow. The site is created when Claude executes the bootstrap prompt.

References: [Claude Code memory](https://code.claude.com/docs/en/memory) and [Astro content collections](https://docs.astro.build/en/guides/content-collections/).
