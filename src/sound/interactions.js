import { bindSoundToDocument } from '@link-foundation/ui-sound';
import { createPlayer } from './engine';
import { CUE } from './options';

/** Bind the site's custom cues and chart scans alongside native controls. */
export function startSound(options, { player = createPlayer(options), now } = {}) {
  const binding = bindSoundToDocument(player, { cueEvent: CUE, now });
  return {
    update: player.configure,
    preview: (id) => player.preview(id).length > 0,
    play: player.play,
    stop() {
      binding.dispose();
      void player.dispose();
    },
  };
}
