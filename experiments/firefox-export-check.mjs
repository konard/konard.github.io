// Reproduce the Firefox export and resize sequence without building the site.
// Run with DEBUG=pw:api to see automatic file viewer navigations.
/* global document */
import { exportBrowser } from './network-export-support.mjs';
import assert from 'node:assert/strict';
const engine = 'firefox';
const session = await exportBrowser(engine);
try {
  const page = await session.browser.newPage();
  page.setDefaultTimeout(10000);
  const downloads = [];
  page.on('download', (file) => downloads.push(file.suggestedFilename()));
  await page.setContent('<button>PNG</button><button>WebP</button>');
  await page.evaluate(() => {
    for (const button of document.querySelectorAll('button')) {
      const ext = button.textContent.toLowerCase();
      button.onclick = () =>
        document.createElement('canvas').toBlob((blob) => {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'probe.' + ext;
          a.click();
        }, 'image/' + ext);
    }
  });
  for (const label of ['PNG', 'WebP']) {
    const bytes = await session.download(page, label, 'probe.' + label.toLowerCase());
    if (label === 'WebP') assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
    console.log(engine, label, 'bytes verified', bytes.length);
  }
  assert.deepEqual(downloads, ['probe.png', 'probe.webp']);
  for (const width of [360, 390, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ['en', 'ru']) await page.goto('data:text/html,' + lang);
  }
  assert.equal(page.context().pages().length, 1);
  console.log(engine, 'two download events, ten navigations, no extra viewer');
} finally {
  await session.close();
}
