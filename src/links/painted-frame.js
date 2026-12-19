// Expose the exact curves of the site's 100-unit SVG to the shared solver.
// Gallery layouts, historical URL frames and independent marker joins remain
// in the renderer. The solver owns paint measurement, search and clipping.
import { arrowMiterLimit, bezier, curveMarkers, curveTransform, layout, linkCurve, paintedCurve, SIZE } from './glyph';
import { trimCurve } from './curve-tools';

const point = ([x, y]) => ({ x, y });
const cubic = (segment) => {
  if (!segment) return null;
  const [p0, c1, c2, p3] = segment.map(point);
  return { p0, c1, c2, p3 };
};
const ends = ['start', 'end', 'middle'];
const curveData = (curve, i) => ({
  id: i + 1,
  middle: point(curve.middle.at),
  direction: point(curve.middle.dir),
  path: curve.segments.map(cubic),
});

function arcLength(segment) {
  let prev = segment[0];
  let length = 0;
  for (let j = 1; j <= 32; j++) {
    const next = bezier(segment, j / 32);
    length += Math.hypot(next[0] - prev[0], next[1] - prev[1]);
    prev = next;
  }
  return length;
}

function markers(curve, shape) {
  const marks = curveMarkers(curve, shape);
  return ends
    .filter((end) => marks[end].d)
    .map((end) => {
      const { outline, fill, at } = marks[end];
      const kind = shape[end];
      const angle = shape[`${end}Angle`];
      const arrow = ['arrow', 'triangle', 'tail'].includes(kind) && shape.arrowJoin !== 'inherit';
      return {
        end,
        marker: { shape: kind, size: shape[`${end}Size`], angle },
        point: point(at),
        vertices: (fill || kind === 'circle' ? outline.slice(0, -1) : outline).map(point),
        strokeWidth: shape.strokeWidth,
        linecap: shape.linecap,
        linejoin: arrow ? shape.arrowJoin : shape.linejoin,
        miterLimit: arrow ? arrowMiterLimit(angle, outline, kind) : 4,
      };
    });
}

// A candidate changes individual turns or cuts, never the positions of
// the link middles. Retain at most one previous fit per link during a job.
export function frameCache(links, shape) {
  return { places: layout(links.length, shape, links), rows: [] };
}

export function paintedFrame(links, shape, cache = frameCache(links, shape)) {
  const keys = links.map((_, i) => [shape.frame, shape.turns[i], shape.linkGaps[i]].join('|'));
  const raw = links.map((_, i) =>
    cache.rows[i]?.key === keys[i] ? cache.rows[i].raw : linkCurve(links, i, cache.places, shape),
  );
  const { scale, shift } = curveTransform(raw, shape);
  const fit = ([x, y]) => [x * scale + shift[0], y * scale + shift[1]];
  const curves = raw.map((source, i) => {
    if (shape.frame && cache.rows[i]?.key === keys[i]) return cache.rows[i].curve;
    const fitted = {
      ...source,
      segments: source.segments.map((half) => half.map(fit)),
      ...Object.fromEntries(ends.map((key) => [key, { ...source[key], at: fit(source[key].at) }])),
    };
    const curve = paintedCurve(fitted, shape);
    const [first, second] = curve.segments;
    const [, , before, after] = shape.linkGaps[i] ?? [];
    const lengths = fitted.segments.map(arcLength);
    const entry = {
      ...curveData(curve, i),
      visible: [
        cubic(trimCurve(first, before ?? shape.middleGapStart)),
        cubic(trimCurve(second, after ?? shape.middleGapEnd, true)),
      ],
      lengths,
      cutLengths: curve.segments === fitted.segments ? lengths : curve.segments.map(arcLength),
      markers: markers(curve, shape),
    };
    cache.rows[i] = { key: keys[i], raw: source, curve: entry };
    return entry;
  });
  return {
    layoutCurves: raw.map(curveData),
    curves,
    transform: [scale, ...shift],
    bounds: { x: 0, y: 0, width: SIZE, height: SIZE },
  };
}
