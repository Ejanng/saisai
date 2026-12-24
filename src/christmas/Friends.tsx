import { useEffect, useState } from 'react';

function Bubble({ text, side }: { text: string; side: 'left' | 'right' }) {
  return (
    <div key={text} role="status" className={`animate-rise pointer-events-none absolute z-10 w-max max-w-[min(46vw,230px)] short:max-w-[25vw] short:px-3 short:py-1.5 short:text-[clamp(15px,4.6dvh,18px)] rounded-2xl bg-white px-4 py-2 text-center font-hand text-[clamp(18px,2vw,24px)] leading-tight font-bold text-berry shadow-lg ${side === 'left' ? 'bottom-[102%] left-0' : 'right-0 bottom-[114%]'}`}>
      {text}
    </div>
  );
}

/** Tapping shows the next line, then it fades after a few seconds. */
function useLines(lines: string[], greet: boolean, nudge = 0) {
  const [said, setSaid] = useState(greet ? 1 : 0);
  const [talking, setTalking] = useState(greet);
  useEffect(() => {
    if (!talking) return;
    const id = setTimeout(() => setTalking(false), 5000);
    return () => clearTimeout(id);
  }, [talking, said]);
  // Something else on the page can make them speak, such as tapping a locked gift.
  useEffect(() => {
    if (!nudge) return;
    setSaid((n) => n + 1);
    setTalking(true);
  }, [nudge]);
  const text = talking && lines.length ? lines[(said - 1) % lines.length] : null;
  return { text, taps: said, talk: () => { setSaid((n) => n + 1); setTalking(true); } };
}

// pet.png is also cut into two layers, so the arm can swing from the shoulder.
const LAYERED = '/christmas/pet.png';

export function StreakPet({ image, lines, nudge }: { image: string; lines: string[]; nudge: number }) {
  const { text, taps, talk } = useLines(lines, true, nudge);
  const [wavedOn, setWavedOn] = useState(0);
  const wave = () => { setWavedOn(taps + 1); talk(); };
  return (
    <div className="relative w-[min(92px,11.5dvh)] sm:w-[clamp(92px,15vw,200px)] short:w-[min(15vw,25dvh)]">
      {text && <Bubble text={text} side="left" />}
      <button type="button" onClick={wave} aria-label="Say hi to the pet" className="block w-full rounded-3xl">
        <span key={taps} className="animate-hop block">
          {image === LAYERED ? (
            <span className="animate-bobbing relative block">
              <img src="/christmas/pet-arm.png" alt="" className={`absolute inset-0 block w-full ${wavedOn === taps ? 'animate-pet-wave' : ''}`} style={{ transformOrigin: '17.4% 63.6%' }} draggable={false} />
              <img src="/christmas/pet-body.png" alt="Our streak pet" className="relative block w-full" draggable={false} />
            </span>
          ) : (
            <img src={image} alt="Our streak pet" className="animate-bobbing block w-full" draggable={false} />
          )}
        </span>
      </button>
    </div>
  );
}

export function Snowman({ lines }: { lines: string[] }) {
  const { text, taps, talk } = useLines(lines, false);
  return (
    <div className="relative w-[min(88px,11dvh)] sm:w-[clamp(88px,14vw,185px)] short:w-[min(14vw,26dvh)]">
      {text && <Bubble text={text} side="right" />}
      <button type="button" onClick={talk} aria-label="Say hi to the snowman" className="block w-full rounded-3xl">
        <svg key={taps} viewBox="0 0 200 270" className="block w-full overflow-visible" aria-hidden>
          <ellipse cx="100" cy="256" rx="76" ry="10" fill="#1b2a55" opacity="0.18" />
          <path d="M150 150 L186 122 M174 131 l3 -16 M178 128 l15 2" stroke="#6b4530" strokeWidth="6" strokeLinecap="round" fill="none" />
          <g className={taps ? 'animate-wave' : ''} style={{ transformBox: 'view-box', transformOrigin: '52px 150px' }}>
            <path d="M52 150 L14 118 M26 128 l-4 -16 M22 125 l-15 1" stroke="#6b4530" strokeWidth="6" strokeLinecap="round" fill="none" />
          </g>
          <circle cx="100" cy="198" r="58" fill="#fff" stroke="#c9d8f0" strokeWidth="2.5" />
          <path d="M46 218 A58 58 0 0 0 154 218 Q100 250 46 218Z" fill="#c9d8f0" />
          <circle cx="100" cy="92" r="43" fill="#fff" stroke="#c9d8f0" strokeWidth="2.5" />
          {[172, 196, 220].map((y) => <circle key={y} cx="100" cy={y} r="5" fill="#2b2f45" />)}
          <path d="M62 126 Q100 146 138 126 L141 141 Q100 162 59 141Z" fill="#b3202e" />
          <path d="M120 142 l18 -4 l8 42 l-19 4z" fill="#8f1623" />
          <circle cx="84" cy="84" r="5.5" fill="#2b2f45" /><circle cx="116" cy="84" r="5.5" fill="#2b2f45" />
          <circle cx="73" cy="99" r="7" fill="#ff9c9c" opacity="0.55" /><circle cx="127" cy="99" r="7" fill="#ff9c9c" opacity="0.55" />
          <path d="M99 90 L70 99 L100 101Z" fill="#ff8c32" />
          <path d="M84 109 Q100 121 116 109" stroke="#2b2f45" strokeWidth="4" fill="none" strokeLinecap="round" />
          <g className={taps ? 'animate-tip' : ''} style={{ transformBox: 'view-box', transformOrigin: '136px 58px' }}>
            <rect x="68" y="8" width="64" height="46" rx="5" fill="#27304f" />
            <rect x="68" y="38" width="64" height="12" fill="#b3202e" />
            <rect x="52" y="50" width="96" height="11" rx="5.5" fill="#27304f" />
            <path d="M118 42 q8 -10 14 -2 q-4 8 -14 2z" fill="#4fa36c" />
          </g>
        </svg>
      </button>
    </div>
  );
}
