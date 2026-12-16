/* global document, requestAnimationFrame */
import assert from 'node:assert/strict';

// Hold back fonts until the current link has been centered with fallback
// metrics. A second layout pass must account for the final label widths.
export async function checkNavigation(browser, base, directory) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
    colorScheme: 'dark',
  });
  const fonts = Promise.withResolvers();
  try {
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
      if (directory) await page.locator('.topbar').screenshot({ path: `${directory}/navigation-${lang}.png` });
    }

    assert.ok(
      offsets.every((offset) => Math.abs(offset) <= 1),
      `Center current page after fonts and language changes (offsets: ${offsets})`,
    );
  } finally {
    fonts.resolve();
    await page.close();
  }
}
