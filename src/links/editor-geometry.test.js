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
      { spread: 1.05, free: 0.05, layoutAspect: 1.05 },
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
