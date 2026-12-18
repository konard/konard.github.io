// Run against npm start. BEFORE=1 captures the original biography for comparison.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chromium', args: ['--disable-dev-shm-usage'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(15000);
  for (const lang of ['en', 'ru']) {
    await page.goto(`${process.env.BASE_URL || 'http://localhost:3000'}/?lang=${lang}`, {
      waitUntil: 'domcontentloaded',
    });
    const expected = process.env.BEFORE
      ? lang === 'en'
        ? 'Founder of LinksPlatform'
        : 'Основатель LinksPlatform'
      : lang === 'en'
        ? 'Owner of LinksPlatform'
        : 'Владелец LinksPlatform';
    await page.getByText(expected, { exact: false }).waitFor();
    assert.match(await page.locator('body').innerText(), /Link\.Foundation.*Link\.Assistant/);
    await page.screenshot({
      animations: 'disabled',
      timeout: 15000,
      path: `docs/case-studies/issue-59/screenshots/${process.env.BEFORE ? 'before' : 'after'}-${lang}.png`,
    });
  }
} finally {
  await browser.close();
}
