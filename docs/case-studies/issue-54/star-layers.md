The starfield in `@link-foundation/ui-animation@0.2.1` accepts a host layout and sprites. Its public mount still clears and resizes the backing store independently for each layer. The [consumer](https://github.com/konard/konard.github.io/pull/55) has several layers on one Canvas 2D context, each with its own blend, spin and motion. Stacking full-resolution canvases multiplies backing-store memory and changes how additive blending works.

This Node probe records the drawing operations with two sprite identifiers.

```js
// Record whether two static star layers can share one backing store.
import { mount } from '@link-foundation/ui-animation/backgrounds/starfield';
const events = [];
const noop = () => {};
const context = {
  clearRect: () => events.push('clear'),
  drawImage: (image) => events.push(image),
  setTransform: noop,
  save: noop,
  restore: noop,
  translate: noop,
  rotate: noop,
};
const canvas = {
  getContext: () => context,
  style: {},
  setAttribute: noop,
  getBoundingClientRect: () => ({ width: 144, height: 80 }),
};
const layers = ['one', 'two'].map((image) =>
  mount(canvas, {
    animate: false,
    layout: () => [{ x: 0.5, y: 0.5 }],
    createSprites: () => [{ image, size: 1 }],
    onError: (error) => {
      throw error;
    },
  }),
);
for (const layer of layers) layer.dispose();
console.log(JSON.stringify(events));
```

It prints `["clear","one","clear","two"]`. Only the second sprite survives. Can the package expose a group mount or a draw-into-context API? The host needs one clear and resize per frame, a shared clock, ordered layers with independent blend modes, and per-star transforms for orbit, drift and warp. Please test two overlapping additive sprites, independent updates, paused motion and resizing without adding another full-screen buffer or scheduler.
