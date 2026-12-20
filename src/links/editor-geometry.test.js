import { expect, it } from 'vitest';
import { editorCurves } from './editor-geometry';
import { glyphCurves } from './glyph';
import { decode } from './configurations';
import { normalizeStyle, shapeOfStyle } from './style';

function compare(code, settings) {
  const links = decode(code);
  const shape = shapeOfStyle(normalizeStyle(settings), links);
  const frame = editorCurves(links, shape);
  const host = glyphCurves(links, shape);
  expect(frame).not.toBeNull();
  frame.forEach((curve, i) => {
    const points = host[i].segments.flat(2);
    curve.segments.flat(2).forEach((value, k) => expect(value).toBeCloseTo(points[k], 8));
    for (const part of ['start', 'middle', 'end']) {
      curve[part].dir.forEach((value, k) => expect(value).toBeCloseTo(host[i][part].dir[k], 8));
    }
  });
}

it.each(['22 11', '11', '00', '01', '10', '11 22 12', '02 01', '11 22 33 44'])(
  'shares the fitted %s curves with the painted solver',
  (code) => {
    compare(code, {});
    compare(code, { free: 0.05, startGap: 0.1, gaps: '0.2 0.1' });
    if (!code.includes(' ')) compare(code, { sourceAngle: 90, targetAngle: -130 });
  },
);

it.each([
  ['00 00', { order: ' 2  1 ' }],
  ['00 12', { rotation: 77 }],
  ['00 21', { spread: 0.982 }],
  ['00', { bulge: 0.5 }],
  ['00', { padding: 6.11 }],
  ['02 01', { turns: '0 -45,0 -45' }],
  ['02 01', { turns: '0 1,0 1' }],
  ['11 22 33 44 55', {}],
  ['00 00 02 45 63 33', { placement: 'circle' }],
  ['00 11 22', { rotation: 270 }],
  ['01 00 13 23', { rotation: 270 }],
  ['02 01', { angles: 'mirror', bendMode: 'rotate', bulge: 20 }],
])('shares the fitted %s geometry for edits %j', compare);

it.each(['square', 'hex', 'dice', 'cards', 'spiral', 'force'])('uses the solver placement for %s', (placement) => {
  compare('11 22 33 44 55 66 77', { placement, rotation: 33, spread: 1.05, layoutAspect: 1.25 });
});

it.each([
  ['02 30 02 55 62 06', { placement: 'circle', order: '2 1 4 3 6 5', angles: 'mirror', bendMode: 'rotate' }],
  ['21 44 24 31', { rotation: 77, bulge: 42, angles: 'mirror', bendMode: 'rotate' }],
  ['00 11', { tension: 0 }],
  ['00 11', { layoutAspect: 0.45 }],
  ['14 44 11 21', { rotation: 77 }],
  ['00 01', { bulge: 180 }],
  ['00 01', { bulge: 0.0001 }],
  ['00 00 01', { rotation: 77, sourceAngle: 20, targetAngle: 45 }],
  ['00 11', { tension: 1e-12, frame: '1e-9 48 52' }],
])('shares the solver endpoint directions for %s edits %j', compare);
