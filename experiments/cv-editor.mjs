// Run against the built site (npm run preview) so PDF.js and the ontology
// WASM must actually load from their shipped URLs.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { countPages, hasTextLayer } from '../scripts/build-cv-pdf.mjs';
import { chromium } from 'playwright';
import { zipSync, strToU8 } from 'fflate';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const out = 'experiments/out/cv-editor';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 920 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (req) => {
    if (req.url().startsWith('http') && !req.url().startsWith(base)) errors.push(req.url());
  });
  const text = 'Rust Engineer\nRust, TradingView, Postgres\nand COBOL';
  await page.setContent('<pre></pre>');
  await page.locator('pre').evaluate((node, value) => {
    node.textContent = value;
  }, text);
  const pdf = await page.pdf();
  const docx = Buffer.from(
    zipSync({
      'word/document.xml': strToU8(
        '<w:document xmlns:w="urn:test"><w:p><w:r><w:t>' + text + '</w:t></w:r></w:p></w:document>',
      ),
    }),
  );
  for (const lang of ['en', 'ru']) {
    await page.goto(base + '/cv/?lang=' + lang);
    await page.getByRole('tree').waitFor();
    assert.equal(await page.locator('select,datalist,input[type=color]').count(), 0);
    if (lang === 'en') {
      const nav = page.locator('.pages');
      assert.equal(await nav.getByText('Overview').getAttribute('href'), '/');
      assert.equal(await nav.getByText('CV', { exact: true }).getAttribute('href'), '/cv/');
      await page.getByRole('button', { name: 'Standard CV', exact: true }).click();
      await page.locator('.cv-paper').waitFor();
      assert.equal(new URL(page.url()).searchParams.get('standard'), '1');
      await page.reload();
      await page.getByRole('button', { name: 'Back to editor' }).click();
      await page.getByRole('tree').waitFor();
      assert.equal(new URL(page.url()).searchParams.has('standard'), false);
      console.log('Standard preview reload and return passed');
    }
    for (const market of ['ru', 'usResume']) {
      await page.getByRole('combobox', { name: /Market preset|Формат резюме/ }).click();
      await page.locator(`[role=option][data-value="${market}"]:visible`).click();
      const sheet = page.locator(`.studio-paper[data-market="${market}"]`);
      await sheet.waitFor();
      assert.equal(await sheet.locator('.sheet-job').count(), 12);
      if (market === 'ru') await sheet.locator('.sheet-portrait').evaluate((image) => image.decode());
      const name = market + '-' + lang;
      const printed = await page.pdf({
        preferCSSPageSize: true,
        printBackground: true,
        path: out + '/' + name + '.pdf',
      });
      console.log(name, countPages(printed), 'pages');
      assert.equal(countPages(printed), market === 'ru' ? 8 : 2, name);
      assert.ok(hasTextLayer(printed), name);
      if (market === 'ru' && lang === 'en') {
        const portrait = sheet.locator('.sheet-portrait');
        await portrait.click();
        await page.getByLabel('Change photo').setInputFiles('src/cv/portrait.jpg');
        await page.locator('.sheet-portrait[src^="blob:"]').waitFor();
        await page.reload();
        await page.locator('.sheet-portrait[src^="blob:"]').evaluate((image) => image.decode());
      }
    }
    await page.evaluate(() => localStorage.clear());
  }
  await page.goto(base + '/cv/?role=backend&lang=en');
  const click = (name) => page.getByText(name, { exact: true }).click();
  await page.getByRole('combobox', { name: 'Market preset' }).click();
  await page.locator('[role=option][data-value=us]').click();
  await click('Vacancy');
  await page.getByLabel('Hiring company').fill('Example Markets');
  await page.getByLabel('Desired title').fill('Rust Engineer');
  for (const [suffix, buffer] of [
    ['txt', Buffer.from(text)],
    ['md', Buffer.from('# ' + text)],
    ['html', Buffer.from('<img src="https://invalid.invalid/never"><p>' + text + '</p>')],
    ['docx', docx],
    ['pdf', pdf],
  ]) {
    const file = page.locator('.studio-upload input');
    await file.setInputFiles({ name: 'Position.' + suffix, mimeType: 'application/octet-stream', buffer });
    await page
      .locator('.studio-upload')
      .filter({ hasText: 'Position.' + suffix })
      .waitFor();
    const extracted = await page.getByPlaceholder('Paste requirements here').inputValue();
    assert.equal(extracted.replace(/^# /, '').replaceAll(/\s+/g, ' '), text.replaceAll('\n', ' '));
    console.log(suffix, 'read');
  }
  await click('Tailor CV');
  await page.getByText(/Found in sources/).waitFor();
  await page.getByLabel('Only jobs with matches or pinned facts').check();
  const paper = page.locator('.studio-paper');
  assert.equal(await paper.locator('.sheet-company').first().textContent(), 'Capico LLC');
  assert.doesNotMatch(await paper.innerText(), /cobol/i);
  assert.match(await paper.innerText(), /PostgreSQL/);
  const title = paper.locator('.sheet-name');
  await title.fill('Example Name');
  await title.blur();
  await page.reload();
  await title.waitFor();
  assert.equal(await title.textContent(), 'Example Name');
  assert.equal(await paper.locator('.sheet-company').first().textContent(), 'Capico LLC');
  assert.ok(!(await page.evaluate(() => localStorage.getItem('cv.targets.v1.backend.classic.en'))).includes('COBOL'));
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.studio-panel').isVisible(), false);
  await page.pdf({ preferCSSPageSize: true, path: out + '/custom.pdf' });
  await page.emulateMedia({ media: 'screen' });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const lang of ['en', 'ru']) {
    if (lang === 'ru') {
      await page.goto(base + '/cv/?lang=ru');
    }
    await paper.waitFor();
    for (const selector of ['.studio-panel', '.studio-paper', '.cv-targets']) {
      const dimensions = await page.locator(selector).evaluate((el) => [el.clientWidth, el.scrollWidth]);
      assert.ok(dimensions[1] <= dimensions[0] + 1, lang + ' ' + selector + ' ' + dimensions);
    }
    console.log(lang, 'mobile widths fit');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
