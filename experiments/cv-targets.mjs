import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 980, height: 940 } });
  page.on('pageerror', (error) => console.error(error));
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === 'localhost' ? route.continue() : route.abort(),
  );
  for (const [lang, title, label] of [
    ['en', 'DevOps Engineer', 'Also known as'],
    ['ru', 'DevOps-инженер', 'Также известна как'],
  ]) {
    await page.goto('http://localhost:3000/cv/?role=devops&lang=' + lang);
    await page.locator('.cv-hero').screenshot({ path: '/tmp/default-' + lang + '.png' });
    await page.locator('.cv-targets [role=combobox]').click();
    await page.locator('[role=option][data-value="' + title + '"]').click();
    const row = page.locator('.cv-alias').filter({ hasText: 'SRE' });
    for (const input of await row.locator('input').all()) await input.check();
    await page.reload();
    await page.locator('.cv-alias').first().waitFor();
    await page.locator('.cv-targets').screenshot({ path: '/tmp/cv-' + lang + '.png' });
    await page.emulateMedia({ media: 'print' });
    assert.equal(await page.locator('.cv-targets').isVisible(), false);
    assert.ok((await page.locator('[data-piece="profile"]').innerText()).includes(label + ': SRE'));
    assert.ok((await page.locator('[data-piece="strengths"]').innerText()).includes('SRE'));
    await page.pdf({ path: '/tmp/cv-' + lang + '.pdf', preferCSSPageSize: true });
    await page.emulateMedia({ media: 'screen' });
  }
} finally {
  await browser.close();
}
