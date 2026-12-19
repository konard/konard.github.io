import { JSDOM } from 'jsdom';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { SETTINGS_SCHEMA, SECTIONS, DEFAULTS } from '../../src/settings/schema.js';
import { localized, catalogs } from '../../src/i18n/localizer.js';
// Point UI_PACKAGES at the packages directory of the proposed upstream revisions.
// Keep the installed site's lockfile untouched while comparing with its catalogs.
const root = process.env.UI_PACKAGES;
if (!root) throw new Error('Set UI_PACKAGES to the absolute path of the upstream packages directory');
const { findPanelTargets, nextTabIndex } = await import(root + '/ui-components/src/settings/index.js');
const { mountCompactPreview } = await import(root + '/ui-components/src/links-view/index.js');
const { mountGroup } = await import(root + '/ui-animation/src/backgrounds/starfield.js');
const { createLocalizer, message, readCatalogs } = await import(root + '/ui-i18n/src/browser.js');
for (const locale of ['en', 'ru']) {
  const parsed = readCatalogs(await readFile('src/i18n/catalogs/' + locale + '.lino', 'utf-8'));
  assert.deepEqual(parsed[locale], catalogs[locale]);
  const loc = createLocalizer({ catalogs, locale });
  for (const key of Object.keys(catalogs[locale])) assert.equal(loc.text(message(key)), localized(key)[locale]);
  console.log(locale, Object.keys(catalogs[locale]).length);
}
const draw = [];
const noop = () => {};
const ctx = {
  setTransform: noop,
  translate: noop,
  rotate: noop,
  clearRect: noop,
  save: noop,
  restore: noop,
  drawImage: (_, x, y, w, h) => draw.push([x, y, w, h]),
};
const canvas = {
  getContext: () => ctx,
  style: {},
  setAttribute: noop,
  getBoundingClientRect: () => ({ width: 200, height: 100 }),
};
const group = mountGroup(
  canvas,
  [
    {
      layout: () => [
        { x: 0.2, y: 0.5 },
        { x: 0.7, y: 0.5 },
      ],
      createSprites: () => [{ image: 'star', size: 10 }],
      transform: (p) => ({ scale: 1, stretch: 1 + (p.x === 0.2 ? 0 : 1.5), centerStretch: true }),
    },
  ],
  { animate: false },
);
group.dispose();
assert.deepEqual(draw, [
  [-5, -5, 10, 10],
  [-12.5, -5, 25, 10],
]);
console.log('star sprites', draw);
const { window } = new JSDOM('<div tabindex="-1" id="original"></div><div id="controls"></div>');
const media = new window.EventTarget();
media.matches = true;
window.matchMedia = () => media;
const { original, controls } = window;
original.getBoundingClientRect = () => ({ bottom: 110 });
const handle = mountCompactPreview(controls, { original, svg: '<svg/>', label: 'Preview', offset: 124 });
const dock = controls.previousSibling;
assert.equal(dock.className, 'network-compact-preview');
assert.equal(dock.style.top, '124px');
const button = dock.querySelector('button');
button.click();
assert(!dock.querySelector('img'));
handle.update('<svg><path/></svg>');
button.click();
assert.equal(decodeURIComponent(dock.querySelector('img').src.split(',')[1]), '<svg><path/></svg>');
button.focus();
media.matches = false;
media.dispatchEvent(new window.Event('change'));
assert(!dock.isConnected);
assert.equal(window.document.activeElement, original);
handle.dispose();
window.close();
console.log('preview OK');
assert.deepEqual(
  ['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Tab'].map((key) => nextTabIndex(key, 0, 4)),
  [3, 1, 0, 3, undefined],
);
const meta = new Map(SECTIONS.flatMap((section) => section.fields.map((field) => [field.key, { section, field }])));
const schema = {
  ...SETTINGS_SCHEMA,
  sections: SECTIONS.map((s) => ({
    id: s.id,
    label: s.title.en,
    tabs: s.tabs?.map((t) => t.id),
    levels: s.levels?.map((t) => t.id),
  })),
  fields: new Map(
    [...SETTINGS_SCHEMA.fields].map(([key, f]) => {
      const { field, section } = meta.get(key);
      return [
        key,
        {
          ...f,
          label: field.label.en,
          props: { ...f.props, tab: field.tab, level: field.level ?? section.levels?.[0].id },
        },
      ];
    }),
  ),
};
for (const locale of ['en', 'ru']) {
  const translate = (text, kind, { key }) => {
    const { section, field } = meta.get(key);
    return (
      kind === 'section'
        ? section.title
        : kind === 'field'
          ? field.label
          : section[kind + 's'].find((t) => t.id === text).label
    )[locale];
  };
  const available = ({ key, level, values }) => {
    const { section, field } = meta.get(key);
    return (!section.when || section.when(values)) && (!field.when || field.when(values, level));
  };
  for (const key of ['stars3.count', 'corner.buttonTlSize']) {
    const results = findPanelTargets(schema, DEFAULTS, { query: key, translate, available });
    assert.equal(results[0].key, key);
    assert(
      findPanelTargets(schema, DEFAULTS, { query: meta.get(key).field.label[locale], translate, available }).some(
        (r) => r.key === key,
      ),
    );
    console.log(locale, results[0].label);
  }
}
