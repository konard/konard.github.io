import { createNetworkEditorProvider, networkOptionsToLino } from '@link-foundation/ui-components/links-view';
import { placeLinks } from './placement';

const xy = ({ x, y }) => [x, y];
const segment = ({ p0, c1, c2, p3 }) => [p0, c1, c2, p3].map(xy);
function tangent(from, to) {
  const x = to[0] - from[0],
    y = to[1] - from[1];
  const length = Math.hypot(x, y);
  return [x / length, y / length];
}

// The public legacy profile supplies the fitted cubics. Keep site-specific
// stroke compensation, markers and captions identical across all exports.
export function editorCurves(links, shape) {
  // A vanishing handle cannot provide a reliable marker tangent. Other
  // legacy ties still need the painted solver's direction (link-foundation/ui#330).
  if (shape.tension < 1e-5 || (shape.frame && parseFloat(shape.frame) < 1e-5)) return null;
  const references = links.some((pair, i) => pair.some((ref) => ref && ref !== i + 1));
  if (
    references &&
    shape.angles === 'fixed' &&
    (shape.bendMode === 'rotate' ||
      shape.sourceAngle !== 30 ||
      shape.targetAngle !== 30 ||
      Math.abs(shape.bulge) === 180 ||
      (shape.bulge && Math.abs(shape.bulge) < 0.001))
  )
    return null;
  const circle = shape.placement === 'circle' || (shape.placement === 'auto' && links.length <= 4);
  if (
    circle &&
    links.length % 2 === 0 &&
    (shape.rotation ||
      shape.spread !== 1 ||
      shape.layoutAspect !== 1 ||
      (links.length > 4 && shape.bendMode === 'rotate')) &&
    links.some(([s, t], i) => s && s === t && s !== i + 1)
  )
    return null;
  const options = {
    ...shape,
    geometryProfile: 'legacy',
    layout: shape.placement === 'square' ? 'grid' : shape.placement,
    frame: shape.frame ? shape.frame.split(' ').map(Number) : null,
    order: shape.order ? shape.order.trim().split(/\s+/).map(Number) : null,
  };
  for (const end of ['start', 'end', 'middle']) {
    options[end + '.shape'] = shape[end];
    for (const key of ['size', 'offset', 'across'])
      options[end + '.' + key] = shape[end + key[0].toUpperCase() + key.slice(1)];
  }
  // The host accepts rotations through 359°. Rewrapping 270° to −90°
  // changes the outward normal on some symmetric self-loops.
  const provider = createNetworkEditorProvider({ placeLinks: () => placeLinks(links.length, shape, links) });
  const frame = provider.geometry({ input: { items: links, options: networkOptionsToLino(options) } });
  return frame.curves.map(({ path, middle, direction, references }, i) => {
    const segments = path.map(segment);
    const [first, second] = segments;
    return {
      segments,
      sharedReference: references[0] && links[i][0] === links[i][1],
      start: { at: first[0], dir: tangent(first[0], first[1]) },
      end: { at: second[3], dir: tangent(second[2], second[3]) },
      middle: { at: xy(middle), dir: xy(direction) },
    };
  });
}
