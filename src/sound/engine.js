// Adapt the site's original 31 patches and persisted preference keys to the
// shared Web Audio player. Nothing in this module creates an AudioContext on load.
import { createSoundBus, createSoundPlayer, playVoice } from '@link-foundation/ui-sound';
import { SOUND_SPECS } from './library';

export const TONE_SHELF = { warm: -7, neutral: 0, bright: 5 };
const bus = { shelf: [3200, 0], compressor: [-18, 4], room: 1.4, reverb: 0.18 };

function patch({ voices, repeat = 1, gap = 0, repeatDecay = 1 }) {
  return {
    repeat,
    gap,
    repeatDecay,
    parts: voices.map(({ freq, duration, filter, attack = 0.004, ...part }) => {
      const rise = Math.min(attack, duration * 0.8);
      return {
        delay: 0,
        detune: 0,
        pan: 0,
        ...part,
        frequency: freq?.from,
        to: freq?.to,
        glide: duration,
        filter: filter && { type: filter.type, q: filter.q ?? 1, ...filter.freq },
        envelope: { attack: rise, decay: duration - rise, sustain: 0, release: 0.02, curve: 'exponential' },
      };
    }),
  };
}

const voices = Object.fromEntries(Object.entries(SOUND_SPECS).map(([id, spec]) => [id, patch(spec)]));

// Offline rendering and diagnostics use exactly the same patches and routing.
export function createBus(audio, destination = audio.destination, { room = bus.room } = {}) {
  return createSoundBus(audio, { ...bus, room }, Math.random, { gainPlacement: 'input', destination });
}

export const playSpec = (spec, audio, output, options) => playVoice(audio, patch(spec), output, options);

function preferences(options) {
  return {
    enabled: options.on,
    volume: options.volume,
    mode: options.mode,
    tone: TONE_SHELF[options.tone] ?? 0,
    reverb: options.reverb * 0.9,
    room: options.room,
    pitchSpread: options.pitch,
    stereo: options.stereo,
    width: options.width,
    hoverGap: options.gap,
    events: Object.fromEntries(
      Object.entries(options.effects).map(([name, sounds]) => [
        name,
        { voices: sounds, level: options.levels[name] ?? 1 },
      ]),
    ),
  };
}

export function createPlayer(options, { Audio = globalThis.AudioContext, random = Math.random } = {}) {
  const player = createSoundPlayer({
    theme: { bus, voices, events: {} },
    bus: { gainPlacement: 'input' },
    maxVolume: 2,
    createContext: () => new Audio(),
    hasBeenActive: () => Boolean(Audio) && (globalThis.navigator?.userActivation?.hasBeenActive ?? true),
    random,
  });
  const configure = (next) => player.configure(preferences(next));
  configure(options);
  return {
    play: player.play,
    preview: player.preview,
    dispose: player.dispose,
    get hoverGap() {
      return player.hoverGap;
    },
    configure,
  };
}
