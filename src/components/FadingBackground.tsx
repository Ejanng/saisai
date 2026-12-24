import { useState } from 'react';

// Fixed "slots" around the screen; each slot fades a photo in & out, then swaps to the next one.
const SLOTS = [
  { top: '8%', left: '3%', rot: -8 },
  { top: '55%', left: '6%', rot: 6 },
  { top: '30%', left: '78%', rot: 7 },
  { top: '68%', left: '72%', rot: -5 },
  { top: '40%', left: '30%', rot: -3 },
  { top: '15%', left: '55%', rot: 4 },
];
const CYCLE_SECONDS = 9;

export default function FadingBackground({ photos }: { photos: string[] }) {
  const [indexes, setIndexes] = useState(() => SLOTS.map((_, i) => i));
  if (!photos.length) return null;

  return (
    <div className="fade-bg" aria-hidden>
      {SLOTS.map((slot, i) => (
        <img
          key={i}
          src={photos[indexes[i] % photos.length]}
          alt=""
          style={{
            top: slot.top,
            left: slot.left,
            rotate: `${slot.rot}deg`,
            animationDuration: `${CYCLE_SECONDS}s`,
            animationDelay: `${(i * CYCLE_SECONDS) / SLOTS.length}s`,
          }}
          onAnimationIteration={() =>
            setIndexes((cur) => cur.map((v, j) => (j === i ? v + SLOTS.length : v)))
          }
        />
      ))}
    </div>
  );
}
