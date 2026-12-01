/** Company delivery process, shared by the homepage, Company and How We Work pages. */
export const DELIVERY_STEPS = [
  {
    title: 'Discovery',
    short: 'A conversation about goals, users, current tools and constraints.',
    detail: 'We start with a call about what you want to achieve, who will use the result, which tools you already rely on and any deadlines or constraints. For larger projects we may run a short paid discovery to map workflows and data before quoting.',
    youGet: 'A summary of what we heard and the questions still open.',
  },
  {
    title: 'Written scope',
    short: 'What is included, what is not, timeline and a quote.',
    detail: 'You receive a written scope covering deliverables, exclusions, dependencies, milestones and price. Projects are quoted against scope. Larger builds are split into releases so you can review progress and budget at each stage.',
    youGet: 'A scope document and quote to approve before work starts.',
  },
  {
    title: 'Design and build',
    short: 'Short review cycles with working previews.',
    detail: 'Work happens in short cycles with previews you can click through. We share decisions as they come up, keep a change log, and agree any scope changes in writing before acting on them.',
    youGet: 'Regular previews and a clear record of decisions.',
  },
  {
    title: 'Test and launch',
    short: 'Checked against the scope, then launched with a plan.',
    detail: 'We test against the acceptance criteria in the scope, including forms, integrations, devices and accessibility basics. Launches follow a checklist with a rollback plan where data or URLs are involved.',
    youGet: 'Test results and a launch checklist.',
  },
  {
    title: 'Handover and support',
    short: 'Access, code and documentation in your name.',
    detail: 'Accounts, source code, credentials guidance and documentation are handed over to you. We walk your team through common tasks and offer ongoing support plans if you want them, with response expectations written down.',
    youGet: 'Ownership of everything delivered, plus optional support.',
  },
] as const;
