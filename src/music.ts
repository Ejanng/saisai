// Background music. Browsers only allow audio to start from a tap or key press,
// so the PIN screen "primes" it (muted) on the 4th digit, and the birthday page
// unmutes it once the PIN is accepted.
let audio: HTMLAudioElement | null = null;
let song: 'birthday' | 'christmas' = 'birthday';

function getAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio(`/music/${song}.mp3`);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.6;
  }
  return audio;
}

/** Switch songs. Keeps the same player, so the tap that unlocked sound still counts. */
export function chooseSong(next: typeof song): void {
  if (next === song) return;
  song = next;
  if (!audio) return;
  audio.pause();
  audio.src = `/music/${song}.mp3`;
}

/** True when the song file isn't there or can't be played. */
export function isMissing(): boolean {
  return getAudio().error !== null;
}

/** Call from inside a tap/keypress handler: starts playback silently. */
export function primeMusic(): void {
  const a = getAudio();
  a.muted = true;
  a.play().catch(() => {});
}

/** Stop and rewind (e.g. after a wrong PIN). */
export function stopMusic(): void {
  const a = getAudio();
  a.pause();
  a.currentTime = 0;
}

/** Unmute and play from the start. Resolves false if the browser blocked it. */
export async function startMusic(): Promise<boolean> {
  const a = getAudio();
  a.muted = false;
  a.currentTime = 0;
  try {
    await a.play();
    return true;
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean): void {
  getAudio().muted = muted;
}

export function isPlaying(): boolean {
  const a = getAudio();
  return !a.paused && !a.muted;
}
