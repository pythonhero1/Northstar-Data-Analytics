import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const LIVE = process.env.LIVE_URL || 'http://localhost:4322';
const MOCK = 'http://localhost:4399';
const SHOTS = 'qa-screenshots';

// ---------------- Navigation and mega menu ----------------
test.describe('header navigation', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('services mega menu: click, one-open, Escape, focus return, outside click', async ({ page }) => {
    await page.goto('/');
    const services = page.getByRole('button', { name: 'Services', exact: true }).first();
    const solutions = page.getByRole('button', { name: 'Solutions', exact: true }).first();
    await services.click();
    await expect(services).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#menu-services')).toBeVisible();
    for (const g of ['Web & E-commerce', 'Custom Software', 'AI & Automation', 'Data & Analytics', 'Cloud & Support']) {
      await expect(page.locator('#menu-services').getByRole('link', { name: g, exact: true })).toBeVisible();
    }
    await expect(page.locator('#menu-services').getByRole('link', { name: 'Explore All Services' })).toBeVisible();
    await expect(page.locator('#menu-services').getByRole('link', { name: /For myself/ })).toHaveAttribute('href', '/contact?audience=individual');
    await page.screenshot({ path: `${SHOTS}/menu-services-1440.png` });

    await solutions.click();
    await expect(services).toHaveAttribute('aria-expanded', 'false');
    await expect(solutions).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(solutions).toHaveAttribute('aria-expanded', 'false');
    await expect(solutions).toBeFocused();

    await services.click();
    await page.mouse.click(700, 850);
    await expect(services).toHaveAttribute('aria-expanded', 'false');
  });

  test('keyboard-only menu and hover with safe pointer path', async ({ page }) => {
    await page.goto('/');
    const industries = page.getByRole('button', { name: 'Industries', exact: true }).first();
    await industries.focus();
    await page.keyboard.press('Enter');
    await expect(industries).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Tab');
    await expect(page.locator('#menu-industries a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(industries).toBeFocused();

    // Hover opens; moving down into the panel keeps it open.
    const resources = page.getByRole('button', { name: 'Resources', exact: true }).first();
    await resources.hover();
    await expect(resources).toHaveAttribute('aria-expanded', 'true');
    const box = (await page.locator('#menu-resources').boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 15, { steps: 5 });
    await page.waitForTimeout(400);
    await expect(resources).toHaveAttribute('aria-expanded', 'true');
  });

  test('every header and footer link resolves', async ({ page, request }) => {
    await page.goto('/');
    const hrefs = await page.locator('header a[href], footer a[href]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')!))]);
    expect(hrefs.length).toBeGreaterThan(50);
    for (const h of hrefs.filter((x) => x.startsWith('/'))) {
      const r = await request.get(h);
      expect(r.status(), h).toBe(200);
    }
  });
});

test.describe('mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('stacked disclosures with touch; every service group reachable', async ({ page }) => {
    await page.goto('/');
    const toggle = page.locator('[data-mobile-toggle]');
    await toggle.tap();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const m = page.locator('#mobile-menu');
    await expect(m.getByRole('link', { name: 'Discuss Your Project' })).toBeVisible();
    await m.getByRole('button', { name: 'Services' }).tap();
    for (const g of ['Web & E-commerce', 'Custom Software', 'AI & Automation', 'Data & Analytics', 'Cloud & Support']) {
      await expect(m.getByRole('link', { name: g, exact: true })).toBeVisible();
    }
    await expect(m.getByRole('link', { name: 'Wix to WordPress Migration' })).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/menu-mobile-390.png` });
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});

// ---------------- Homepage framework ----------------
const OUTCOMES = [
  ['Digital Growth', '/services/web-ecommerce'],
  ['Connected Systems', '/services/custom-software'],
  ['Intelligent Operations', '/services/ai-automation'],
  ['Performance Intelligence', '/services/data-analytics'],
] as const;

async function checkFramework(page: Page) {
  const nodes = page.locator('[data-outcome]');
  await expect(nodes).toHaveCount(4);
  await expect(nodes.first()).toHaveAttribute('aria-pressed', 'true'); // Digital Growth default
  // Any order: 3, 1, 4, 2
  for (const i of [2, 0, 3, 1]) {
    const [label, href] = OUTCOMES[i];
    const btn = page.locator('[data-outcome]', { hasText: label });
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-outcome][aria-pressed="true"]')).toHaveCount(1);
    const panel = page.locator('[data-detail]:visible');
    await expect(panel).toHaveCount(1);
    const link = panel.locator(`a[href="${href}"]`);
    await expect(link).toBeVisible();
    const r = await page.request.get(href);
    expect(r.status()).toBe(200);
  }
}

test.describe('homepage outcome framework', () => {
  test('desktop: four outcomes, any order, keyboard, working links', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await checkFramework(page);
    // keyboard activation
    const conn = page.locator('[data-outcome="custom-software"]');
    await conn.focus();
    await page.keyboard.press('Space');
    await expect(conn).toHaveAttribute('aria-pressed', 'true');
    const data = page.locator('[data-outcome="data-analytics"]');
    await data.focus();
    await page.keyboard.press('Enter');
    await expect(data).toHaveAttribute('aria-pressed', 'true');
    // hover previews without changing selection
    await page.locator('[data-outcome="web-ecommerce"]').hover();
    await expect(page.locator('[data-outcome="web-ecommerce"]')).toHaveClass(/is-preview/);
    await expect(data).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#framework').screenshot({ path: `${SHOTS}/framework-1440.png` });
  });
  test('mobile: stacked selector with same content and controls', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto('/');
    await checkFramework(page);
    await expect(page.locator('[data-walkthrough-open]')).toBeVisible();
    await page.locator('#framework').screenshot({ path: `${SHOTS}/framework-390.png` });
    await ctx.close();
  });
});

// ---------------- Walkthrough dialog ----------------
test.describe('animated walkthrough', () => {
  test('no autoplay; play/pause/restart/close; Escape; focus restoration; auto-advance', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const dlg = page.locator('dialog#walkthrough');
    await page.waitForTimeout(1000);
    await expect(dlg).not.toBeVisible(); // no autoplay on load
    const play = page.locator('[data-walkthrough-open]');
    await play.click();
    await expect(dlg).toBeVisible();
    await expect(dlg.locator('[data-wt-count]')).toHaveText('Step 1 of 4');
    await expect(dlg.locator('[data-wt-toggle-label]')).toHaveText('Pause');
    await expect(dlg.getByText('fictitious sample data')).toBeVisible();
    await page.waitForTimeout(6500);
    await expect(dlg.locator('[data-wt-count]')).toHaveText('Step 2 of 4'); // advanced on its own
    await dlg.screenshot({ path: `${SHOTS}/walkthrough-step2-1440.png` });
    // pause holds position
    await dlg.locator('[data-wt-toggle]').click();
    await expect(dlg.locator('[data-wt-toggle-label]')).toHaveText('Play');
    await page.waitForTimeout(6500);
    await expect(dlg.locator('[data-wt-count]')).toHaveText('Step 2 of 4');
    // manual step
    await dlg.locator('[data-wt-next]').click();
    await expect(dlg.locator('[data-wt-count]')).toHaveText('Step 3 of 4');
    // restart
    await dlg.locator('[data-wt-restart]').click();
    await expect(dlg.locator('[data-wt-count]')).toHaveText('Step 1 of 4');
    await expect(dlg.locator('[data-wt-toggle-label]')).toHaveText('Pause');
    // Escape closes, stops, restores focus
    await page.keyboard.press('Escape');
    await expect(dlg).not.toBeVisible();
    await expect(play).toBeFocused();
    // Close button
    await page.keyboard.press('Enter');
    await expect(dlg).toBeVisible();
    await dlg.getByRole('button', { name: 'Close walkthrough' }).click();
    await expect(dlg).not.toBeVisible();
    await expect(play).toBeFocused();
    // Reopen starts from scene 1 (playback was stopped)
    await play.click();
    await expect(dlg.locator('[data-wt-count]')).toHaveText('Step 1 of 4');
    await dlg.getByRole('button', { name: 'Close walkthrough' }).click();
  });

  test('reduced motion: manual stepping, no auto-advance, static content', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.locator('[data-walkthrough-open]').click();
    const dlg = page.locator('dialog#walkthrough');
    await expect(dlg.locator('[data-wt-rm-note]')).toBeVisible();
    await expect(dlg.locator('[data-wt-toggle]')).toBeHidden();
    await page.waitForTimeout(7000);
    await expect(dlg.locator('[data-wt-count]')).toHaveText('Step 1 of 4');
    for (const n of [2, 3, 4]) {
      await dlg.locator('[data-wt-next]').click();
      await expect(dlg.locator('[data-wt-count]')).toHaveText(`Step ${n} of 4`);
    }
    await expect(dlg.locator('.wt-scene.is-active .a3')).toHaveCSS('opacity', '1');
    await dlg.screenshot({ path: `${SHOTS}/walkthrough-reduced-motion.png` });
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-walkthrough-open]')).toBeFocused();
    await ctx.close();
  });

  test('touch: tap to open, tap controls', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.locator('[data-walkthrough-open]').tap();
    const dlg = page.locator('dialog#walkthrough');
    await expect(dlg).toBeVisible();
    await dlg.locator('[data-wt-toggle]').tap();
    await expect(dlg.locator('[data-wt-toggle-label]')).toHaveText('Play');
    await dlg.screenshot({ path: `${SHOTS}/walkthrough-390.png` });
    await dlg.getByRole('button', { name: 'Close walkthrough' }).tap();
    await expect(dlg).not.toBeVisible();
    await ctx.close();
  });
});

// ---------------- Audience paths to enquiry ----------------
test.describe('audience paths and enquiry (preview build)', () => {
  test('hero goal selector carries the choice forward', async ({ page }) => {
    await page.goto('/');
    await page.selectOption('#hero-goal', 'data-analytics');
    await page.getByRole('button', { name: /Start my enquiry/ }).click();
    await expect(page).toHaveURL(/\/contact\?goal=data-analytics/);
    await expect(page.locator('input[name=goal][value=data-analytics]')).toBeChecked();
  });

  test('individual path: preselected, editable, completes without company name; preview never claims delivery', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Start a personal project' }).first().click();
    await expect(page).toHaveURL(/audience=individual/);
    await expect(page.locator('input[name=audience][value=individual]')).toBeChecked();
    // editable
    await page.locator('label.opt', { hasText: 'For my business or organization' }).click();
    await expect(page.locator('input[name=audience][value=business]')).toBeChecked();
    await page.locator('label.opt', { hasText: 'For myself' }).click();
    await expect(page.locator('input[name=audience][value=individual]')).toBeChecked();
    // step 1 validation
    await page.getByRole('button', { name: /Continue/ }).click();
    await expect(page.locator('[data-error-summary]')).toBeVisible();
    await expect(page.locator('#err-goal')).toBeVisible();
    await page.locator('label.opt', { hasText: 'Win more business online' }).click();
    await page.selectOption('#f-service', 'business-website-development');
    await page.getByRole('button', { name: /Continue/ }).click();
    await expect(page.locator('[data-step="2"]')).toBeVisible();
    // empty submit shows errors
    await page.getByRole('button', { name: /Check enquiry/ }).click();
    await expect(page.locator('#err-name')).toBeVisible();
    await expect(page.locator('#err-email')).toBeVisible();
    await expect(page.locator('#f-name')).toHaveAttribute('aria-invalid', 'true');
    await page.waitForTimeout(2600);
    await page.fill('#f-name', 'Sample Person');
    await page.fill('#f-email', 'not-an-email');
    await page.fill('#f-website', 'bad url with spaces');
    await page.fill('#f-message', 'I need a portfolio site with a contact form and blog.');
    await page.check('#consent');
    await page.getByRole('button', { name: /Check enquiry/ }).click();
    await expect(page.locator('#err-email')).toBeVisible();
    await expect(page.locator('#err-website')).toBeVisible();
    await page.fill('#f-email', 'person@example.com');
    await page.fill('#f-website', '');
    // organization left blank on purpose
    await page.getByRole('button', { name: /Check enquiry/ }).click();
    const result = page.locator('[data-result]');
    await expect(result).toHaveAttribute('data-state', 'preview');
    await expect(result).toContainText('not sent');
    await expect(page.getByText('has been sent')).toHaveCount(0);
    await expect(result).toContainText('"audience": "individual"');
    await expect(result).toContainText('"organization": null');
    await page.screenshot({ path: `${SHOTS}/contact-preview-result-1440.png`, fullPage: true });
  });

  test('business path from service page preselects service and goal', async ({ page }) => {
    await page.goto('/services/web-ecommerce/wix-to-wordpress-migration');
    await page.locator('a[href*="/contact?audience=business&service=wix-to-wordpress-migration"]').first().click();
    await expect(page.locator('input[name=audience][value=business]')).toBeChecked();
    await expect(page.locator('#f-service')).toHaveValue('wix-to-wordpress-migration');
    await expect(page.locator('input[name=goal][value=web-ecommerce]')).toBeChecked();
    await page.selectOption('#f-service', 'automated-reporting'); // editable, goal follows
    await expect(page.locator('input[name=goal][value=data-analytics]')).toBeChecked();
  });
});

// ---------------- Enquiry with test destination ----------------
test.describe('enquiry delivery (test destination build)', () => {
  async function fillValid(page: Page) {
    await page.goto(`${LIVE}/contact?audience=individual&goal=custom-software`);
    await expect(page.locator('[data-preview-banner]')).toHaveCount(0);
    await page.getByRole('button', { name: /Continue/ }).click();
    await page.waitForTimeout(2600);
    await page.fill('#f-name', 'Sample Person');
    await page.fill('#f-email', 'person@example.com');
    await page.fill('#f-message', 'A small internal tool to track client requests and invoices.');
    await page.check('#consent');
  }
  test('success only after a 2xx from the destination', async ({ page, request }) => {
    await request.post(`${MOCK}/__mode`, { data: { fail: 0, reset: true } });
    await fillValid(page);
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.locator('[data-result]')).toHaveAttribute('data-state', 'success');
    await expect(page.locator('[data-result]')).toContainText('has been sent');
    expect((await (await request.get(`${MOCK}/__received`)).json()).received).toBe(1);
  });
  test('server failure shows a safe error, keeps data, and retry succeeds', async ({ page, request }) => {
    await request.post(`${MOCK}/__mode`, { data: { fail: 1, reset: true } });
    await fillValid(page);
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    const result = page.locator('[data-result]');
    await expect(result).toHaveAttribute('data-state', 'error');
    await expect(result).toContainText('was not sent');
    await expect(result).not.toContainText('500');
    await expect(page.locator('#f-name')).toHaveValue('Sample Person');
    await page.screenshot({ path: `${SHOTS}/contact-error-retry.png` });
    await result.getByRole('button', { name: 'Try again' }).click();
    await expect(result).toHaveAttribute('data-state', 'success');
    expect((await (await request.get(`${MOCK}/__received`)).json()).received).toBe(1);
  });
  test('server-side validation rejects bad payloads independently of the browser', async ({ request }) => {
    const bad = await request.post(`${MOCK}/enquiry`, { data: { audience: 'robot', goal: 'x', name: '', email: 'nope', message: 'short', consent: false, elapsedMs: 9000 } });
    expect(bad.status()).toBe(422);
    const body = await bad.json();
    expect(Object.keys(body.errors)).toEqual(expect.arrayContaining(['audience', 'goal', 'name', 'email', 'message', 'consent']));
    const spam = await request.post(`${MOCK}/enquiry`, { data: { audience: 'individual', goal: 'not-sure', name: 'Bot', email: 'b@example.com', message: 'x'.repeat(30), consent: true, hp: 'filled', elapsedMs: 9000 } });
    expect(spam.status()).toBe(400);
    const noOrg = await request.post(`${MOCK}/enquiry`, { data: { audience: 'individual', goal: 'not-sure', name: 'Sample Person', email: 'p@example.com', message: 'A personal website with a blog and newsletter.', consent: true, elapsedMs: 9000 } });
    expect(noOrg.status()).toBe(200);
  });
});

// ---------------- Collections, migrations, 404 ----------------
test('resource filters: search, topic, audience, empty state, reset (keyboard)', async ({ page }) => {
  await page.goto('/resources');
  const items = page.locator('[data-filter-item]');
  await expect(items).toHaveCount(3);
  await page.locator('#r-search').focus();
  await page.keyboard.type('dashboard');
  await expect(page.locator('[data-filter-item]:visible')).toHaveCount(1);
  await expect(page.locator('[data-filter-count]')).toHaveText('1 of 3 shown');
  await page.fill('#r-search', '');
  await page.selectOption('#r-topic', 'Automation');
  await expect(page.locator('[data-filter-item]:visible')).toHaveCount(1);
  await page.fill('#r-search', 'zzzz');
  await expect(page.locator('[data-filter-empty]')).toBeVisible();
  await page.locator('[data-filter-empty] [data-filter-reset]').press('Enter');
  await expect(page.locator('[data-filter-item]:visible')).toHaveCount(3);
  await expect(page.locator('#r-search')).toBeFocused();
});

test('case-study placeholder is labeled and links nowhere fictional', async ({ page }) => {
  await page.goto('/case-studies');
  await expect(page.getByRole('heading', { name: 'Case studies coming soon' })).toBeVisible();
  expect(await page.locator('main a[href^="/case-studies/"]').count()).toBe(0);
});

test('migration overview links to both dedicated migration pages', async ({ page }) => {
  await page.goto('/services/web-ecommerce/website-store-migrations');
  for (const [name, href] of [['Wix to WordPress Migration', '/services/web-ecommerce/wix-to-wordpress-migration'], ['WooCommerce ↔ Shopify Migration', '/services/web-ecommerce/woocommerce-shopify-migration']]) {
    const link = page.locator(`#paths-h ~ div a[href="${href}"]`);
    await expect(link).toBeVisible();
    await link.click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.breadcrumbs, nav[aria-label=Breadcrumb]')).toContainText(name);
    await page.goBack();
  }
  await page.goto('/services/web-ecommerce/woocommerce-shopify-migration');
  await expect(page.locator('main')).toContainText('either direction');
  await expect(page.locator('main')).toContainText('variant');
  await expect(page.locator('main')).toContainText('checkout');
});

test('unknown routes return a real 404 page', async ({ page }) => {
  const r = await page.goto('/this/does/not/exist');
  expect(r!.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'We could not find that page' })).toBeVisible();
});

// ---------------- Visual system, viewports, accessibility ----------------
const PAGES = [
  ['home', '/'], ['services', '/services'], ['category', '/services/data-analytics'], ['service', '/services/web-ecommerce/wix-to-wordpress-migration'],
  ['solution', '/solutions/invoice-processing'], ['industry', '/industries/professional-services'], ['article', '/resources/planning-a-business-dashboard'],
  ['company', '/company'], ['contact', '/contact'], ['case-studies', '/case-studies'],
] as const;

test('Inter font and palette tokens on representative templates', async ({ page }) => {
  for (const [, url] of PAGES) {
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const s = await page.evaluate(() => {
      const cs = (el: Element | null) => (el ? getComputedStyle(el) : null);
      return {
        body: cs(document.body)!.fontFamily, h1: cs(document.querySelector('h1'))!.fontFamily, h1Color: cs(document.querySelector('h1'))!.color, h1Dark: !!document.querySelector('h1')!.closest('.env-night, .ink'),
        cta: cs(document.querySelector('header .btn-primary'))!.backgroundColor,
        interLoaded: [...document.fonts].some((f) => /Inter/.test(f.family) && f.status === 'loaded'),
      };
    });
    expect(s.body, url).toMatch(/Inter/);
    expect(s.h1, url).toMatch(/Inter/);
    expect(s.h1Color, url).toBe(s.h1Dark ? 'rgb(255, 255, 255)' : 'rgb(34, 34, 34)');
    expect(s.cta, url).toBe('rgb(23, 91, 181)');
    expect(s.interLoaded, url).toBe(true);
  }
});

for (const width of [390, 768, 1440]) {
  test(`no horizontal overflow and screenshots at ${width}px`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: width < 1024 });
    const page = await ctx.newPage();
    for (const [name, url] of PAGES) {
      await page.goto(url);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${url} @${width}`).toBeLessThanOrEqual(0);
      if (['home', 'services', 'service', 'contact'].includes(name)) await page.screenshot({ path: `${SHOTS}/${name}-${width}.png`, fullPage: true });
    }
    await ctx.close();
  });
}

test('axe: no WCAG 2.1 A/AA violations on representative pages', async ({ page }) => {
  test.setTimeout(300_000); // ~10 pages x settle + axe; slow on this Mac
  const all: string[] = [];
  for (const [, url] of PAGES) {
    await page.goto(url);
    await page.waitForTimeout(2500); // let entry animations settle so contrast is measured at rest
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    for (const v of r.violations) all.push(`${url}: ${v.id} (${v.impact}) ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
  }
  // Also with the mega menu and walkthrough open
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Services', exact: true }).first().click();
  let r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  r.violations.forEach((v) => all.push(`menu open: ${v.id} ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`));
  await page.keyboard.press('Escape');
  await page.locator('[data-walkthrough-open]').click();
  await page.waitForTimeout(4600); // scene 1 fully revealed (last reveal ends at 4.4 s)
  r = await new AxeBuilder({ page }).include('dialog#walkthrough').withTags(['wcag2a', 'wcag2aa']).analyze();
  r.violations.forEach((v) => all.push(`walkthrough: ${v.id} ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`));
  expect(all, all.join('\n')).toEqual([]);
});

test('pages remain understandable with animation disabled', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const url of ['/', '/services', '/services/ai-automation/intelligent-document-processing', '/solutions/lead-intake-routing']) {
    await page.goto(url);
    await page.waitForTimeout(300);
    // Every illustration's text is visible (animations settle to final state).
    const hidden = await page.evaluate(() => [...document.querySelectorAll('.illus-frame *, .wf-step, .fw-events li')].filter((el) => getComputedStyle(el).opacity === '0').length);
    expect(hidden, url).toBe(0);
  }
  await page.goto('/services');
  await page.screenshot({ path: `${SHOTS}/services-reduced-motion-1440.png` });
  await ctx.close();
});
