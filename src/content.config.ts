import { defineCollection, reference, z } from 'astro:content';
import { file, glob } from 'astro/loaders';

const faq = z.object({ q: z.string(), a: z.string() });
const step = z.object({ title: z.string(), body: z.string() });

export const illustrationKinds = [
  'site-build', 'cms-blocks', 'store-catalog', 'redesign-compare', 'redirect-map', 'platform-move',
  'app-screens', 'mobile-device', 'portal-states', 'internal-table', 'api-sync', 'legacy-bridge',
  'workflow-nodes', 'agent-loop', 'knowledge-search', 'document-lanes', 'ai-product',
  'dashboard', 'pipeline', 'report-schedule', 'funnel', 'ops-board',
  'cloud-deploy', 'maintenance-cycle', 'performance-gauge', 'security-layers',
] as const;

const categories = defineCollection({
  loader: file('src/data/categories.yaml'),
  schema: z.object({
    title: z.string(),
    navTitle: z.string(),
    order: z.number(),
    icon: z.string(),
    outcome: z.string(),
    benefit: z.string(),
    headline: z.string(),
    intro: z.string(),
    examples: z.array(z.string()),
    differences: z.array(step),
    useCases: z.array(z.object({ title: z.string(), body: z.string(), services: z.array(reference('services')) })),
    process: z.array(step),
    technologies: z.array(z.string()),
    faqs: z.array(faq),
  }),
});

const services = defineCollection({
  loader: file('src/data/services.yaml'),
  schema: z.object({
    title: z.string(),
    category: reference('categories'),
    order: z.number(),
    featured: z.boolean().default(false),
    icon: z.string(),
    illustration: z.enum(illustrationKinds),
    headline: z.string(),
    summary: z.string(),
    problem: z.string(),
    scenarios: z.object({ business: z.string(), individual: z.string().optional() }),
    capabilities: z.array(step),
    deliverables: z.array(z.string()),
    dependencies: z.array(z.string()).default([]),
    process: z.array(step),
    integrations: z.array(z.string()),
    handover: z.array(z.string()),
    faqs: z.array(faq),
    relatedSolutions: z.array(reference('solutions')).default([]),
    relatedServices: z.array(reference('services')).default([]),
    relatedArticles: z.array(reference('articles')).default([]),
    cta: z.string(),
  }),
});

const solutions = defineCollection({
  loader: file('src/data/solutions.yaml'),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    icon: z.string(),
    headline: z.string(),
    summary: z.string(),
    friction: z.string(),
    whoExperiences: z.array(z.string()),
    inputs: z.array(z.string()),
    outputs: z.array(z.string()),
    workflow: z.array(z.object({ label: z.string(), detail: z.string(), human: z.boolean().default(false) })),
    checks: z.array(z.string()),
    implementation: z.array(step),
    measures: z.array(z.string()),
    services: z.array(reference('services')),
    industries: z.array(reference('industries')).default([]),
    cta: z.string(),
  }),
});

const industries = defineCollection({
  loader: file('src/data/industries.yaml'),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    icon: z.string(),
    headline: z.string(),
    summary: z.string(),
    intro: z.string(),
    workflows: z.array(step),
    constraints: z.array(z.string()),
    integrations: z.array(z.string()),
    measures: z.array(z.string()),
    solutions: z.array(reference('solutions')),
    services: z.array(reference('services')),
    cta: z.string(),
  }),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    topic: z.enum(['Websites', 'Automation', 'Analytics', 'Software', 'Support']),
    audience: z.array(z.enum(['Businesses', 'Individuals'])),
    readingMinutes: z.number(),
    relatedServices: z.array(reference('services')),
    relatedSolutions: z.array(reference('solutions')).default([]),
  }),
});

// Case studies publish only when the owner supplies approved material.
const caseStudies = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/case-studies' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    approved: z.literal(true),
    clientAttribution: z.string(),
    sector: reference('industries').optional(),
    services: z.array(reference('services')),
    solutions: z.array(reference('solutions')).default([]),
    challenge: z.string(),
    constraints: z.array(z.string()),
    work: z.array(z.string()),
    outcomes: z.array(z.object({ label: z.string(), value: z.string(), verified: z.literal(true) })),
    published: z.coerce.date(),
  }),
});

export const collections = { categories, services, solutions, industries, articles, caseStudies };
