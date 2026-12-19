import { createNetworkEditorProvider, networkOptionsToLino } from '@link-foundation/ui-components/links-view';
import { placeLinks } from './placement';

const xy = ({ x, y }) => [x, y];
const segment = ({ p0, c1, c2, p3 }) => [p0, c1, c2, p3].map(xy);
// The public legacy profile supplies the fitted cubics. Keep site-specific
// stroke compensation, markers and captions identical across all exports.
export function editorCurves(links, shape) {
  const options = {
    ...shape,
    geometryProfile: 'legacy',
    // The callback supplies the ordered positions. Use the Cartesian profile
    // so the gallery's circular tie-break cannot reverse a rotated lens.
    layout: 'grid',
    frame: shape.frame ? shape.frame.split(' ').map(Number) : null,
    order: null,
  };
  // The site's minimum is inclusive. Use the next representable scale
  // at the provider's exclusive lower bound instead of losing the frame.
  if (options.frame?.[0] === 1e-9) options.frame[0] *= 1 + Number.EPSILON;
  for (const end of ['start', 'end', 'middle']) {
    options[end + '.shape'] = shape[end];
    for (const key of ['size', 'offset', 'across'])
      options[end + '.' + key] = shape[end + key[0].toUpperCase() + key.slice(1)];
  }
  // The host accepts rotations through 359°. Rewrapping 270° to −90°
  // changes the outward normal on some symmetric self-loops.
  const provider = createNetworkEditorProvider({ placeLinks: () => placeLinks(links.length, shape, links) });
  const frame = provider.geometry({ input: { items: links, options: networkOptionsToLino(options) } });
  return frame.curves.map(({ path, middle, direction, references, endDirections }, i) => {
    const segments = path.map(segment);
    const [first, second] = segments;
    return {
      segments,
      sharedReference: references[0] && links[i][0] === links[i][1],
      start: { at: first[0], dir: xy(endDirections[0]) },
      end: { at: second[3], dir: xy(endDirections[1]) },
      middle: { at: xy(middle), dir: xy(direction) },
    };
  });
}
