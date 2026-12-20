type Player = { pause(): void; remove(): void; release?(): void };
// Android's remove() unregisters the player without stopping the underlying loop.
export function stopPlayer(player: Player) {
  try {
    player.pause();
  } finally {
    try {
      player.remove();
    } finally {
      player.release?.();
    }
  }
}
export function audioEnabled(p: {
  sound: boolean;
  loaded: boolean;
  foreground: boolean;
}) {
  return p.loaded && p.foreground && p.sound;
}
type EffectPlayer = {
  play(): void;
  pause(): void;
  remove(): void;
  seekTo(seconds: number): Promise<void>;
  shouldCorrectPitch: boolean;
  setPlaybackRate(rate: number): void;
};

export function createEffect(player: EffectPlayer) {
  let started = false;
  let generation = 0;
  return {
    async play(pitch?: number) {
      const request = ++generation;
      // Android reports isLoaded=false after playback ends. Rewind before replay.
      if (started) await player.seekTo(0);
      if (request !== generation) return;
      if (pitch !== undefined) {
        player.shouldCorrectPitch = false;
        player.setPlaybackRate(pitch);
      }
      player.play();
      started = true;
    },
    pause() {
      generation++;
      if (started) player.pause();
    },
    remove() {
      generation++;
      stopPlayer(player);
    },
  };
}
