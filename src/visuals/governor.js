import { createQualityWatcher } from '@link-foundation/ui-themes/classic/materials';

// Keeps a background layer from making the page stutter on a slow device
// (issue #15: "make sure our site loads fast on mobile devices with these
// default settings"). The settings give the best quality a layer may use; the
// governor watches the gaps between animation frames and, while most of them
// are slow, lowers the quality step by step: first the resolution, then the
// frames per second. It never goes above the settings and does not come back
// up, so a layer does not flicker between two sizes.

/** A frame gap above this (ms) is slow: the page runs below about 22 frames per second. */
export const SLOW_GAP = 45;
/** Frames are judged together every 30 frames or every second, whichever comes first. */
export const WINDOW = 30;
export const WINDOW_MS = 1000;
/** The lowest share of the set resolution and of the set frames per second. */
export const MIN_SCALE = 0.4;
export const MIN_FPS = 0.25;

/**
 * Returns `watch(gap)`: call it with the time since the previous animation
 * frame; it returns true when `scale` or `fps` (shares of the settings, from 1
 * down) have just been lowered, so the layer can resize. Layers of sharp
 * sprites pass `{ resolution: false }` and only lower their frames per second.
 */
export function governor({ resolution = true } = {}) {
  const quality = createQualityWatcher({ resolution, minScale: MIN_SCALE, minFps: MIN_FPS });
  return Object.defineProperty(quality.feed, 'state', { get: quality.snapshot });
}
