import { useEffect, useRef, useState } from 'react';
import { config } from '../config';
import { useNow } from './clock';

/** Full-screen 10...1, then "Merry Christmas". Used at the real midnight and for the replay button. */
export default function Finale({ line, endsAt, onZero, onClose }: { line: string; endsAt: number; onZero: () => void; onClose: () => void }) {
  const left = Math.ceil((endsAt - useNow(100)) / 1000);
  const [celebrated, setCelebrated] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => { button.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (left > 0 || celebrated) return;
    setCelebrated(true);
    onZero();
  }, [left, celebrated, onZero]);

  return (
    <div role="dialog" aria-label="Christmas countdown" className={`fixed inset-0 z-40 grid place-items-center p-6 short:pb-20 text-center text-white transition-colors duration-1000 ${left > 0 ? 'bg-midnight/75' : 'bg-midnight/65'}`}>
      {left > 0 ? (
        <div>
          <p className="font-festive text-[clamp(26px,5vw,44px)] text-candle">Christmas in</p>
          <p key={left} className="animate-tick font-festive text-[clamp(150px,38vw,340px)] leading-none font-bold short:text-[55dvh] motion-reduce:animate-none">{left}</p>
        </div>
      ) : (
        <div className="animate-rise">
          <p className="font-festive text-[clamp(52px,12vw,130px)] leading-[0.95] font-bold text-white short:text-[20dvh] [text-shadow:0_0_36px_rgba(255,210,122,0.9)]">Merry Christmas,<br /><span className="text-candle">{config.herName}</span></p>
          <p className="mt-5 font-hand short:mt-2 text-[clamp(24px,4vw,38px)]">{line}</p>
        </div>
      )}
      <button ref={button} type="button" onClick={onClose} className="absolute bottom-[6dvh] left-1/2 min-h-11 -translate-x-1/2 rounded-full bg-white/90 px-7 font-semibold text-midnight hover:bg-white">
        {left > 0 ? 'Skip' : 'Back to the village'}
      </button>
    </div>
  );
}
