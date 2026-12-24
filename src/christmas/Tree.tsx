// The big tree. Every ornament hides a note; opening it lights the bulbs around it.
export const ORNAMENTS: [number, number][] = [
  [180, 150], [225, 205], [150, 262], [245, 275], [120, 365], [200, 345], [285, 380], [170, 420],
  [250, 425], [70, 415], [325, 418], [165, 205],
];
const COLORS = ['#e5383b', '#ffb703', '#4ea8de', '#f28482'];
const BULBS = ([[146, 50], [198, 48], [246, 76], [286, 98], [330, 80], [372, 112], [414, 140]] as const).flatMap(([y, half], row) => {
  const n = 3 + row;
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = (i / n) * 2 - 1;
    return { x: 200 + u * half, y: y + 14 * (1 - u * u), color: ['#ffe08a', '#ff8a8a', '#9be8b8', '#a9d7ff'][(i + row) % 4] };
  });
});
const TIERS = [
  'M200 210 L360 425 Q340 448 315 436 Q290 462 260 448 Q230 472 200 454 Q170 472 140 448 Q110 462 85 436 Q60 448 40 425Z',
  'M200 120 L315 290 Q298 308 276 298 Q240 324 200 308 Q160 324 124 298 Q102 308 85 290Z',
  'M200 55 L275 175 Q260 190 242 182 Q200 204 158 182 Q140 190 125 175Z',
];
const SNOW = [
  'M40 425 Q60 448 85 436 Q110 462 140 448 Q170 472 200 454 Q230 472 260 448 Q290 462 315 436 Q340 448 360 425',
  'M85 290 Q102 308 124 298 Q160 324 200 308 Q240 324 276 298 Q298 308 315 290',
  'M125 175 Q140 190 158 182 Q200 204 242 182 Q260 190 275 175',
];

type Props = { count: number; lit: number[]; locked: boolean; onOrnament: (i: number) => void; onStar: () => void };

export default function Tree({ count, lit, locked, onOrnament, onStar }: Props) {
  const spots = ORNAMENTS.slice(0, count);
  const done = lit.length === count;
  const nearest = (x: number, y: number) =>
    spots.reduce((best, [ox, oy], i) => (Math.hypot(ox - x, oy - y) < Math.hypot(spots[best][0] - x, spots[best][1] - y) ? i : best), 0);

  return (
    <div className="relative aspect-[400/520] h-full">
      <div className={`absolute inset-[6%] rounded-full bg-candle blur-3xl transition-opacity duration-1000`} style={{ opacity: (lit.length / count) * 0.4 }} />
      <svg viewBox="0 0 400 520" className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <ellipse cx="200" cy="504" rx="130" ry="14" fill="#1b2a55" opacity="0.18" />
        <path d="M178 440 h44 l8 66 h-60z" fill="#6b4530" />
        {TIERS.map((d, i) => (
          <g key={d}>
            <path d={d} fill="#123f37" />
            <path d={d} fill="#1f8058" className="transition-opacity duration-1000" style={{ opacity: 0.25 + (lit.length / count) * 0.75 }} />
            <path d={SNOW[i]} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
        {BULBS.map((b, i) => {
          const on = lit.includes(nearest(b.x, b.y));
          return (
            <g key={i}>
              {on && <circle cx={b.x} cy={b.y} r="10" fill={b.color} opacity="0.35" />}
              <circle cx={b.x} cy={b.y} r="4" fill={on ? b.color : '#0c2b28'} className={on ? 'animate-twinkle' : ''} style={{ animationDelay: `${(i % 7) * -0.5}s` }} />
            </g>
          );
        })}
      </svg>

      <button
        type="button"
        disabled={!done}
        onClick={onStar}
        aria-label={done ? 'Read the star message' : 'The star lights up when every ornament is lit'}
        className="absolute left-1/2 top-[8%] w-[21%] -translate-x-1/2 -translate-y-1/2 disabled:cursor-default"
      >
        <svg viewBox="0 0 100 100" className={`block overflow-visible transition-[filter] duration-1000 ${done ? 'animate-invite drop-shadow-[0_0_18px_#ffd27a]' : ''}`} aria-hidden>
          <path d="M50 4 L63 36 L97 38 L71 60 L80 94 L50 75 L20 94 L29 60 L3 38 L37 36Z" fill={done ? '#ffd23f' : '#8c93a8'} stroke={done ? '#fff3c4' : '#b6bccd'} strokeWidth="4" strokeLinejoin="round" className="transition-[fill] duration-1000" />
        </svg>
      </button>

      {spots.map(([x, y], i) => {
        const on = lit.includes(i);
        return (
          <button
            key={i}
            type="button"
            onClick={() => onOrnament(i)}
            aria-label={locked ? `Ornament ${i + 1}, locked until Christmas` : on ? `Read note ${i + 1} again` : `Open ornament ${i + 1}`}
            className="absolute aspect-square w-[12.5%] short:after:absolute short:after:-inset-1.5 short:after:rounded-full short:after:content-[''] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform hover:scale-110"
            style={{ left: `${x / 4}%`, top: `${y / 5.2}%` }}
          >
            <svg viewBox="0 0 50 50" className={`block size-full overflow-visible ${on ? 'drop-shadow-[0_0_8px_rgba(255,210,122,0.95)]' : locked ? '' : 'animate-invite'}`} style={{ animationDelay: `${i * -0.35}s` }} aria-hidden>
              <rect x="20" y="3" width="10" height="8" rx="2" fill="#e9c46a" />
              <circle cx="25" cy="28" r="18" fill={COLORS[i % 4]} />
              <path d="M8 24 Q25 33 42 24 L43 30 Q25 40 7 30Z" fill="#fff" opacity="0.55" />
              <ellipse cx="18" cy="20" rx="4.5" ry="3" fill="#fff" opacity="0.8" transform="rotate(-35 18 20)" />
              {on && <path d="M25 38 C11 28 17 19 25 26 C33 19 39 28 25 38Z" fill="#fff" />}
            </svg>
          </button>
        );
      })}
    </div>
  );
}
