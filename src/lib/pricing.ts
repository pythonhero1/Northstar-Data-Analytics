/**
 * Engagement models shown on /pricing.
 * `from` stays null until the owner approves a published starting price
 * (project brief: publish fixed packages only with owner-approved pricing).
 * Example once approved: from: '£2,500'.
 */
export interface Model { id: string; name: string; tag: string; for: string; includes: string[]; from: string | null; unit: string; featured?: boolean }

export const MODELS: Model[] = [
  {
    id: 'discovery', name: 'Discovery sprint', tag: 'Start here', unit: 'fixed fee',
    for: 'Projects that need clarity before a quote: unclear requirements, several systems, or AI and automation feasibility questions.',
    includes: ['Workshops with the people involved', 'Process and system map', 'Prioritized scope with options', 'Fixed quote for the build'],
    from: null,
  },
  {
    id: 'project', name: 'Fixed-scope project', tag: 'Most common', unit: 'per project', featured: true,
    for: 'Websites, stores, migrations, dashboards and integrations where the scope can be written down up front.',
    includes: ['Written scope with exclusions', 'Fixed price and milestones', 'Previews at every stage', 'Handover, documentation and training'],
    from: null,
  },
  {
    id: 'phased', name: 'Phased build', tag: 'For larger builds', unit: 'per phase',
    for: 'Software products, portals and AI systems that are best delivered in releases, each scoped and priced separately.',
    includes: ['Release plan with a priced first phase', 'Review and reprioritization between phases', 'Working software after each phase', 'Stop after any phase with everything handed over'],
    from: null,
  },
  {
    id: 'care', name: 'Monthly care plan', tag: 'After launch', unit: 'per month',
    for: 'Sites and systems that need updates, monitoring, backups and small improvements after launch.',
    includes: ['Updates, monitoring and backups', 'Agreed hours for improvements', 'Response times written into the plan', 'Monthly report'],
    from: null,
  },
];

export const DRIVERS = [
  ['Number of templates or screens', 'Each distinct page type, screen or report adds design, build and testing time.'],
  ['Integrations', 'Every system we connect to needs mapping, error handling and testing. Well-documented APIs are quicker than older systems.'],
  ['Data and content', 'Migration volume, data quality and who writes the content all affect effort.'],
  ['AI and automation', 'Evaluation, human review steps and running costs need to be designed in, not added later.'],
  ['Compliance and security', 'Regulated data, audit trails and access controls add design and review work.'],
  ['Timeline', 'Fixed deadlines may need more people working in parallel, which changes the plan.'],
] as const;
