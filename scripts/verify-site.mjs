#!/usr/bin/env node
/**
 * Static verification of the built site (dist/ by default) against docs/ROUTES.tsv.
 * Checks route coverage, review-route gating, unregistered pages, internal links and
 * fragments, metadata, headings, JSON-LD, canonical/sitemap consistency and a
 * privacy/claims scan. Exit code 1 on any failure.
 *   node scripts/verify-site.mjs [distDir]
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, process.argv[2] || 'dist');
const failures = [];
const warnings = [];
const fail = (m) => failures.push(m);
const warn = (m) => warnings.push(m);

// ---------- manifest ----------
const rows = readFileSync(join(root, 'docs/ROUTES.tsv'), 'utf8').trim().split('\n').slice(1).map((l) => {
  const [path, template, title, status] = l.split('\t');
  return { path, template, title, status };
});
const fileFor = (p) => (p === '/' ? 'index.html' : p === '/404' ? '404.html' : `${p.slice(1)}.html`); // build.format 'file'
const required = rows.filter((r) => r.status === 'required');
const review = rows.filter((r) => r.status === 'review');
const includeReview = process.env.NORTHSTAR_INCLUDE_REVIEW === 'true';

// ---------- collect built pages ----------
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const htmlFiles = walk(dist).filter((f) => f.endsWith('.html'));
const routeOf = (file) => {
  const rel = relative(dist, file).split(sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404';
  return '/' + rel.replace(/(\/index)?\.html$/, '');
};
const pages = new Map(htmlFiles.map((f) => [routeOf(f), readFileSync(f, 'utf8')]));

// ---------- coverage ----------
const missing = required.filter((r) => !pages.has(r.path)).map((r) => r.path);
if (missing.length) fail(`Missing required routes: ${missing.join(', ')}`);
for (const r of review) {
  if (pages.has(r.path) && !includeReview) fail(`Review route built without NORTHSTAR_INCLUDE_REVIEW: ${r.path}`);
  if (pages.has(r.path) && !/noindex/.test(pages.get(r.path))) fail(`Review route not noindex: ${r.path}`);
}
const manifestPaths = new Set(rows.map((r) => r.path));
const unregistered = [...pages.keys()].filter((p) => !manifestPaths.has(p));
if (unregistered.length) fail(`Built pages not in docs/ROUTES.tsv: ${unregistered.join(', ')}`);

// ---------- per-page checks ----------
const decode = (v) => v.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*"([^"]*)"`, 'i')); return m ? decode(m[1]) : null; };
const ids = new Map();
for (const [route, html] of pages) ids.set(route, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
const reviewPaths = new Set(review.map((r) => r.path));
const titles = new Map();
let linkCount = 0;
const site = process.env.SITE_URL ? new URL(process.env.SITE_URL) : null;

for (const [route, html] of pages) {
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  if (!title) fail(`${route}: missing <title>`);
  else { if (titles.has(title)) fail(`${route}: duplicate title with ${titles.get(title)}`); titles.set(title, route); }
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!desc || desc.length < 50) fail(`${route}: missing or short meta description`);
  if (desc && desc.length > 300) warn(`${route}: long meta description (${desc.length})`);
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) fail(`${route}: expected exactly one <h1>, found ${h1s}`);
  if (!/<html lang="en"/.test(html)) fail(`${route}: missing lang`);
  if (!/<meta property="og:title"/.test(html)) fail(`${route}: missing og:title`);
  const robots = (html.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || '';
  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  if (site) {
    if (route !== '/404' && !canonical) fail(`${route}: missing canonical with SITE_URL set`);
    if (canonical && new URL(canonical).pathname !== (route === '/' ? '/' : route)) fail(`${route}: canonical mismatch ${canonical}`);
    if (route !== '/404' && !reviewPaths.has(route) && /noindex/.test(robots)) fail(`${route}: noindex on production build`);
  } else if (!/noindex/.test(robots)) fail(`${route}: preview build must be noindex`);
  if (route === '/404' && !/noindex/.test(robots)) fail('/404 must be noindex');

  // JSON-LD
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const obj = JSON.parse(m[1]);
      if (JSON.stringify(obj).includes('"Person"')) fail(`${route}: JSON-LD contains a Person (team identity must stay private)`);
    } catch { fail(`${route}: invalid JSON-LD`); }
  }
  // Images
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (attr(m[0], 'alt') === null) fail(`${route}: <img> without alt`);

  // Internal links + fragments
  for (const m of html.matchAll(/<a\b[^>]*>/g)) {
    const href = attr(m[0], 'href');
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) continue;
    if (/^https?:\/\//.test(href)) { if (!site || new URL(href).host !== site.host) warn(`${route}: external link ${href}`); continue; }
    linkCount++;
    const [pathAndQuery, frag] = href.split('#');
    const path = (pathAndQuery.split('?')[0] || route).replace(/\/$/, '') || '/';
    const target = href.startsWith('#') ? route : path;
    if (!pages.has(target)) { fail(`${route}: broken link ${href}`); continue; }
    if (reviewPaths.has(target) && target !== route) fail(`${route}: public link to review route ${href}`);
    if (frag && !ids.get(target).has(frag)) fail(`${route}: missing fragment #${frag} in ${target}`);
  }
}

// ---------- sitemap ----------
if (site) {
  const sm = join(dist, 'sitemap-0.xml');
  if (!existsSync(sm)) fail('sitemap-0.xml missing with SITE_URL set');
  else {
    const xml = readFileSync(sm, 'utf8');
    const locs = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname.replace(/\/$/, '') || '/'));
    for (const r of required) if (r.path !== '/404' && !locs.has(r.path)) fail(`sitemap missing ${r.path}`);
    for (const p of locs) if (p === '/404' || reviewPaths.has(p)) fail(`sitemap must not include ${p}`);
  }
} else if (existsSync(join(dist, 'sitemap-index.xml'))) fail('preview build must not emit a sitemap');

// ---------- privacy and claims scan (all text output) ----------
const textFiles = walk(dist).filter((f) => /\.(html|xml|json|js|css|txt|svg)$/.test(f));
const patterns = [
  [/linkedin\.com\/in\//i, 'personal LinkedIn profile'],
  [/\b(our|meet the) (team members|founders?)\b/i, 'team directory phrasing'],
  [/\[OWNER INPUT/i, 'unfilled owner-input placeholder'],
  [/lorem ipsum/i, 'lorem ipsum'],
  [/\bTODO\b|\bFIXME\b/, 'TODO marker'],
  [/\btestimonial/i, 'testimonial'],
  [/\b(certified|accredited|award-winning)\b/i, 'credential claim'],
  [/\bguarantee(d|s)?\b(?! a particular)(?! percentage)/i, 'guarantee claim'],
  [/\b\d{2,3}% (faster|increase|more|uplift|growth|roi)\b/i, 'unapproved outcome metric'],
  [/\btrusted by\b|\bclients include\b/i, 'unapproved proof claim'],
];
const allowedEmail = (e) => /@example\.(com|org)$/i.test(e) || (process.env.PUBLIC_COMPANY_EMAIL && e === process.env.PUBLIC_COMPANY_EMAIL);
for (const f of textFiles) {
  const rel = relative(dist, f);
  const txt = readFileSync(f, 'utf8');
  for (const [re, label] of patterns) {
    const m = txt.match(re);
    if (m) {
      // Allow FAQ answers that explicitly decline guarantees ("We do not promise", "Can you guarantee ... No.")
      const ctx = txt.slice(Math.max(0, m.index - 160), m.index + 240);
      if (label === 'guarantee claim' && /(can you guarantee|do you offer guaranteed|do not promise|no\.|cannot guarantee)/i.test(ctx)) continue;
      fail(`${rel}: ${label} → "${m[0]}"`);
    }
  }
  for (const m of txt.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)) {
    if (/\.(png|jpg|svg|webp|woff2?|js|css)$/i.test(m[0])) continue;
    if (/^[^@]+@\d/.test(m[0]) || /@(fontsource|astrojs|tailwindcss)/.test(m[0])) continue;
    // Third-party licence banners kept intact in bundled vendor chunks (see docs/ASSETS.md).
    if (/^_astro\/(gsap|ScrollTrigger)\.[\w-]+\.js$/.test(rel) && m[0] === 'jack@greensock.com') continue;
    if (!allowedEmail(m[0])) fail(`${rel}: unexpected email address ${m[0]}`);
  }
}

// ---------- report ----------
const counts = {};
for (const r of required) { const k = r.path === '/' ? '/' : '/' + r.path.split('/')[1]; counts[k] = (counts[k] || 0) + (pages.has(r.path) ? 1 : 0); }
console.log(`Built pages: ${pages.size} (required ${required.length}, review ${review.length}${includeReview ? ' included' : ' gated'})`);
console.log('Required routes built by section:', JSON.stringify(counts));
console.log(`Internal links checked: ${linkCount}`);
console.log(`Mode: ${site ? `production (${site.origin})` : 'preview (noindex, no canonical, no sitemap)'}`);
warnings.forEach((w) => console.log(`WARN ${w}`));
if (failures.length) { failures.forEach((f) => console.log(`FAIL ${f}`)); console.log(`\n${failures.length} failure(s).`); process.exit(1); }
console.log('\nAll static checks passed.');
