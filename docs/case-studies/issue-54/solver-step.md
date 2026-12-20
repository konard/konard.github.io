The network editor stores a turn step in degrees. Using the published `@link-foundation/ui-components@0.8.0` with Node, I found that a solver change can be smaller than the selected step or land between two steps.

```js
import { solveCollisions } from '@link-foundation/ui-components/links-view';

for (const solveRange of [30, 10]) {
  const result = solveCollisions(
    [
      [2, 2],
      [1, 1],
    ],
    { solveRange, solveStep: 13, strokeWidth: 1.3 },
  );
  console.log(result.delta);
}
```

With a range of 30 I get `[[-26, -30], [-30, -13]]`. With a range of 10 I get `[[10, -10], [10, -10]]`. Each change should be an integer multiple of 13 relative to its starting angle, so the latter case should keep the angles unchanged. This also applies at the 30° stage of wider searches and at the ±180° bounds.

In `src/links-view/collisions.js`, `extend` appends the range endpoint even when the last complete step falls short, and mirroring may start the second angle on a different grid. Please constrain both ends before scoring and add coverage for nondivisible ranges and asymmetric initial turns. Rounding just the returned turns would invalidate the painted score, clipping check and gap bounds.

The consumer adapter in https://github.com/konard/konard.github.io/pull/55 will score the snapped geometry and persist the same angles.
