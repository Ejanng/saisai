import { useEffect, useState } from 'react';
import { chooseSong, isMissing, isPlaying, setMuted, startMusic } from '../music';

/** Plays public/music/christmas.mp3. Without that file the button stays hidden. */
export default function Music() {
  const [state, setState] = useState<'waiting' | 'on' | 'off' | 'missing'>('waiting');

  useEffect(() => {
    let cancelled = false;
    const start = () =>
      startMusic().then((ok) => !cancelled && setState(ok ? 'on' : isMissing() ? 'missing' : 'off'));
    chooseSong('christmas');
    start();

    // After a reload the browser blocks sound until the first tap.
    const onFirstTap = (e: PointerEvent) => {
      const onButton = e.target instanceof Element && e.target.closest('[data-music]');
      if (!onButton && !isPlaying() && !isMissing()) start();
    };
    addEventListener('pointerdown', onFirstTap, { once: true });
    return () => {
      cancelled = true;
      removeEventListener('pointerdown', onFirstTap);
    };
  }, []);

  if (state === 'waiting' || state === 'missing') return null;
  const on = state === 'on';
  const toggle = async () => {
    setMuted(on);
    setState(on ? 'off' : isPlaying() || (await startMusic()) ? 'on' : 'off');
  };

  return (
    <button type="button" data-music onClick={toggle} aria-label={on ? 'Mute music' : 'Play music'} className="absolute top-[30dvh] right-2 z-20 grid size-11 place-items-center rounded-full bg-white/90 text-berry shadow-lg sm:top-auto sm:bottom-3">
      <svg viewBox="0 0 24 24" className="block size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" />
        {!on && <path d="M3 3 L21 21" />}
      </svg>
    </button>
  );
}
