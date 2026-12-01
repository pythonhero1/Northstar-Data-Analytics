/**
 * Shared enquiry validation. Imported by the browser form and by any server-side
 * delivery adapter (see scripts/mock-enquiry-server.mjs for a reference), so the
 * same rules apply on both sides. Plain TypeScript with no dependencies.
 */
export const AUDIENCES = ['business', 'individual'] as const;
export type Audience = (typeof AUDIENCES)[number];

export const GOAL_IDS = ['web-ecommerce', 'custom-software', 'ai-automation', 'data-analytics', 'cloud-support', 'not-sure'] as const;
export const TIMELINES = ['', 'asap', '1-3-months', '3-6-months', 'flexible'] as const;

export interface EnquiryInput {
  audience?: string; goal?: string; service?: string; name?: string; email?: string;
  organization?: string; website?: string; message?: string; timeline?: string;
  consent?: string | boolean; hp?: string; elapsedMs?: number;
}
export interface Enquiry {
  audience: Audience; goal: (typeof GOAL_IDS)[number]; service: string | null; name: string; email: string;
  organization: string | null; website: string | null; message: string; timeline: string | null;
}
export type FieldErrors = Partial<Record<'audience' | 'goal' | 'service' | 'name' | 'email' | 'organization' | 'website' | 'message' | 'timeline' | 'consent', string>>;
export type Result = { ok: true; data: Enquiry } | { ok: false; errors: FieldErrors; spam?: boolean };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max) : '');

export function normalizeWebsite(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  const withScheme = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withScheme);
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) return '';
    return u.href;
  } catch {
    return '';
  }
}

export function validateEnquiry(input: EnquiryInput, validServiceIds?: readonly string[]): Result {
  // Spam controls: honeypot must be empty, and the form must not be submitted implausibly fast.
  if (clean(input.hp, 200) !== '' || (typeof input.elapsedMs === 'number' && input.elapsedMs < 2500)) {
    return { ok: false, errors: {}, spam: true };
  }
  const errors: FieldErrors = {};
  const audience = clean(input.audience, 20);
  const goal = clean(input.goal, 40);
  const service = clean(input.service, 80);
  const name = clean(input.name, 120);
  const email = clean(input.email, 254);
  const organization = clean(input.organization, 160);
  const websiteRaw = clean(input.website, 300);
  const message = clean(input.message, 5000);
  const timeline = clean(input.timeline, 20);
  const consent = input.consent === true || input.consent === 'on' || input.consent === 'true';

  if (!(AUDIENCES as readonly string[]).includes(audience)) errors.audience = 'Choose who the project is for.';
  if (!(GOAL_IDS as readonly string[]).includes(goal)) errors.goal = 'Choose what you want to achieve.';
  if (service && validServiceIds && !validServiceIds.includes(service)) errors.service = 'Choose a service from the list, or leave it blank.';
  if (name.length < 2) errors.name = 'Enter your name.';
  if (!EMAIL.test(email)) errors.email = 'Enter an email address in the format name@example.com.';
  // Organization is optional for everyone and never blocks an individual's submission.
  const website = normalizeWebsite(websiteRaw);
  if (website === '') errors.website = 'Enter a website address like example.com, or leave it blank.';
  if (message.length < 20) errors.message = 'Tell us a little more about the project (at least 20 characters).';
  if (!(TIMELINES as readonly string[]).includes(timeline)) errors.timeline = 'Choose a timeline from the list.';
  if (!consent) errors.consent = 'Confirm that we can use these details to reply to you.';

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      audience: audience as Audience,
      goal: goal as Enquiry['goal'],
      service: service || null,
      name, email,
      organization: organization || null,
      website: website || null,
      message,
      timeline: timeline || null,
    },
  };
}
