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
  const pointsOf = (curve) => [...curve.segments.flat(2), ...curve.start.dir, ...curve.middle.dir, ...curve.end.dir];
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
    { placement: 'hex' },
    { placement: 'auto' },
    { placement: 'dice' },
    { placement: 'square' },
    { placement: 'spiral' },
    { placement: 'cards' },
    { placement: 'force' },
    { angles: 'mirror' },
    { bendMode: 'rotate' },
    { sourceAngle: 75.5, targetAngle: -32.5 },
    { tension: 0 },
    { turns: '0 1,0 1' },
    { turns: '0 -45,0 -45' },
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
    { order: '1 2' },
    { order: '2 1' },
    { order: ' 2  1 ' },
    { rotation: 270 },
    { layoutAspect: 0.45 },
    { bulge: 180 },
    { bulge: -180 },
    { bulge: 0.0001 },
    { rotation: 77, sourceAngle: 20, targetAngle: 45 },
    { placement: 'circle', rotation: 77, angles: 'mirror' },
    { placement: 'hex', sourceAngle: 20, targetAngle: 45 },
    { placement: 'square', sourceAngle: 20, targetAngle: 45 },
    { placement: 'square', columns: 2.55 },
    { placement: 'square', angles: 'mirror', lens: false },
    { placement: 'cards', angles: 'mirror' },
    { placement: 'spiral', angles: 'mirror' },
    { placement: 'hex', bendMode: 'rotate' },
    { placement: 'square', bendMode: 'rotate' },
    { placement: 'square', angles: 'mirror', bulge: 180 },
    { placement: 'dice', bulge: 25, angles: 'mirror', lens: false },
    { placement: 'force', forceCharge: 2.5, forceCollision: 0.35 },
    { placement: 'circle', order: '2 1 4 3 6 5' },
    { placement: 'circle', order: '2 1 4 3 6 5', angles: 'mirror', bendMode: 'rotate' },
    { placement: 'hex', bulge: -55, rotation: 137, layoutAspect: 0.8, spread: 0.4 },
    { placement: 'hex', rotation: 137, spread: 0.4 },
    { placement: 'hex', rotation: 137, spread: 0.4, sourceAngle: 60 },
    { placement: 'hex', order: '1 2 3' },
    { turns: '0 180,179 -180' },
    { tension: 1e-12 },
    { bulge: 42, rotation: 77, bendMode: 'rotate', angles: 'mirror' },
  ]) {
    for (const n of settings.placement ? [5, 6, 7, 8] : [1, 2, 3, 4]) {
      const total = (n + 1) ** (n * 2);
      let bad = 0,
        count = 0,
        example = null;
      for (let j = 0; j < Math.min(settings.placement === 'force' ? 5 : 120, total); j++) {
        // Spread samples across the whole range, including the leading links.
        const index = total <= 120 ? j : Math.floor((((j * 7919) % 121) / 121) * total);
        const digits = index.toString(n + 1).padStart(2 * n, '0');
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
          const points = pointsOf(expected[i]);
          if (pointsOf(c).some((value, k) => !(Math.abs(value - points[k]) < 1e-8))) {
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
