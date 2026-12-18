import { expect, it } from 'vitest';
import { editorCurves } from './editor-geometry';
import { glyphCurves } from './glyph';
import { decode } from './configurations';
import { normalizeStyle, shapeOfStyle } from './style';

it.each(['22 11', '11', '00', '01', '10', '11 22 12', '02 01', '11 22 33 44'])(
  'shares the fitted %s curves with the painted solver',
  (code) => {
    const links = decode(code);
    for (const settings of [
      {},
      { free: 0.05, startGap: 0.1, gaps: '0.2 0.1' },
      ...(!code.includes(' ') ? [{ sourceAngle: 90, targetAngle: -130 }] : []),
    ]) {
      const shape = shapeOfStyle(normalizeStyle(settings), links);
      const frame = editorCurves(links, shape);
      const host = glyphCurves(links, shape);
      expect(frame).not.toBeNull();
      frame.forEach((curve, i) => {
        const points = host[i].segments.flat(2);
        curve.segments.flat(2).forEach((value, k) => expect(value).toBeCloseTo(points[k], 8));
      });
    }
  },
);

it.each([
  ['00 12', { rotation: 77 }],
  ['00 21', { spread: 0.982 }],
  ['00', { bulge: 0.5 }],
  ['00', { padding: 6.11 }],
  ['02 01', { turns: '0 -45,0 -45' }],
  ['11 22 33 44 55', {}],
  ['00 00 02 45 63 33', { placement: 'circle' }],
])('preserves the solver geometry for incompatible %s edits %j', (code, settings) => {
  const links = decode(code);
  expect(editorCurves(links, shapeOfStyle(normalizeStyle(settings), links))).toBeNull();
});
