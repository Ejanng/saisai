// The scenery: sky, moon or sun, Santa, hills, cabins and snowy ground.
const scatter = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
const STARS = Array.from({ length: 70 }, (_, i) => ({
  x: scatter(i + 1) * 1600, y: scatter(i + 200) * 430, r: 0.9 + (i % 4) * 0.5, delay: (i % 9) * -0.4,
}));
const PINES = [[60, 640, 1.1], [150, 655, 0.8], [470, 640, 0.9], [560, 655, 0.7], [1050, 655, 0.75], [1130, 640, 1], [1440, 645, 0.85], [1540, 640, 1.2]];
const CABINS = [
  { x: 250, y: 650, s: 1.15, wall: '#8a4a34' },
  { x: 625, y: 648, s: 0.62, wall: '#7a5140' },
  { x: 935, y: 646, s: 0.66, wall: '#94503a' },
  { x: 1240, y: 655, s: 1.2, wall: '#6f4636' },
];
const fade = 'transition-[fill] duration-[2000ms]';

function Cabin({ x, y, s, wall, night, glowing }: (typeof CABINS)[number] & { night: boolean; glowing: boolean }) {
  const pane = night || glowing ? '#ffd27a' : '#b9dcef';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {night && <ellipse cx="60" cy="4" rx="105" ry="24" fill="#ffc861" opacity={glowing ? 0.42 : 0.2} />}
      <rect x="92" y="-112" width="18" height="38" fill="#5d3a30" />
      <rect x="88" y="-117" width="26" height="9" rx="4" fill="#fff" />
      <rect x="6" y="-62" width="108" height="66" fill={wall} />
      <path d="M-8 -58 L60 -112 L128 -58 Z" fill="#5b2f2a" />
      <path d="M-14 -54 Q-10 -66 60 -120 Q130 -66 134 -54 Q124 -48 112 -58 Q100 -52 88 -66 Q74 -60 60 -84 Q46 -60 32 -66 Q20 -52 8 -58 Q-4 -48 -14 -54Z" fill="#fff" />
      <rect x="50" y="-36" width="22" height="40" rx="3" fill="#432621" />
      <circle cx="61" cy="-24" r="6" fill="none" stroke="#4fa36c" strokeWidth="3" />
      {[18, 82].map((wx) => (
        <g key={wx}>
          <rect x={wx} y="-42" width="22" height="22" rx="2" fill={pane} className={fade} />
          <path d={`M${wx + 11} -42 v22 M${wx} -31 h22`} stroke="#432621" strokeWidth="2" />
        </g>
      ))}
      {glowing && [0, 1, 2, 3, 4, 5, 6].map((i) => (
        <circle key={i} cx={8 + i * 17} cy={-52 + (i % 2) * 4} r="4" fill={['#ff6b6b', '#ffd27a', '#7ee0a1'][i % 3]} className="animate-twinkle" style={{ animationDelay: `${-i * 0.4}s` }} />
      ))}
    </g>
  );
}

export default function Village({ night, glowing }: { night: boolean; glowing: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-linear-to-b from-[#6fb6e6] via-[#b5def4] to-[#eef8fd]" />
      <div className={`absolute inset-0 bg-linear-to-b from-midnight via-[#1a2a5a] to-[#4d5f97] transition-opacity duration-[2000ms] ${night ? 'opacity-100' : 'opacity-0'}`} />

      <svg className={`absolute inset-0 size-full transition-opacity duration-[2000ms] ${night ? 'opacity-100' : 'opacity-0'}`} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice">
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" className="animate-twinkle" style={{ animationDelay: `${s.delay}s` }} />
        ))}
      </svg>

      {/* moon / sun */}
      <div className={`absolute right-[7%] top-[20%] sm:top-[15%] short:top-[22%] size-[clamp(52px,9vw,112px)] rounded-full transition-all duration-[2000ms] ${night ? 'bg-[#fff4d2] shadow-[0_0_70px_22px_rgba(255,240,190,0.35)]' : 'bg-[#fffbe6] shadow-[0_0_90px_40px_rgba(255,248,200,0.9)]'}`} />

      {/* Santa flies past now and then */}
      <svg className="animate-sleigh absolute left-0 top-[19%] w-[clamp(150px,20vw,270px)] motion-reduce:hidden" viewBox="0 0 270 80">
        <path d="M62 44 Q150 26 246 34" stroke="#c9a15a" strokeWidth="2" fill="none" />
        {[120, 170, 220].map((x, i) => (
          <g key={x} transform={`translate(${x} ${34 - i * 2})`} stroke="#8d5a3b" fill="#a06a45" strokeLinecap="round">
            <ellipse cx="0" cy="6" rx="15" ry="8" stroke="none" />
            <path d="M-10 11 L-19 23 M-6 12 L-10 26 M8 12 L18 22 M11 9 L24 16" strokeWidth="3.5" fill="none" />
            <path d="M11 2 L20 -11" strokeWidth="6" />
            <ellipse cx="24" cy="-12" rx="7" ry="4.5" stroke="none" />
            <path d="M19 -16 q-6 -7 -3 -14 M18 -22 q-6 0 -8 -5 M22 -16 q0 -8 6 -12" strokeWidth="2" fill="none" />
            {i === 2 && <circle cx="31" cy="-12" r="3" fill="#ff4b4b" stroke="none" />}
          </g>
        ))}
        <circle cx="21" cy="30" r="15" fill="#8a5a34" />
        <path d="M8 34 Q6 60 26 62 L62 62 Q80 60 78 40 Q68 50 54 44 L46 36 Z" fill="#b3202e" />
        <path d="M4 70 L70 70 Q86 68 84 56 M22 62 v8 M58 62 v8" stroke="#ffd27a" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="50" cy="32" r="12" fill="#d92f3c" />
        <circle cx="52" cy="17" r="8" fill="#ffd9bd" />
        <path d="M44 20 Q52 36 61 20 Q52 24 44 20Z" fill="#fff" />
        <path d="M43 14 Q48 0 32 6 Q46 -4 61 13 Z" fill="#d92f3c" />
        <circle cx="32" cy="7" r="3.5" fill="#fff" />
      </svg>

      <svg className="absolute inset-0 size-full" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <path d="M0 560 Q200 440 420 540 T820 510 T1220 530 T1600 470 V900 H0Z" fill={night ? '#5a6da5' : '#cfe6f3'} className={fade} />
        <path d="M0 640 Q260 560 560 625 T1080 620 T1600 600 V900 H0Z" fill={night ? '#8fa2d0' : '#e3f1f9'} className={fade} />
        {PINES.map(([x, y, s]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x="-6" y="-10" width="12" height="18" fill="#54382c" />
            {[0, 34, 66].map((d, i) => (
              <g key={d}>
                <path d={`M0 ${-112 - d * 0.55} L${44 - i * 9} ${-10 - d} H${-44 + i * 9}Z`} fill={night ? '#1d4a48' : '#2f7a5f'} className={fade} />
                <path d={`M0 ${-112 - d * 0.55} L${16 - i * 2} ${-72 - d * 0.7} Q0 ${-82 - d * 0.7} ${-16 + i * 2} ${-72 - d * 0.7}Z`} fill="#fff" opacity="0.9" />
              </g>
            ))}
          </g>
        ))}
        {CABINS.map((c) => <Cabin key={c.x} {...c} night={night} glowing={glowing} />)}
        <path d="M0 690 Q380 630 800 672 T1600 668 V900 H0Z" fill={night ? '#cdd9f2' : '#fbfeff'} className={fade} />
        <path d="M0 790 Q420 730 860 778 T1600 760 V900 H0Z" fill={night ? '#e4ecfb' : '#ffffff'} className={fade} />
        {!night && [90, 340, 610, 760, 1010, 1190, 1480].map((x, i) => (
          <path key={x} d={`M${x} ${735 + (i % 3) * 40} l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 l9 -3z`} fill="#8ecbea" className="animate-twinkle" style={{ animationDelay: `${-i * 0.6}s` }} />
        ))}
      </svg>
    </div>
  );
}
