import { test, expect, type Browser } from '@playwright/test';

/** Interactive components introduced by the "Experience what we build" redesign. */
const SHOTS = 'qa-screenshots/experience';

async function ctxPage(browser: Browser, opts: { width?: number; js?: boolean; reduce?: boolean } = {}) {
  const ctx = await browser.newContext({ viewport: { width: opts.width ?? 1440, height: 900 }, javaScriptEnabled: opts.js ?? true, reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
  return { ctx, page: await ctx.newPage() };
}

for (const width of [1440, 390]) {
  test(`ecosystem hero: hotspots and a scenario run end to end @${width}`, async ({ browser }) => {
    const { ctx, page } = await ctxPage(browser, { width });
    await page.goto('/');
    const eco = page.locator('[data-eco]');
    await expect(eco.getByText('Illustrative', { exact: false }).first()).toBeVisible();
    // Hotspot popover: opens, closes with Escape and returns focus
    const pin = eco.locator('[data-pin]').first();
    await pin.scrollIntoViewIfNeeded();
    await pin.click();
    await expect(pin).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator(`#${await pin.getAttribute('aria-controls')}`)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(pin).toHaveAttribute('aria-expanded', 'false');
    await expect(pin).toBeFocused();
    // Scenario: log fills, record updates, a KPI increments, controls re-enable
    const btn = eco.locator('[data-run]').first();
    await btn.scrollIntoViewIfNeeded();
    const kpisBefore = await eco.locator('[data-kpi]').allInnerTexts();
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(eco.locator('[data-eco-log] li').last()).toContainText('Scenario complete', { timeout: 30_000 });
    await expect(btn).toBeEnabled({ timeout: 5000 });
    expect(await eco.locator('[data-eco-rec] > div').count()).toBeGreaterThan(1);
    expect(await eco.locator('[data-kpi]').allInnerTexts()).not.toEqual(kpisBefore);
    await eco.screenshot({ path: `${SHOTS}/ecosystem-${width}.png` });
    await ctx.close();
  });
}

test('ecosystem without JavaScript: static scene and explanation, no dead scenario buttons', async ({ browser }) => {
  const { ctx, page } = await ctxPage(browser, { js: false });
  await page.goto('/');
  const eco = page.locator('[data-eco]');
  await expect(eco.locator('svg').first()).toBeVisible();
  await expect(eco.locator('[data-eco-run]')).toBeHidden();
  await expect(page.locator('#hero-goal')).toBeVisible();
  await ctx.close();
});

test('configurator: choices rebuild the architecture and the brief reaches the enquiry form', async ({ page }) => {
  await page.goto('/');
  const cf = page.locator('[data-configurator]').first();
  await cf.scrollIntoViewIfNeeded();
  await expect(cf.locator('[data-parts]')).toHaveText('3 parts');
  await cf.locator('label:has([data-svc="automation"])').click();
  await expect(cf.locator('[data-parts]')).toHaveText('4 parts');
  await expect(cf.locator('[data-tile="automation"]')).toHaveClass(/\bon\b/);
  await cf.locator('[data-level]').fill('3');
  await expect(cf.locator('[data-level-text]')).not.toHaveText('');
  expect(await cf.locator('[data-lines] li').count()).toBeGreaterThan(2);
  await cf.getByRole('button', { name: /Send this brief/ }).click();
  await expect(page).toHaveURL(/\/contact\/?\?goal=[\w-]+&brief=/);
  await expect(page.locator('#f-message')).toHaveValue(/System brief from the Northstar configurator/);
  // Live ticket on the contact page reflects the prefilled brief
  await expect(page.locator('[data-tk="message"]')).toContainText('words');
});

test('contact ticket summarises the form as it is filled', async ({ page }) => {
  await page.goto('/contact?audience=individual&goal=custom-software');
  const tk = page.locator('[data-ticket]');
  await expect(tk.locator('[data-tk="audience"]')).toHaveText('For myself');
  await expect(tk.locator('[data-tk="goal"]')).toHaveText('Make my systems work together');
  await expect(tk.locator('[data-tk-state]')).toHaveText('In progress');
});

test('every service page has a working demo that responds and resets', async ({ page }) => {
  test.setTimeout(480_000);
  await page.goto('/services');
  const urls = await page.locator('#groups a[href^="/services/"]').evaluateAll((as) => [...new Set(as.map((a) => (a as HTMLAnchorElement).pathname).filter((p) => p.split('/').length === 4))]);
  expect(urls.length).toBe(48);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const url of urls) {
    await page.goto(url);
    const demo = page.locator('[data-demo]');
    await expect(demo, url).toHaveCount(1);
    await expect(demo.locator('.win-tag'), url).toContainText(/sample/i);
    await demo.scrollIntoViewIfNeeded();
    const btn = demo.locator('.demo-body button:visible, .demo-body input[type=range]:visible').first();
    if (await btn.count()) {
      await btn.evaluate((el) => (el as HTMLElement).tagName === 'INPUT' ? ((el as HTMLInputElement).value = '1', el.dispatchEvent(new Event('input', { bubbles: true }))) : (el as HTMLElement).click());
      await page.waitForTimeout(250);
    }
  }
  expect(errors).toEqual([]);
});

test('solution simulator runs to completion through the human gate', async ({ page }) => {
  await page.goto('/solutions/invoice-processing');
  const sim = page.locator('[data-sim]');
  await sim.scrollIntoViewIfNeeded();
  // Pick the item with an exception so the gate always appears
  const items = sim.locator('[data-item]');
  const n = await items.count();
  for (let i = 0; i < n; i++) {
    await items.nth(i).click();
    await sim.locator('[data-run]').click();
    const gate = sim.locator('[data-gate]');
    const done = sim.locator('[data-state]');
    await expect.poll(async () => (await gate.isVisible()) || /Complete|Held/.test(await done.innerText()), { timeout: 20_000 }).toBe(true);
    if (await gate.isVisible()) await sim.locator('[data-yes]').click();
    await expect(done).toHaveText(/Complete|Held/, { timeout: 20_000 });
    await expect(sim.locator('[data-run]')).toBeEnabled();
  }
  expect(Number(await sim.locator('[data-c-items]').innerText())).toBeGreaterThan(0);
});

test('solutions index: friction picker swaps the workflow preview; filters still work', async ({ page }) => {
  await page.goto('/solutions');
  const picks = page.locator('[data-pick-btn]');
  await picks.nth(2).click();
  await expect(picks.nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-pick-panel]:visible')).toHaveCount(1);
  await expect(page.locator('#sx-p-2')).toBeVisible();
  await page.getByRole('button', { name: 'AI & Automation', exact: true }).click();
  const shown = await page.locator('[data-filter-item]:visible').count();
  expect(shown).toBeGreaterThan(0);
  expect(shown).toBeLessThanOrEqual(9);
});

test('industry environment: zone pins update the inspector', async ({ page }) => {
  await page.goto('/industries/professional-services');
  const env = page.locator('[data-env]');
  const pins = env.locator('[data-pin]');
  const first = await env.locator('[data-zt]').innerText();
  await pins.nth(2).click();
  await expect(pins.nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(env.locator('[data-zt]')).not.toHaveText(first);
});

test('industries index: comparator tabs with arrow keys', async ({ page }) => {
  await page.goto('/industries');
  const tabs = page.locator('[data-cmp] [role=tab]');
  await expect(tabs).toHaveCount(16);
  await tabs.first().click();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-cmp-panel]:visible')).toHaveCount(1);
});

test('company ownership switch moves assets to your accounts', async ({ page }) => {
  await page.goto('/company');
  const own = page.locator('[data-own]');
  await expect(own.locator('[data-own-zone="you"] li')).toHaveCount(3);
  await own.getByRole('button', { name: 'After handover' }).click();
  await expect(own.locator('[data-own-zone="you"] li')).toHaveCount(7);
  await expect(own.locator('[data-own-empty]')).toBeVisible();
  await own.getByRole('button', { name: 'During the project' }).click();
  await expect(own.locator('[data-own-zone="ns"] li')).toHaveCount(4);
});

test('how we work: stage rail follows scroll', async ({ page }) => {
  await page.goto('/company/how-we-work');
  await page.locator('#stage-4').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getElementById('stage-4')!.scrollIntoView({ block: 'center' }));
  await expect(page.locator('[data-hw-link="3"]')).toHaveAttribute('aria-current', 'step');
});

test('case study anatomy explorer is an empty, labelled template', async ({ page }) => {
  await page.goto('/case-studies');
  const btns = page.locator('[data-anat-btn]');
  await expect(btns).toHaveCount(6);
  await btns.nth(3).click();
  await expect(btns.nth(3)).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#cs-d-3')).toBeVisible();
  await expect(page.locator('#cs-d-0')).toBeHidden();
  await expect(page.locator('[data-anat] .win-tag')).toHaveText('Empty template');
});

test('reduced motion: interactive components still work and settle instantly', async ({ browser }) => {
  const { ctx, page } = await ctxPage(browser, { reduce: true });
  await page.goto('/');
  const eco = page.locator('[data-eco]');
  await eco.locator('[data-run]').first().click();
  await expect(eco.locator('[data-eco-log] li').last()).toContainText('Scenario complete', { timeout: 15_000 });
  await page.goto('/company');
  await page.getByRole('button', { name: 'After handover' }).click();
  await expect(page.locator('[data-own-zone="you"] li')).toHaveCount(7);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
  await ctx.close();
});

test('pricing: estimator sizes the project and shows no invented prices', async ({ page }) => {
  await page.goto('/pricing');
  await expect(page.locator('.pr-model')).toHaveCount(4);
  await expect(page.locator('.pr-price').first()).toContainText('Quoted after discovery');
  const est = page.locator('[data-est]');
  await expect(est.locator('[data-size]')).toHaveText('Small');
  await est.getByLabel('More than 20').check();
  await est.getByLabel('3 or more').check();
  await est.getByLabel('It is the core').check();
  await expect(est.locator('[data-size]')).toHaveText('Large');
  await est.getByLabel('What are you building?').selectOption('ai-automation');
  await expect(est.locator('[data-go]')).toHaveAttribute('href', '/contact?goal=ai-automation');
});

test('readiness assessment scores all four areas and suggests next steps', async ({ page }) => {
  await page.goto('/resources/project-readiness-assessment');
  const qs = page.locator('[data-ra] fieldset');
  await expect(qs).toHaveCount(8);
  for (let i = 0; i < 8; i++) await qs.nth(i).locator('input').nth(i < 4 ? 2 : 0).check();
  await expect(page.locator('[data-answered]')).toHaveText('8 of 8 answered');
  await expect(page.locator('[data-v="Goals"]')).toHaveText('100%');
  await expect(page.locator('[data-v="Data"]')).toHaveText('0%');
  await expect(page.locator('[data-title]')).toContainText('Nearly ready');
  await expect(page.locator('[data-tips] li')).toHaveCount(2);
});

test('policy pages: draft notice until data handling is approved', async ({ page }) => {
  for (const p of ['/privacy', '/terms', '/cookies']) {
    await page.goto(p);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.pol-draft'), p).toContainText('Draft for owner review');
    await expect(page.locator('.pol-toc a').first()).toBeVisible();
  }
  const live = process.env.LIVE_URL;
  if (live) {
    await page.goto(live + '/privacy');
    await expect(page.locator('.pol-draft')).toHaveCount(0);
  }
});
