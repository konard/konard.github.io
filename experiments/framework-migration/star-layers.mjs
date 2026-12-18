// Record whether two static star layers can share one backing store.
import assert from 'node:assert/strict';
import { mountGroup } from '@link-foundation/ui-animation/backgrounds/starfield';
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
const layers = ['one', 'two'].map((image) => ({
  layout: () => [{ x: 0.5, y: 0.5 }],
  createSprites: () => [{ image, size: 1 }],
}));
const group = mountGroup(canvas, layers, {
  animate: false,
  onError: (error) => {
    throw error;
  },
});
group.dispose();
assert.deepEqual(events, ['clear', 'one', 'two']);
console.log(JSON.stringify(events));
