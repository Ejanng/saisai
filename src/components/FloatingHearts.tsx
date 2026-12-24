import { useMemo } from 'react';

const SYMBOLS = ['💛', '🧡', '💖', '✨', '🎈', '🎉'];

export default function FloatingHearts({ count = 14 }: { count?: number }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        symbol: SYMBOLS[i % SYMBOLS.length],
        left: Math.random() * 100,
        size: 16 + Math.random() * 22,
        duration: 9 + Math.random() * 10,
        delay: -Math.random() * 18,
      })),
    [count],
  );

  return (
    <div className="floaters" aria-hidden>
      {items.map((it) => (
        <span
          key={it.id}
          style={{ left: `${it.left}%`, fontSize: it.size, animationDuration: `${it.duration}s`, animationDelay: `${it.delay}s` }}
        >
          {it.symbol}
        </span>
      ))}
    </div>
  );
}
