// Structural review of the broad catalog extraction: expand each reference
// back into its two original strings and compare syntax trees with main.
// Intentional behavior changes receive separate focused review and tests.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { parse } from '@babel/parser';
import catalogs from '../../src/i18n/catalogs.generated.js';

const baseline = '793dff9';
// These integrations changed the component trees after catalog extraction.
const messageBaselines = new Map([
  ['src/pages/NetworkPage.jsx', '1041efc'],
  ['src/pages/SettingsPage.jsx', '1041efc'],
  ['src/pages/NetworkShare.jsx', '2f32d20ad92a60fea0720d9dda5d89a2e7c5c977'],
  ['src/components/SocialEmbed.jsx', 'c07c626'],
  ['src/components/icons.jsx', 'c07c626'],
]);
const behavioral = new Set([
  'src/pages/EditorTools.jsx',
  'src/cv/CvDocument.jsx',
  'src/cv/TargetEditor.jsx',
  'src/pages/CvPage.jsx',
  'src/components/Select.jsx',
  'src/components/ColorInput.jsx',
  // Number parsing now uses the upstream continuous clamp policy, verified by
  // NumberInput.test.jsx; this is no longer a catalog-only migration.
  'src/components/NumberInput.jsx',
  'src/components/Layout.jsx',
  'src/settings/schema.js',
]);
const files = execFileSync('git', ['diff', '--name-only', '--diff-filter=AMR', baseline, '--', 'src'], {
  encoding: 'utf8',
})
  .trim()
  .split('\n');
const fromRevision = (revision, file) => execFileSync('git', ['show', `${revision}:${file}`], { encoding: 'utf8' });
const messageKeys = (source) => [...source.matchAll(/\blocalized\('([^']+)'\)/g)].map(([, key]) => key);
const clean = (node) => {
  if (Array.isArray(node))
    return node
      .filter((item) => !(item?.type === 'JSXText' && item.value.includes('\n') && !item.value.trim()))
      .map(clean);
  if (!node || typeof node !== 'object') return node;
  if (node.type === 'JSXText') return { type: 'JSXRenderedText', value: node.value };
  if (node.type === 'JSXExpressionContainer' && node.expression.type === 'StringLiteral')
    return { type: 'JSXRenderedText', value: node.expression.value };
  return Object.fromEntries(
    Object.entries(node)
      .filter(
        ([key]) =>
          ![
            'start',
            'end',
            'loc',
            'extra',
            'comments',
            'leadingComments',
            'innerComments',
            'trailingComments',
          ].includes(key),
      )
      .map(([key, value]) => [key, clean(value)]),
  );
};
const tree = (source) => parse(source, { sourceType: 'module', plugins: ['jsx'] });
const expand = (node) => {
  if (Array.isArray(node)) return node.map(expand);
  if (!node || typeof node !== 'object') return node;
  if (node.type === 'CallExpression' && node.callee.name === 'localized') {
    const key = node.arguments[0].value;
    assert.ok(Object.hasOwn(catalogs.en, key) && Object.hasOwn(catalogs.ru, key), key);
    return tree(`({en:${JSON.stringify(catalogs.en[key])},ru:${JSON.stringify(catalogs.ru[key])}})`).program.body[0]
      .expression;
  }
  return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, expand(value)]));
};
let checked = 0;
for (const file of files) {
  if (!/\.[jt]sx?$/.test(file) || behavioral.has(file)) continue;
  const source = await readFile(file, 'utf8');
  if (!source.includes('import { localized } from')) continue;
  if (messageBaselines.has(file)) {
    const keys = messageKeys(source);
    const expected = messageKeys(fromRevision(messageBaselines.get(file), file));
    // The compact preview label moved from EditorTools into the network page.
    if (file === 'src/pages/NetworkPage.jsx') expected.splice(expected.indexOf('mfad91e211832'), 0, 'livePreview');
    assert.deepEqual(keys, expected, file);
    for (const key of keys) assert.ok(Object.hasOwn(catalogs.en, key) && Object.hasOwn(catalogs.ru, key), key);
    continue;
  }
  const current = tree(source);
  current.program.body = current.program.body.filter(
    (node) =>
      !(node.type === 'ImportDeclaration' && node.specifiers.some((specifier) => specifier.local.name === 'localized')),
  );
  // The sound listener now identifies chart surfaces with an explicit attribute.
  const original = tree(
    fromRevision(baseline, file).replace(
      /(<div className="chart(?: ecosystem| timeline__chart)?" data-tooltip-root)>/g,
      '$1 data-sound-scan>',
    ),
  );
  assert.deepEqual(clean(expand(current)), clean(original), file);
  checked++;
}
console.log(
  `${checked} files match the base syntax trees and bilingual text after accounting for chart sound attributes.`,
);
console.log([...messageBaselines.keys()].join(', ') + ' retain their localized message keys.');
