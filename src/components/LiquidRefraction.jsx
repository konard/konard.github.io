import { createRefractionProvider } from '@link-foundation/ui-themes/classic/materials';
import { useEffect, useSyncExternalStore } from 'react';
import { useSettings } from '../settings/store';

const reduced = () => window.matchMedia?.('(prefers-reduced-transparency: reduce)');
const subscribe = (listener) => {
  const media = reduced();
  media?.addEventListener?.('change', listener);
  return () => media?.removeEventListener?.('change', listener);
};
const snapshot = () => reduced()?.matches || false;

export default function LiquidRefraction() {
  const settings = useSettings();
  const reduce = useSyncExternalStore(subscribe, snapshot, () => false);
  const on =
    settings['skin.name'] === 'liquid' &&
    settings['liquid.refraction'] &&
    settings['liquid.opacity'] > 0 &&
    settings['ui.transparency'] !== 'reduce' &&
    !(settings['ui.transparency'] === 'auto' && reduce);

  const scale = settings['liquid.refractionScale'];
  const detail = settings['liquid.refractionDetail'];
  const smoothing = settings['liquid.refractionSmoothing'];
  const seed = Math.round(settings['liquid.refractionSeed']);
  const octaves = Math.round(settings['liquid.refractionOctaves']);
  useEffect(() => {
    if (!on) return undefined;
    const provider = createRefractionProvider(document, { scale, detail, smoothing, seed, octaves });
    // The host has already resolved the explicit and system transparency settings.
    const reference = provider.reference(1, { transparency: 'on' });
    if (!reference) {
      provider.dispose();
      return undefined;
    }
    const root = document.documentElement;
    root.style.setProperty('--lq-refraction', reference);
    root.dataset.refracts = '';
    return () => {
      delete root.dataset.refracts;
      root.style.removeProperty('--lq-refraction');
      provider.dispose();
    };
  }, [on, scale, detail, smoothing, seed, octaves]);
  return null;
}
