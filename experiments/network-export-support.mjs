import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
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

// Firefox 162 on Linux can save WebP directly, bypassing Playwright's
// download event. Give each run an empty native directory and verify the
// actual file in either path, including the complete RIFF length.
export async function exportBrowser(engine) {
  const dir = await mkdtemp(join(tmpdir(), 'network-exports-'));
  const browser = await { chromium, firefox, webkit }[engine].launch({
    executablePath: process.env.BROWSER_PATH,
    downloadsPath: dir,
  });
  const download = async (page, label, name) => {
    const button = page.getByRole('button', { name: label, exact: true });
    let event;
    const capture = (file) => {
      event = file;
    };
    page.on('download', capture);
    try {
      await button.click();
      for (let attempt = 0; attempt < 100; attempt++) {
        if (event) {
          assert.equal(await event.failure(), null);
          assert.equal(event.suggestedFilename(), name);
          return await readFile(await event.path());
        }
        if (engine === 'firefox' && label === 'WebP') {
          const bytes = await readFile(join(dir, name)).catch((error) => {
            if (error.code !== 'ENOENT') throw error;
          });
          if (bytes?.length >= 12 && bytes.readUInt32LE(4) + 8 === bytes.length) return bytes;
        }
        await delay(100);
      }
      throw new Error(`Missing download ${name} (native files: ${await readdir(dir)})`);
    } finally {
      page.off('download', capture);
    }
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
