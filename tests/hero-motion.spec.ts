import { test, expect, type Browser } from '@playwright/test';

const SHOTS = 'qa-screenshots/hero-motion';
const FINAL_TEXT = ['Enquiry received', 'Assigned to Web team · task created', 'New: Search → Qualified'];

async function open(browser: Browser, opts: { width: number; js?: boolean; reduce?: boolean }) {
  const ctx = await browser.newContext({ viewport: { width: opts.width, height: 900 }, javaScriptEnabled: opts.js ?? true, reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const lottieRequests: string[] = [];
  page.on('request', (r) => { if (r.url().includes('lottie')) lottieRequests.push(new URL(r.url()).pathname); });
  await page.goto('/');
  return { ctx, page, hm: page.locator('[data-hero-motion]'), lottieRequests };
}

async function expectFinalState(hm: import('@playwright/test').Locator) {
  for (const t of FINAL_TEXT) await expect(hm.getByText(t, { exact: true })).toBeVisible();
  await expect(hm.locator('.hm-kpis b .when-done').first()).toBeVisible();
  expect(await hm.locator('.hm-kpis b').first().innerText()).toBe('14');
  await expect(hm.locator('.when-pending:visible')).toHaveCount(0);
  await expect(hm.locator('[data-state]')).toHaveCount(0);
}

for (const width of [1440, 390]) {
  test(`motion sequence plays from local Lottie assets and settles @${width}`, async ({ browser }) => {
    const { ctx, page, hm, lottieRequests } = await open(browser, { width });
    await expect(hm).toHaveClass(/has-lottie/);
    if (width < 1024) {
      await expect(hm.locator('[data-state]')).toHaveCount(0); // below the fold: waits, showing the final state
      await hm.scrollIntoViewIfNeeded();
    }
    // Mid-sequence: CRM card is working, dashboard still pending
    await expect(hm.locator('.hm-crm')).toHaveAttribute('data-state', 'active', { timeout: 3000 });
    await expect(hm.locator('.hm-dash')).toHaveAttribute('data-state', 'pending');
    await page.waitForTimeout(350);
    await hm.screenshot({ path: `${SHOTS}/mid-${width}.png` });
    // Ends in a readable static state within ~4 s
    await page.waitForTimeout(2600);
    await expectFinalState(hm);
    await expect(hm.locator('[data-hm-replay]')).toBeVisible();
    expect(await hm.locator('.hm-lottie svg').count()).toBe(5); // 3 status badges + 2 connectors
    expect(lottieRequests.every((p) => p.startsWith('/lottie/') || p.startsWith('/_astro/'))).toBe(true);
    expect(lottieRequests).toEqual(expect.arrayContaining(['/lottie/status.json', width >= 520 ? '/lottie/connector-h.json' : '/lottie/connector-v.json']));
    await hm.screenshot({ path: `${SHOTS}/final-${width}.png` });
    await page.screenshot({ path: `${SHOTS}/hero-${width}.png` });
    // Replay runs again and settles again
    await hm.locator('[data-hm-replay]').click();
    await expect(hm.locator('.hm-dash')).toHaveAttribute('data-state', 'pending');
    await page.waitForTimeout(4200);
    await expectFinalState(hm);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await ctx.close();
  });

  test(`JavaScript disabled shows the complete workflow @${width}`, async ({ browser }) => {
    const { ctx, hm } = await open(browser, { width, js: false });
    await expectFinalState(hm);
    await expect(hm.locator('.hm-con-fallback').first()).toBeVisible();
    await expect(hm.locator('.hm-static').first()).toBeVisible();
    await expect(hm.locator('[data-hm-replay]')).toBeHidden();
    await hm.screenshot({ path: `${SHOTS}/nojs-${width}.png` });
    await ctx.close();
  });

  test(`reduced motion shows the final state immediately, no playback @${width}`, async ({ browser }) => {
    const { ctx, page, hm } = await open(browser, { width, reduce: true });
    await expect(hm).toHaveClass(/has-lottie/);
    await expectFinalState(hm);
    await page.waitForTimeout(1200);
    await expectFinalState(hm); // never entered pending
    await expect(hm.locator('[data-hm-replay]')).toBeHidden();
    await hm.screenshot({ path: `${SHOTS}/reduced-${width}.png` });
    await ctx.close();
  });
}
