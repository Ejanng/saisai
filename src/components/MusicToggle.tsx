import { useEffect, useState } from 'react';
import { isPlaying, setMuted, startMusic } from '../music';

export default function MusicToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    startMusic().then((ok) => !cancelled && setOn(ok));

    // If the browser blocked autoplay (e.g. after a page reload), start on the first tap anywhere.
    const onFirstTap = () => {
      if (!isPlaying()) startMusic().then((ok) => !cancelled && setOn(ok));
    };
    window.addEventListener('pointerdown', onFirstTap, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('pointerdown', onFirstTap);
    };
  }, []);

  const toggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (on) {
      setMuted(true);
      setOn(false);
    } else {
      setMuted(false);
      setOn(isPlaying() || (await startMusic()));
    }
  };

  return (
    <button type="button" className={`music-toggle ${on ? 'on' : ''}`} onClick={toggle} aria-label={on ? 'Mute music' : 'Play music'}>
      {on ? '🔊' : '🔇'}
      {on && <span className="music-bars" aria-hidden><i /><i /><i /></span>}
    </button>
  );
}
