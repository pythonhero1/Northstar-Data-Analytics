import { test, expect } from '@playwright/test';

const PAGES = ['/', '/services', '/services/data-analytics', '/services/web-ecommerce/wix-to-wordpress-migration', '/solutions', '/solutions/invoice-processing', '/industries', '/industries/professional-services', '/resources', '/resources/planning-a-business-dashboard', '/company', '/company/how-we-work', '/case-studies', '/contact', '/nope'];

test('every template: scrolling reveals all content, no script errors, no overflow', async ({ browser }) => {
  test.setTimeout(300_000);
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    for (const url of PAGES) {
      await page.goto(url);
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y <= h; y += 500) { await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(90); }
      await expect(page.locator('[data-rv]'), `${url} @${width}`).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), url).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
    await page.close();
  }
});

test('reduced motion: nothing hidden, no running animations, no pause control', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  for (const url of ['/', '/solutions/invoice-processing', '/company']) {
    await page.goto(url);
    await page.waitForTimeout(600);
    await expect(page.locator('[data-rv]')).toHaveCount(0);
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length), url).toBe(0);
    await expect(page.locator('[data-motion-toggle]')).toBeHidden();
  }
  await ctx.close();
});

test('no JavaScript: all content shown, no dead controls', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('.sx-panel:visible')).toHaveCount(5);
  await expect(page.locator('[data-sx-list]')).toBeHidden();
  await expect(page.locator('.float-ctl:visible')).toHaveCount(0);
  await expect(page.locator('[data-eco-run]')).toBeHidden();
  await expect(page.locator('[data-track-vp] .st-card')).toHaveCount(9);
  await ctx.close();
});

test('pause control stops motion, reveals content and is remembered', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-motion-toggle]').click();
  await expect(page.locator('[data-motion-label]')).toHaveText('Play animations');
  await expect(page.locator('[data-rv]')).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
  await page.goto('/services');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await page.locator('[data-motion-toggle]').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'off');
});

test('service explorer: click and arrow keys', async ({ page }) => {
  await page.goto('/');
  const x = page.locator('[data-explorer]');
  await x.getByRole('tab', { name: 'Data' }).click();
  await expect(x.locator('.sx-panel:visible')).toHaveCount(1);
  await expect(x.locator('#sx-p-data-analytics')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(x.getByRole('tab', { name: 'Cloud' })).toBeFocused();
  await expect(x.locator('#sx-p-cloud-support')).toBeVisible();
});

test('service search, filter chips and solution track', async ({ page }) => {
  await page.goto('/services');
  await page.fill('#s-search', 'invoice');
  expect(await page.locator('[data-filter-item]:visible').count()).toBeGreaterThan(0);
  expect(await page.locator('[data-filter-group]:visible').count()).toBeLessThan(5);
  await page.fill('#s-search', 'zzzz');
  await page.locator('[data-filter-empty] [data-filter-reset]').click();
  await page.getByRole('button', { name: 'Cloud & Support', exact: true }).last().click();
  await expect(page.locator('[data-filter-group]:visible')).toHaveCount(1);

  await page.goto('/solutions');
  await page.getByRole('button', { name: 'Cloud & Support', exact: true }).last().click();
  await expect(page.locator('.fchip[aria-pressed="true"]')).toHaveCount(1);

  await page.goto('/');
  const t = page.locator('[data-track]');
  await t.scrollIntoViewIfNeeded();
  await t.locator('[data-track-next]').click();
  await expect(t.locator('[data-track-n]')).not.toHaveText('01');
});

test('article contents highlight the current section', async ({ page }) => {
  await page.goto('/resources/planning-a-business-dashboard');
  const links = page.locator('[data-toc] a');
  expect(await links.count()).toBeGreaterThan(2);
  await links.nth(2).click();
  await expect(links.nth(2)).toHaveAttribute('aria-current', 'true', { timeout: 4000 });
});
