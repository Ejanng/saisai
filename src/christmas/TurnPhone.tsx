import { useEffect, useState } from 'react';

const UPRIGHT_PHONE = '(orientation: portrait) and (pointer: coarse) and (max-width: 600px)';

/** True while a phone is held upright. Tablets and computers are left alone. */
export function useUprightPhone(): boolean {
  const [upright, setUpright] = useState(() => matchMedia(UPRIGHT_PHONE).matches);
  useEffect(() => {
    const query = matchMedia(UPRIGHT_PHONE);
    const update = () => setUpright(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return upright;
}

/** Covers the page until the phone is sideways. */
export default function TurnPhone({ onSkip }: { onSkip: () => void }) {
  const [stuck, setStuck] = useState(false);

  // Android can turn the page by itself, but only in full screen. iPhones don't allow it.
  const turn = async () => {
    try {
      await document.documentElement.requestFullscreen();
      await (screen.orientation as ScreenOrientation & { lock(to: string): Promise<void> }).lock('landscape');
    } catch {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      setStuck(true);
    }
  };

  return (
    <div role="dialog" aria-label="Turn your phone sideways" className="fixed inset-0 z-[60] grid place-content-center justify-items-center gap-5 bg-midnight p-8 text-center text-white">
      <svg viewBox="0 0 120 120" className="w-36 animate-turn motion-reduce:rotate-90" aria-hidden>
        <rect x="34" y="8" width="52" height="104" rx="10" fill="#24376b" stroke="#ffd27a" strokeWidth="4" />
        <path d="M60 36 L76 62 H68 L80 82 H40 L52 62 H44Z" fill="#1f8058" />
        <path d="M60 27 l2.5 6 6 .5 -4.500 4 1.500 6 -5.500 -3.500 -5.500 3.500 1.500 -6 -4.500 -4 6 -.5z" fill="#ffd23f" />
      </svg>
      <h1 className="font-festive text-[40px] leading-none font-bold">Turn your phone sideways</h1>
      <p className="max-w-72 text-lg">The village is too wide to fit this way.</p>
      {stuck ? (
        <>
          <p className="max-w-72 rounded-2xl bg-white/10 p-4">If it doesn't turn, switch off rotation lock in your phone's quick settings, then turn it again.</p>
          <button type="button" onClick={onSkip} className="min-h-11 px-4 underline underline-offset-4">Continue upright</button>
        </>
      ) : (
        <button type="button" onClick={turn} className="min-h-12 rounded-full bg-candle px-8 font-semibold text-midnight">Turn it for me</button>
      )}
    </div>
  );
}
