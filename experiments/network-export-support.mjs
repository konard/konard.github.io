import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
// Safari can decode WebP without a canvas WebP encoder. Verify the application's
// existing explicit PNG alternative instead of expecting an impossible download.
/* global document */
export async function verifyWebpFallback(page) {
  const supported = await page.evaluate(
    () =>
      new Promise((resolve) =>
        document.createElement('canvas').toBlob((blob) => resolve(blob?.type === 'image/webp'), 'image/webp'),
      ),
  );
  if (supported) return false;
  await page.getByRole('button', { name: 'WebP', exact: true }).click();
  await page.waitForFunction(() =>
    document
      .querySelector('.network-share__status')
      ?.textContent.includes('image/webp is not supported; use PNG instead'),
  );
  return true;
}

export async function exportBrowser(engine) {
  const dir = await mkdtemp(join(tmpdir(), 'network-exports-'));
  const browser = await { chromium, firefox, webkit }[engine].launch({
    executablePath: process.env.BROWSER_PATH,
    downloadsPath: dir,
    // Firefox 162 opens the downloaded WebP in a viewer, bypassing the
    // download event and racing the next resize (microsoft/playwright#44917).
    // Leave the other default internal viewers enabled.
    firefoxUserPrefs:
      engine === 'firefox' ? { 'browser.download.viewableInternally.enabledTypes': 'xml,svg,avif,jxl' } : undefined,
  });
  const download = async (page, label, name) => {
    const button = page.getByRole('button', { name: label, exact: true });
    const [file] = await Promise.all([page.waitForEvent('download'), button.click()]);
    assert.equal(await file.failure(), null);
    assert.equal(file.suggestedFilename(), name);
    const bytes = await readFile(await file.path());
    if (label === 'WebP') assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, 'complete RIFF file');
    return bytes;
  };
  return {
    browser,
    download,
    async close() {
      await browser.close();
      await rm(dir, { recursive: true, force: true });
    },
  };
}
