import { getCollection, type CollectionEntry } from 'astro:content';

export const COMPANY = {
  name: 'Northstar Data Analytics',
  shortName: 'Northstar',
  description:
    'Northstar Data Analytics builds websites, online stores, custom software, AI workflows and reporting for businesses and individual clients, working with clients directly from discovery to handover.',
  // Approved public company channel. Rendered only when the owner supplies it.
  email: (import.meta.env.PUBLIC_COMPANY_EMAIL as string | undefined) || '',
};

export const ENQUIRY_ENDPOINT = (import.meta.env.PUBLIC_ENQUIRY_ENDPOINT as string | undefined) || '';
export const IS_PREVIEW_BUILD = !import.meta.env.SITE;

export type Service = CollectionEntry<'services'>;
export type Category = CollectionEntry<'categories'>;
export type Solution = CollectionEntry<'solutions'>;
export type Industry = CollectionEntry<'industries'>;
export type Article = CollectionEntry<'articles'>;

export const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;

export const serviceUrl = (s: { data: { category: { id: string } }; id: string }) => `/services/${s.data.category.id}/${s.id}`;
export const categoryUrl = (id: string) => `/services/${id}`;
export const solutionUrl = (id: string) => `/solutions/${id}`;
export const industryUrl = (id: string) => `/industries/${id}`;
export const articleUrl = (id: string) => `/resources/${id}`;

export async function getCatalog() {
  const [categories, services, solutions, industries, articles] = await Promise.all([
    getCollection('categories'),
    getCollection('services'),
    getCollection('solutions'),
    getCollection('industries'),
    getCollection('articles'),
  ]);
  categories.sort(byOrder);
  services.sort((a, b) => {
    const ca = categories.findIndex((c) => c.id === a.data.category.id);
    const cb = categories.findIndex((c) => c.id === b.data.category.id);
    return ca - cb || a.data.order - b.data.order;
  });
  solutions.sort(byOrder);
  industries.sort(byOrder);
  articles.sort((a, b) => b.data.published.getTime() - a.data.published.getTime());
  const serviceMap = new Map(services.map((s) => [s.id, s]));
  const solutionMap = new Map(solutions.map((s) => [s.id, s]));
  const industryMap = new Map(industries.map((s) => [s.id, s]));
  const articleMap = new Map(articles.map((s) => [s.id, s]));
  const categoryMap = new Map(categories.map((s) => [s.id, s]));
  const servicesIn = (catId: string) => services.filter((s) => s.data.category.id === catId);
  const pick = <T>(map: Map<string, T>, refs: { id: string }[]) =>
    refs.map((r) => {
      const v = map.get(r.id);
      if (!v) throw new Error(`Unknown reference: ${r.id}`);
      return v;
    });
  return { categories, services, solutions, industries, articles, serviceMap, solutionMap, industryMap, articleMap, categoryMap, servicesIn, pick };
}

/** Enquiry deep link. Audience and service are preselected but editable on /contact. */
export function enquiryUrl(opts: { audience?: 'business' | 'individual'; service?: string; goal?: string } = {}) {
  const p = new URLSearchParams();
  if (opts.audience) p.set('audience', opts.audience);
  if (opts.goal) p.set('goal', opts.goal);
  if (opts.service) p.set('service', opts.service);
  const q = p.toString();
  return q ? `/contact?${q}` : '/contact';
}

/** Goals shown in the hero selector and on the enquiry form. Keys map to service categories. */
export const GOALS = [
  { id: 'web-ecommerce', label: 'Win more business online', short: 'Website or online store' },
  { id: 'custom-software', label: 'Make my systems work together', short: 'App, portal or integration' },
  { id: 'ai-automation', label: 'Free my team from manual work', short: 'Automation or AI' },
  { id: 'data-analytics', label: 'See what drives performance', short: 'Dashboards and reporting' },
  { id: 'cloud-support', label: 'Keep everything running', short: 'Hosting, maintenance or speed' },
  { id: 'not-sure', label: 'Not sure yet', short: 'Help me decide' },
] as const;
