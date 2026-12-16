import { describe, expect, it } from 'vitest';
import { watchEdges } from './edges';

// jsdom does no layout: give a list the sizes of a real one.
function list({ scroll = 0, client = 300, width = 900 } = {}) {
  const ul = document.createElement('ul');
  ul.innerHTML = '<li><a href="/">A</a></li><li><a href="/b/">B</a></li>';
  Object.defineProperty(ul, 'clientWidth', { value: client });
  Object.defineProperty(ul, 'scrollWidth', { value: width });
  ul.scrollLeft = scroll;
  ul.scrollBy = ({ left }) => {
    ul.scrollLeft += left;
  };
  const [first, last] = ul.querySelectorAll('a');
  first.getBoundingClientRect = () => ({ left: -ul.scrollLeft, width: 100 });
  last.getBoundingClientRect = () => ({ right: width - ul.scrollLeft, width: 100 });
  return ul;
}

describe('edges of a list that scrolls sideways', () => {
  it('marks only the edges with more of the list behind them', () => {
    const cases = [
      [{ scroll: 0 }, 'end'],
      [{ scroll: 300 }, 'start end'],
      [{ scroll: 600 }, 'start'],
      [{ width: 300 }, undefined],
    ];
    for (const [sizes, more] of cases) {
      const ul = list(sizes);
      const stop = watchEdges([ul]);
      expect(ul.dataset.more, JSON.stringify(sizes)).toBe(more);
      stop();
    }
  });

  it('updates the mark when the list scrolls and stops after the cleanup', () => {
    const ul = list();
    const stop = watchEdges([ul]);
    expect(ul.dataset.more).toBe('end');
    ul.scrollLeft = 600;
    ul.dispatchEvent(new Event('scroll'));
    expect(ul.dataset.more).toBe('start');
    stop();
    ul.scrollLeft = 0;
    ul.dispatchEvent(new Event('scroll'));
    expect(ul.dataset.more).toBe('start');
  });

  it('centres the current link of a list that scrolls', () => {
    const ul = list();
    ul.getBoundingClientRect = () => ({ left: 0, width: 300 });
    const active = ul.querySelector('a');
    active.setAttribute('aria-current', 'page');
    active.getBoundingClientRect = () => ({ left: 500, width: 100 });
    const stop = watchEdges([ul]);
    expect(ul.scrollLeft).toBe(400);
    const fits = list({ width: 300 });
    stop();
    fits.querySelector('a').setAttribute('aria-current', 'page');
    const cleanup = watchEdges([fits]);
    expect(fits.scrollLeft).toBe(0);
    cleanup();
  });
});
