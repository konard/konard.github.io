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
