import { createServer } from 'vite';
// Compare the provider with the exact geometry used to score exported links.
// Include every one- and two-link input, then bounded deterministic samples.
import assert from 'node:assert/strict';
let compared = 0,
  skipped = 0,
  differences = 0;
const server = await createServer({ server: { middlewareMode: true }, logLevel: 'error' });
try {
  const { editorCurves } = await server.ssrLoadModule('/src/links/editor-geometry.js');
  const { glyphCurves } = await server.ssrLoadModule('/src/links/glyph.js');
  const { normalizeStyle, shapeOfStyle } = await server.ssrLoadModule('/src/links/style.js');
  for (const settings of [
    {},
    { spread: 1.05, free: 0.05, layoutAspect: 1.05 },
    { rotation: 77 },
    { strokeWidth: 5, start: 'triangle', startSize: 8, middleOffset: 3 },
    { tension: 0.45 },
    { tension: 0.01 },
    { startGap: 0.2, endGap: 0.3 },
    { bulge: 42 },
    { loopBend: -55 },
    { turns: '0 45,45 0' },
    { layoutAspect: 2 },
    { gaps: '0.3 0.1' },
    { frame: '24 48 52' },
    { placement: 'circle' },
    { tension: 0.3814 },
    { spread: 0.982 },
    { loop: 0.874 },
    { startGap: 0.134 },
    { bulge: 0.5 },
    { startSize: 4.71 },
    { padding: 6.11 },
    { strokeWidth: 1.55 },
    { rotation: 30 },
    { layoutAspect: 0.45, spread: 0.45, bulge: -25 },
  ]) {
    for (const n of settings.placement ? [5, 6, 7, 8] : [1, 2, 3, 4]) {
      const total = (n + 1) ** (n * 2);
      let bad = 0,
        count = 0,
        example = null;
      for (let j = 0; j < Math.min(120, total); j++) {
        const digits = (total > 120 ? (j * 7919) % total : j).toString(n + 1).padStart(2 * n, '0');
        const links = digits.match(/../g).map((s) => Array.from(s, Number));
        const shape = shapeOfStyle(normalizeStyle(settings), links);
        const actual = editorCurves(links, shape);
        if (!actual) {
          skipped++;
          continue;
        }
        count++;
        const expected = glyphCurves(links, shape);
        for (const [i, c] of actual.entries()) {
          const points = expected[i].segments.flat(2);
          if (c.segments.flat(2).some((value, k) => !(Math.abs(value - points[k]) < 1e-8))) {
            bad++;
            example ??= digits;
            break;
          }
        }
      }
      compared += count;
      differences += bad;
      if (bad) console.log(JSON.stringify({ settings, n, count, bad, example }));
    }
  }
  console.log(JSON.stringify({ compared, skipped, differences }));
  assert.ok(compared > 0);
  assert.equal(differences, 0);
} finally {
  await server.close();
}
