import type { Gift } from '../../christmas-content';

const WRAP = [['#b3202e', '#ffd27a'], ['#1f7a57', '#fff1cf'], ['#f0b429', '#b3202e'], ['#3a5ba9', '#e8eefc'], ['#8e3b76', '#ffd27a']];

export default function Gifts({ gifts, opened, locked, onOpen }: { gifts: Gift[]; opened: number[]; locked: boolean; onOpen: (i: number) => void }) {
  return (
    <div className="flex items-end justify-center gap-[clamp(4px,1vw,14px)]">
      {gifts.map((gift, i) => {
        const [box, ribbon] = WRAP[i % WRAP.length];
        const open = opened.includes(i);
        return (
          <button key={i} type="button" onClick={() => onOpen(i)} aria-label={locked ? `Gift ${i + 1}, locked until Christmas` : `${open ? 'Open again' : 'Open gift'}: ${gift.title}`} className="w-[clamp(34px,min(12vw,10.5dvh),82px)] short:w-[clamp(40px,12dvh,50px)] rounded-lg transition-transform hover:-translate-y-1.5">
            <svg viewBox="0 0 80 84" className="block w-full overflow-visible" aria-hidden>
              <rect x="8" y="34" width="64" height="48" rx="4" fill={box} />
              <rect x="34" y="34" width="12" height="48" fill={ribbon} />
              <rect x="8" y="34" width="64" height="8" fill="#000" opacity="0.15" />
              <g className="transition-transform duration-500" style={{ transformBox: 'view-box', transformOrigin: '76px 34px', transform: open ? 'translateY(-6px) rotate(24deg)' : 'none' }}>
                <rect x="3" y="20" width="74" height="17" rx="4" fill={box} />
                <rect x="34" y="20" width="12" height="17" fill={ribbon} />
                <path d="M40 20 C16 18 18 0 30 5 C37 8 40 20 40 20 C40 20 43 8 50 5 C62 0 64 18 40 20Z" fill={ribbon} stroke={box} strokeWidth="2" />
              </g>
              {locked && (
                <g>
                  <path d="M32 56 v-6 a8 8 0 0 1 16 0 v6" fill="none" stroke="#fff" strokeWidth="4.5" />
                  <rect x="27" y="54" width="26" height="20" rx="4" fill="#fff" />
                  <circle cx="40" cy="64" r="3.5" fill="#27304f" />
                </g>
              )}
            </svg>
          </button>
        );
      })}
    </div>
  );
}
