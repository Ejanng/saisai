const MAX_ON_ROPE = 7;

// rope is a quadratic curve from (0,20) via control (50%,140) to (100%,20) in a 150px tall box
const ropeY = (t: number) => 20 + 240 * t * (1 - t);

export default function PhotoRope({ photos }: { photos: string[] }) {
  const shown = photos.slice(0, MAX_ON_ROPE);
  const n = shown.length;

  return (
    <div className="rope-wrap" aria-hidden={n === 0}>
      <svg className="rope" viewBox="0 0 1000 150" preserveAspectRatio="none">
        <path d="M0 20 Q500 140 1000 20" />
      </svg>
      <svg className="flags" viewBox="0 0 1000 150" preserveAspectRatio="none">
        {Array.from({ length: 24 }, (_, i) => {
          const t = (i + 0.5) / 24;
          const x = t * 1000;
          const y = ropeY(t);
          const colors = ['#ff7aa2', '#ffd23f', '#7bd389', '#6a8dff', '#ff9f45'];
          return <path key={i} d={`M${x - 12} ${y} L${x + 12} ${y} L${x} ${y + 26} Z`} fill={colors[i % colors.length]} opacity="0.85" />;
        })}
      </svg>
      {shown.map((src, i) => {
        const t = (i + 1) / (n + 1);
        return (
          <figure
            key={src + i}
            className="hanging"
            style={{
              left: `${t * 100}%`,
              top: ropeY(t) - 6,
              ['--tilt' as string]: `${i % 2 ? 4 : -4}deg`,
              animationDelay: `${-i * 0.7}s`,
            }}
          >
            <span className="pin" />
            <img src={src} alt="" loading="lazy" />
          </figure>
        );
      })}
    </div>
  );
}
