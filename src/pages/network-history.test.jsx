import { useLayoutEffect } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import NetworkPage from './NetworkPage';
import { useNetworkHistory } from './useNetworkHistory';

beforeEach(() => {
  window.history.replaceState(null, '', '/network/?code=1221&angles=fixed');
  vi.useFakeTimers();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});
const tick = (ms = 450) => act(() => vi.advanceTimersByTime(ms));

it('suspends an already-due history callback before React commits a pointer press', () => {
  function HistoryProbe() {
    useNetworkHistory('?code=11');
    return <input type="range" aria-label="Probe" />;
  }
  render(<HistoryProbe />);
  const replace = vi.spyOn(window.history, 'replaceState');
  tick(390);
  act(() => {
    screen.getByLabelText('Probe').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    // A due task can run before React has committed the native listener's update.
    vi.advanceTimersByTime(20);
  });
  expect(replace).not.toHaveBeenCalled();
  fireEvent.pointerUp(document);
  tick();
  expect(window.location.search).toBe('?code=11');
});

it('keeps the preview/share link live but writes history once after a drag and repeated releases', () => {
  render(<NetworkPage />);
  tick();
  const replace = vi.spyOn(window.history, 'replaceState');
  const slider = screen.getByLabelText('Entering angle');
  const before = document.querySelector('.network__preview').innerHTML;
  fireEvent.pointerDown(slider);
  for (let value = 1; value <= 120; value++) {
    fireEvent.change(slider, { target: { value: value % 80 } });
    tick(5);
  }
  expect(document.querySelector('.network__preview').innerHTML).not.toBe(before);
  expect(screen.getByLabelText('Link to this picture').value).toContain('targetAngle=40');
  tick(1000);
  expect(replace).not.toHaveBeenCalled();
  fireEvent.pointerUp(document);
  tick(200);
  fireEvent.pointerDown(slider);
  fireEvent.change(slider, { target: { value: 41 } });
  fireEvent.pointerUp(document);
  tick();
  expect(replace).toHaveBeenCalledTimes(1);
  expect(window.location.search).toContain('targetAngle=41');
});

it('defers held keyboard input until keyup and recovers from a history SecurityError', () => {
  render(<NetworkPage />);
  tick();
  const replace = vi.spyOn(window.history, 'replaceState');
  replace.mockImplementationOnce(() => {
    throw new DOMException('rate limit', 'SecurityError');
  });
  const slider = screen.getByLabelText('Entering angle');
  fireEvent.keyDown(slider, { key: 'ArrowRight' });
  fireEvent.change(slider, { target: { value: 48 } });
  tick(1000);
  expect(replace).not.toHaveBeenCalled();
  fireEvent.keyUp(slider, { key: 'ArrowRight' });
  tick();
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  tick(1100);
  expect(window.location.search).toContain('targetAngle=48');
});

it('captures a touch as soon as controls mount, before passive effects run', () => {
  function EarlyTouch() {
    useLayoutEffect(() => {
      document
        .querySelector('#style-targetAngle')
        .dispatchEvent(new TouchEvent('touchstart', { bubbles: true, changedTouches: [{ identifier: 7 }] }));
    }, []);
    return <NetworkPage />;
  }
  render(<EarlyTouch />);
  const replace = vi.spyOn(window.history, 'replaceState');
  fireEvent.change(screen.getByLabelText('Entering angle'), { target: { value: 66 } });
  tick(1000);
  expect(replace).not.toHaveBeenCalled();
  fireEvent.touchEnd(document, { changedTouches: [{ identifier: 7 }] });
  tick();
  expect(window.location.search).toContain('targetAngle=66');
});

it('does not release a pointer drag on an unrelated keyup or focus change', () => {
  render(<NetworkPage />);
  tick();
  const replace = vi.spyOn(window.history, 'replaceState');
  const slider = screen.getByLabelText('Entering angle');
  fireEvent.pointerDown(slider);
  fireEvent.change(slider, { target: { value: 66 } });
  fireEvent.keyUp(document, { key: 'a' });
  fireEvent.focusOut(screen.getByLabelText('N-ary number'));
  tick(1000);
  expect(replace).not.toHaveBeenCalled();
  fireEvent.pointerCancel(document);
  tick();
  expect(window.location.search).toContain('targetAngle=66');
});

it('releases a held slider when a conditional field disappears before keyup', async () => {
  function Probe({ visible }) {
    useNetworkHistory('?code=11');
    return visible ? <input type="range" aria-label="Probe" /> : null;
  }
  const { rerender } = render(<Probe visible />);
  fireEvent.keyDown(screen.getByLabelText('Probe'), { key: 'ArrowRight' });
  tick();
  expect(window.location.search).toContain('1221');
  rerender(<Probe visible={false} />);
  await Promise.resolve();
  tick();
  expect(window.location.search).toBe('?code=11');
});
