/* global document, requestAnimationFrame */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.BASE || 'http://127.0.0.1:4173';
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
    colorScheme: 'dark',
  });
  const fonts = Promise.withResolvers();
  await page.route('**/*', async (route) => {
    if (new URL(route.request().url()).origin !== base) return route.abort();
    if (route.request().resourceType() === 'font') await fonts.promise;
    return route.continue();
  });
  await page.goto(base + '/research/?lang=en', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('.pages ul')?.scrollLeft > 0);
  fonts.resolve();
  await page.evaluate(() => document.fonts.ready);
  const offsets = [];
  for (const lang of ['en', 'ru']) {
    if (lang === 'ru') await page.locator('.prefs [lang=ru]').click();
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const list = page.locator('.pages ul');
    offsets.push(
      await list.evaluate((node) => {
        const current = node.querySelector('[aria-current]').getBoundingClientRect();
        const bounds = node.getBoundingClientRect();
        return current.left + current.width / 2 - bounds.left - bounds.width / 2;
      }),
    );
    if (process.env.CAPTURE_DIR)
      await page.locator('.topbar').screenshot({ path: `${process.env.CAPTURE_DIR}/navigation-${lang}.png` });
  }
  console.log({ offsets });
  assert.ok(
    offsets.every((offset) => Math.abs(offset) <= 1),
    'Center current page after fonts and language changes',
  );
} finally {
  await browser.close();
}
