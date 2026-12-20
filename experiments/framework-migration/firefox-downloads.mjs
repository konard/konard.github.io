// Reproduce the Firefox 162 WebP download event difference without the site.
/* global document */
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { firefox } from 'playwright';
const dir = await mkdtemp(join(tmpdir(), 'download-check-'));
const browser = await firefox.launch({ downloadsPath: dir });
try {
  for (const ext of ['png', 'webp']) {
    const page = await browser.newPage();
    const events = [];
    page.on('download', (file) => events.push(file.suggestedFilename()));
    await page.setContent('<button>Save</button>');
    await page.evaluate((ext) => {
      document.querySelector('button').onclick = () => {
        document.createElement('canvas').toBlob((blob) => {
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = 'probe.' + ext;
          link.click();
        }, 'image/' + ext);
      };
    }, ext);
    await page.locator('button').click();
    await page.waitForTimeout(1000);
    for (const file of await readdir(dir))
      console.log({ ext, events, file, header: (await readFile(join(dir, file))).subarray(0, 12) });
    await page.close();
  }
} finally {
  await browser.close();
  await rm(dir, { recursive: true });
}
