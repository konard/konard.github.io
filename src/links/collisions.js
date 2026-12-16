import { shapeOf } from './glyph';
import { scorePaintedCollisions, solveCollisions as solve } from '@link-foundation/ui-components/links-view';
import { frameCache, paintedFrame } from './painted-frame';
const TURNING = 0.000001; // per degree

export const turningCost = (turns) => turns.flat().reduce((sum, a) => sum + Math.abs(a), 0) * TURNING;

export function collisionScore(links, shape) {
  const options = { ...shape, middle: { size: shape.middleSize } };
  return scorePaintedCollisions({ ...paintedFrame(links, shape), options });
}

export function overlapCost(links, shape) {
  return collisionScore(links, shape).cost + turningCost(shape.turns);
}

/** Convert the site's URL keys to the shared editor model, then replay each
 * proposed change through the same fitted curves as preview and download. */
export function solveCollisions(links, shape = {}, options = {}) {
  const base = shapeOf(shape);
  const cache = frameCache(links, base);
  const initial = paintedFrame(links, base, cache);
  const step = Math.max(1, options.step ?? 1);
  // github.com/link-foundation/ui/issues/314: range endpoints and mirrored
  // angles can be off-grid. Score and persist the same whole steps.
  const snap = (pair, i) =>
    pair.map((angle, k) => {
      const start = base.turns[i]?.[k] ?? 0;
      return start + Math.trunc((angle - start) / step) * step;
    });
  const input = {
    ...base,
    frame: initial.transform,
    middleBefore: base.middleGapStart,
    middleAfter: base.middleGapEnd,
    'middle.size': base.middleSize,
    solveRange: options.passes === 0 ? 0 : (options.range ?? 30),
    solveStep: step,
    solveGaps: options.passes !== 0 && Boolean(options.adjustGaps),
    solveGapRange: options.gapRange ?? 0.2,
    solveMiddleRange: options.middleRange ?? 0,
    passes: options.passes ?? 3,
    debug: options.debug ?? false,
  };
  const geometry = (pairs, candidate) =>
    paintedFrame(
      pairs,
      {
        ...base,
        turns: pairs.map((_, i) => snap(candidate.links[i + 1]?.turns ?? [0, 0], i)),
        linkGaps: pairs.map((_, i) => candidate.links[i + 1]?.gaps ?? [null, null, null, null]),
        frame: initial.transform.join(' '),
      },
      cache,
    );
  const result = solve(links, input, { geometry, gapPrecision: 3 });
  result.frame = initial.transform.join(' ');
  result.turns = result.turns.map(snap);
  result.delta = result.turns.map((pair, i) => pair.map((angle, k) => angle - (base.turns[i]?.[k] ?? 0)));
  result.before = overlapCost(links, base);
  result.after = overlapCost(links, { ...base, ...result });
  if (options.debug)
    console.debug('[network solver]', { links: links.length, options, clearance: base.clearance, ...result });
  return result;
}
