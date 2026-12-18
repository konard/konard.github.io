import { createNetworkEditorProvider, networkOptionsToLino } from '@link-foundation/ui-components/links-view';

const provider = createNetworkEditorProvider();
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
  const circle = shape.placement === 'circle' || (shape.placement === 'auto' && links.length <= 4);
  // Other placements still differ. The provider also recomputes overlap
  // bends after manual turns, whereas this editor edits relative to them.
  if (!circle || !shape.tension || shape.bendMode !== 'curve' || shape.angles !== 'fixed') return null;
  // Legacy saves accept fractional angles and padding. The shared editor
  // rounds those to whole steps. Opposite points in rotated, large and
  // rescaled circles can also choose the other side of a diameter.
  if (!['bulge', 'loopBend', 'sourceAngle', 'targetAngle', 'padding'].every((key) => Number.isInteger(shape[key])))
    return null;
  if (
    shape.rotation ||
    links.length > 4 ||
    (links.length % 2 === 0 && (shape.spread !== 1 || shape.layoutAspect !== 1))
  )
    return null;
  const references = links.some((pair, i) => pair.some((ref) => ref && ref !== i + 1));
  if (
    references &&
    (shape.turns.some((pair) => pair.some(Boolean)) || shape.sourceAngle !== 30 || shape.targetAngle !== 30)
  )
    return null;
  const options = {
    ...shape,
    geometryProfile: 'legacy',
    layout: 'circle',
    frame: shape.frame ? shape.frame.split(' ').map(Number) : null,
    order: shape.order ? shape.order.split(' ').map(Number) : null,
  };
  for (const end of ['start', 'end', 'middle']) {
    options[end + '.shape'] = shape[end];
    for (const key of ['size', 'offset', 'across'])
      options[end + '.' + key] = shape[end + key[0].toUpperCase() + key.slice(1)];
  }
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
