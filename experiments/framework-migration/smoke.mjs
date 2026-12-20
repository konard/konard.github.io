/* global document, window, innerWidth, innerHeight, matchMedia, getComputedStyle */
// Production integration checks, one browser at a time. BASE reuses a running
// static server; CI starts preview over the already-built application.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';
import { preview } from 'vite';
import { checkNavigation } from './navigation-fonts.mjs';

const engine = process.env.ENGINE || 'chromium';
const directory = process.env.CAPTURE_DIR || 'browser-results/screenshots/migration';
const server = process.env.BASE ? null : await preview({ preview: { port: 4254, strictPort: true } });
const base = process.env.BASE || 'http://localhost:4254';
const results = [];
const errors = [];
await mkdir(directory, { recursive: true });
let browser;
try {
  browser = await { chromium, firefox, webkit }[engine].launch({ executablePath: process.env.BROWSER_PATH });
  if (engine === 'chromium') {
    await checkNavigation(browser, base, directory);
    results.push('Mobile navigation centers the current link after font loading and language changes');
  }
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
    hasTouch: true,
  });
  await context.route('**/*', (route) =>
    new URL(route.request().url()).origin === base ? route.continue() : route.abort(),
  );
  await context.addInitScript(() => {
    if (localStorage.getItem('migration-seeded')) return;
    localStorage.setItem('migration-seeded', '1');
    localStorage.setItem('lang', 'en');
    localStorage.setItem('theme', 'dark');
    // A real pre-migration saved JSON value, including menu customizations.
    localStorage.setItem(
      'settings',
      JSON.stringify({ 'motion.mode': 'off', 'sound.on': false, 'ui.menuHeight': 120, 'ui.menuWidth': 240 }),
    );
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(base + '/settings/');
  const select = page.locator('#setting-motion-mode');
  // The HTML load can finish before React mounts the framework controls.
  await select.and(page.getByRole('combobox', { name: 'Motion', exact: true })).waitFor();
  if (engine === 'chromium') {
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ forcedColors: 'active', colorScheme });
      const indicator = await select.locator('[data-part="indicator"]').evaluate((node) => ({
        color: getComputedStyle(node.closest('button')).color,
        background: getComputedStyle(node, '::after').backgroundColor,
      }));
      assert.equal(indicator.background, indicator.color, 'The SVG mask retains the forced-color button text');
    }
    await page.emulateMedia({ forcedColors: 'none', colorScheme: 'no-preference' });
    results.push('SVG select indicator retains text contrast in light/dark Windows forced colors');
  }
  assert.equal(await select.getAttribute('data-value'), 'off');
  await select.click({ force: true });
  const box = await page.getByRole('listbox').boundingBox();
  assert.ok(box && box.height <= 121 && box.x >= 0 && box.x + box.width <= 1281);
  if (await page.evaluate(() => matchMedia('(pointer: coarse)').matches)) {
    const option = await page.getByRole('option').first().boundingBox();
    assert.ok(option.height >= 44, 'Framework options preserve the existing 44px touch targets');
  }
  await select.press('Home');
  await select.press('Tab');
  assert.equal(await select.getAttribute('data-value'), 'auto');
  assert.equal(await select.getAttribute('aria-expanded'), 'false');
  assert.ok(await page.evaluate(() => localStorage.getItem('settings').startsWith('settings:')));
  await page.reload();
  assert.equal(await select.getAttribute('data-value'), 'auto');
  results.push(
    'Legacy JSON loads; framework select commits with Tab, respects menu bounds and persists as historical LiNo',
  );

  await page.locator('#setting-ui-menuHeight').fill('320');
  await page.setViewportSize({ width: 390, height: 320 });
  const palette = page.locator('#setting-future-palette');
  await palette.scrollIntoViewIfNeeded();
  await palette.click({ force: true });
  const landscapeMenu = await page.getByRole('listbox').boundingBox();
  await page.screenshot({ path: `${directory}/${engine}-landscape-menu.png` });
  assert.ok(landscapeMenu.y >= 0 && landscapeMenu.y + landscapeMenu.height <= 320);
  await page.evaluate(() => window.scrollBy(0, 600));
  await page.waitForFunction(() => {
    const menu = [...document.querySelectorAll('[role="listbox"]')].find((node) => node.getClientRects().length);
    const bounds = menu?.getBoundingClientRect();
    return bounds && bounds.top >= 0 && bounds.bottom <= innerHeight;
  });
  await page.screenshot({ path: `${directory}/${engine}-scrolled-menu.png` });
  results.push('Open select menus remain inside the viewport when scrolling hides the anchor');
  await palette.scrollIntoViewIfNeeded();
  await page.setViewportSize({ width: 390, height: 600 });
  await page.waitForFunction(() => {
    const menu = [...document.querySelectorAll('[role="listbox"]')].find((node) => node.getClientRects().length);
    const bounds = menu?.getBoundingClientRect();
    return bounds && bounds.top >= 0 && bounds.bottom <= 600 && bounds.height > 200;
  });
  await palette.press('Escape');
  await page.setViewportSize({ width: 1280, height: 800 });
  results.push('Long select menus fit a short landscape viewport and resize while open');

  await page.getByRole('button', { name: 'RU', exact: true }).click({ force: true });
  assert.equal(await page.locator('html').getAttribute('lang'), 'ru');
  assert.equal(await page.locator('h1').textContent(), 'Фон, оформление, звук и нотация');
  await select.and(page.getByRole('combobox', { name: 'Движение', exact: true })).waitFor();
  const find = page.locator('.editor-find input');
  async function checkEditorTargets(toggle, menu) {
    const checkbox = await page.locator(toggle).boundingBox();
    assert.ok(checkbox.width >= 24 && checkbox.height >= 24, toggle + ' touch area');
    for (const locator of [find, page.locator('.editor-find button').first(), page.locator(menu)]) {
      assert.ok((await locator.boundingBox()).height >= 44, locator + ' target height');
    }
    // Enter accepts an IME candidate before it can activate a search result.
    const accepted = await find.evaluate((input) =>
      input.dispatchEvent(
        new window.KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }),
      ),
    );
    assert.ok(accepted, 'Search consumed the composition key');
  }
  const fits = async () =>
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), page.url());
  await page.setViewportSize({ width: 320, height: 640 });
  await fits();
  await find.fill('motion.mode');
  await find.press('Enter');
  await page.locator('#setting-motion-mode:focus').waitFor();
  await page.getByRole('button', { name: 'EN', exact: true }).click({ force: true });
  assert.equal(await page.locator('h1').textContent(), 'Background, skin, sound and notation');
  results.push('Framework catalogs resolve English and Russian through the existing language switch');

  await fits();
  // Check the actual search landing position before Playwright scrolls a
  // control on our behalf. A sticky preview can hide just the row label.
  async function checkLandscape(term, selector, preview) {
    await page.setViewportSize({ width: 640, height: 320 });
    await find.fill(term);
    await find.press('Enter');
    const control = page.locator(selector + ':focus');
    await control.waitFor();
    await page.locator(preview).waitFor();
    await page.evaluate(() => document.fonts.ready);
    const label = await control.evaluate((node) => node.labels[0].getBoundingClientRect().top);
    const box = await control.boundingBox();
    const dock = await page.locator(preview).boundingBox();
    assert.ok(label >= dock.y + dock.height, term + ' label under preview: ' + label + ' < ' + (dock.y + dock.height));
    assert.ok(box.y + box.height <= 320, term + ' control below viewport');
  }
  await checkLandscape('corner.buttonTlSize', '#setting-corner-buttonTlSize', '.level-preview');
  await page.setViewportSize({ width: 320, height: 640 });
  await find.fill('stars3.count');
  assert.ok((await page.locator('#tab-stars1').boundingBox()).height >= 44);
  await checkEditorTargets('#setting-rain-real', '#setting-motion-mode');
  await find.press('Enter');
  await page.locator('#setting-stars3-count:focus').waitFor();
  assert.equal(await page.locator('#tab-stars3').getAttribute('aria-selected'), 'true');
  await page.locator('#tab-stars3').press('End');
  for (const [key, index] of [
    ['ArrowRight', 1],
    ['ArrowLeft', 4],
    ['Home', 1],
  ]) {
    await page.keyboard.press(key);
    await page.locator('#tab-stars' + index + ':focus[aria-selected="true"]').waitFor();
  }
  await fits();
  await page.locator('.settings .page-hero [aria-pressed]').press('Enter');
  await page.locator('.settings[inert]').waitFor({ state: 'attached' });
  await page.locator('.settings__back:focus').press('Escape');
  await page.locator('.settings .page-hero [aria-pressed]:focus').waitFor();
  results.push('Settings search reveals hidden tabs, arrow keys wrap and Escape restores preview focus at 320px');

  async function orderedPreview(order) {
    await page.goto(base + '/network/?code=1100&order=' + order);
    const preview = page.locator('.network__preview svg');
    await preview.waitFor();
    return preview.innerHTML();
  }
  const reversed = await orderedPreview('2+1');
  assert.equal(await orderedPreview('+2++1+'), reversed);
  assert.notEqual(await orderedPreview('1+2'), reversed);
  results.push('Saved circular order accepts repeated whitespace and changes the rendered positions');

  await page.goto(base + '/network/?code=112212');
  const notation = page.getByLabel('Links notation', { exact: true });
  await notation.fill('1: 0 1\n2: 2 0');
  await page.waitForURL((url) => url.searchParams.get('code') === '0120');
  await notation.fill('((1: 0 1))');
  assert.equal(await notation.getAttribute('aria-invalid'), 'true');
  await notation.fill('(1: 1 1) (2: 2 2) (3: 1 2)');
  await page.waitForURL((url) => url.searchParams.get('code') === '112212');
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  const panelOffset = await page
    .locator('.network__panels')
    .evaluate(
      (panels) => panels.querySelector('#notations').getBoundingClientRect().top - panels.getBoundingClientRect().top,
    );
  assert.ok(Math.abs(panelOffset) < 1, 'Hidden preview leaves no gap above notations: ' + panelOffset);
  await page.screenshot({ path: `${directory}/${engine}-mobile-network.png` });
  results.push(
    'Official parser accepts indented and historical notation, rejects malformed nested records; mobile layout fits',
  );

  await checkLandscape('Line width', '#style-strokeWidth', '.network-compact-preview > div');
  await page.setViewportSize({ width: 390, height: 844 });
  await find.fill('Line width');
  await checkEditorTargets('#style-balanceArrows', '#style-linecap');
  results.push('Both editors preserve mobile target sizes and leave Enter available during text composition');
  await find.press('Enter');
  const width = page.locator('#style-strokeWidth:focus');
  await width.waitFor();
  const live = page.locator('.network-compact-preview > div img');
  await live.waitFor();
  const original = await live.getAttribute('src');
  await width.press('ArrowRight');
  await page.waitForFunction((previous) => {
    const image = document.querySelector('.network-compact-preview > div img');
    return image?.naturalWidth && image.getAttribute('src') !== previous;
  }, original);
  for (const [w, h] of [
    [320, 640],
    [640, 320],
    [768, 1024],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await width.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await fits();
    const box = await width.boundingBox();
    const preview = await live.boundingBox();
    assert.ok(
      box.y + box.height > preview.y + preview.height && box.y < h,
      'Control is visible below the preview at ' + w,
    );
  }
  const toggle = page.locator('.network-compact-preview > div button');
  await toggle.click();
  await live.waitFor({ state: 'detached' });
  await toggle.click();
  await live.waitFor();
  await toggle.focus();
  await page.setViewportSize({ width: 1280, height: 800 });
  await live.waitFor({ state: 'detached' });
  await page.locator('.network__view:focus').waitFor();
  results.push(
    'Network search, live slider edits, collapsible preview and desktop handoff at phone, landscape and tablet sizes',
  );

  await page.goto(base + '/?ui-dev');
  await page.getByRole('button', { name: 'Pick element', exact: true }).waitFor();
  assert.ok(await page.locator('ui-foreign-devmode').count());
  await page.screenshot({ path: `${directory}/${engine}-inspector.png` });
  await page.getByRole('button', { name: 'Close', exact: true }).click({ force: true });
  assert.equal(await page.locator('ui-foreign-devmode').count(), 0);
  await page.keyboard.press('Alt+Shift+KeyD');
  await page.getByRole('button', { name: 'Pick element', exact: true }).waitFor();
  results.push('Lazy framework inspector loads production assets, closes and reopens with Alt+Shift+D');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ engine, results, errors }, null, 2));
  await writeFile(`${directory}/${engine}.json`, JSON.stringify({ engine, results, errors }, null, 2) + '\n');
} finally {
  await browser?.close();
  await server?.close();
}
