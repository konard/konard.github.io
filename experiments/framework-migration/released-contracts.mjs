// Print small public-API reproductions against the packages in package-lock.json.
import {
  createDoubletProvider,
  createNetworkEditorProvider,
  networkShareTargets,
  readDoubletOptions,
} from '@link-foundation/ui-components/links-view';
import { parseLinks, parseNumber, parseTheory } from '@link-foundation/ui-components/links-view/configurations';
import { telegramProvider } from '@link-foundation/ui-components/embed/providers/telegram';
import brands from '@link-foundation/ui-components/dist/icons/brand.js';
import { JSDOM } from 'jsdom';
import { readSchema } from '@link-foundation/ui-settings';
import { planSectionColumns, estimateSection } from '@link-foundation/ui-components/settings';

const { schema, diagnostics } = readSchema(`
(settings-schema: schema (version 1))
(a: section (label A) (extra-height 60))
(b: section (label B))
(c: section (label C))
(a1: (type toggle) (default true) (section a))
(b1: (type toggle) (default true) (section b))
(b2: (type toggle) (default true) (section b))
(c1: (type toggle) (default true) (section c))
`);
if (diagnostics.length) throw new Error(JSON.stringify(diagnostics));
const columns = planSectionColumns(schema, {}, { columns: { count: 2, balance: 'estimate' } });
const settings = columns.map((column) =>
  column.map((section) => ({
    id: section.id,
    height: estimateSection(section, schema, {}),
    siteHeight: 70 + 46 * section.fields.length + (section.extraHeight ?? 0),
  })),
);

const accepted = [
  [0, 1],
  [2, 0],
];
const notation = [
  [parseLinks, '((1: 0 1))', 'error'],
  [parseLinks, '(1: 0, 1) (2: 2, 0)', accepted],
  [parseLinks, '1:\n  0\n  1\n2:\n  2\n  0\n', accepted],
  [parseNumber, '0120', accepted],
  [parseNumber, '[0, 1, 2, 0]_3', accepted],
  [parseTheory, 'N² = {1 ↦ (0, 1), 2 ↦ (2, 0)}', accepted],
  [parseTheory, '1 -> (0 1), 2 -> (2 0)', accepted],
  [parseTheory, '{(0, 1), (2, 0)}', accepted],
];
const unsupported = [];
for (const option of ['(forceCharge: 1)', '(linejoin: bevel)']) {
  try {
    readDoubletOptions(option, 2);
  } catch (error) {
    unsupported.push({ option, error: error.message });
  }
}
const { window } = new JSDOM('<div id="post"></div>');
const post = window.document.getElementById('post');
let ready = 0;
let unavailable = 0;
const rendering = telegramProvider.render(post, {
  window,
  signal: new window.AbortController().signal,
  id: 'public_channel/42',
  locale: 'en',
  theme: 'dark',
  url: 'https://t.me/public_channel/42?embed=1',
  labels: { title: 'Telegram post' },
  ready: () => ready++,
  unavailable: () => unavailable++,
});
const iframe = post.querySelector('iframe');
const doc = iframe.contentDocument;
const widget = doc.createElement('iframe');
widget.style.height = '214px';
doc.body.append(widget);
doc.querySelector('script').dispatchEvent(new doc.defaultView.Event('load'));
const cleanup = await rendering;
const telegram = { height: iframe.style.height, ready, unavailable };
cleanup();
window.close();

console.log(
  JSON.stringify(
    {
      settings,
      notation: notation.map(([parse, input, expected]) => ({
        parse: parse.name,
        input,
        expected,
        actual: parse(input),
      })),
      providerMethods: {
        doublet: Object.keys(createDoubletProvider()),
        editor: Object.keys(createNetworkEditorProvider()),
      },
      unsupported,
      share: networkShareTargets('https://example.test/network/', 'Example'),
      telegram,
      bundledBrands: Object.keys(brands.icons),
    },
    null,
    2,
  ),
);
