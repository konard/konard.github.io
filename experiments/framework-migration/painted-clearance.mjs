// Recheck the historical clearance fixtures against the current published solver.
import { createServer } from 'vite';
import { scorePaintedCollisions } from '@link-foundation/ui-components/links-view';
const server = await createServer({ server: { middlewareMode: true }, logLevel: 'error' });
try {
  const { solveCollisions } = await server.ssrLoadModule('/src/links/collisions.js');
  const { paintedFrame } = await server.ssrLoadModule('/src/links/painted-frame.js');
  const { normalizeStyle, shapeOfStyle } = await server.ssrLoadModule('/src/links/style.js');
  const { decode } = await server.ssrLoadModule('/src/links/configurations.js');
  for (const [code, turns, range] of [
    ['22 11', '-90 90', 180],
    ['22 11', '', 30],
    ['22 22', '', 30],
    ['00 30 02', '', 30],
    ['22 13 31', '', 0],
  ]) {
    const links = decode(code);
    const shape = shapeOfStyle(normalizeStyle({ turns }), links);
    const solve = solveCollisions(links, shape, {
      adjustGaps: true,
      range,
      gapRange: range ? 0.2 : 0,
      middleRange: range ? 4 : 15,
    });
    const options = { ...shape, middle: { size: shape.middleSize } };
    const measure = (s) => {
      const frame = paintedFrame(links, s);
      const scores = {};
      for (const remove of ['none', 'start', 'end', 'middle', 'all']) {
        const curves = frame.curves.map((c) => ({
          ...c,
          markers: c.markers.filter((m) => remove !== 'all' && m.end !== remove),
        }));
        scores[remove] = scorePaintedCollisions({ curves, options });
      }
      if (turns) {
        // Independent, dense check of the round start bar against the opposite shaft.
        const [a, b] = frame.curves[0].markers.find((m) => m.end === 'start').vertices;
        const dx = b.x - a.x,
          dy = b.y - a.y;
        const { p0, c1, c2, p3 } = frame.curves[1].visible[0];
        let gap = Infinity;
        for (let k = 0; k <= 4096; k++) {
          const t = k / 4096,
            u = 1 - t;
          const at = (axis) =>
            u ** 3 * p0[axis] + 3 * u * u * t * c1[axis] + 3 * u * t * t * c2[axis] + t ** 3 * p3[axis];
          const x = at('x') - a.x,
            y = at('y') - a.y;
          const f = Math.max(0, Math.min(1, (x * dx + y * dy) / (dx * dx + dy * dy)));
          gap = Math.min(gap, Math.hypot(x - f * dx, y - f * dy) - shape.strokeWidth);
        }
        scores.barGap = gap;
      }
      return scores;
    };
    console.log(
      JSON.stringify({ code, turns, range, solve, before: measure(shape), after: measure({ ...shape, ...solve }) }),
    );
  }
} finally {
  await server.close();
}
