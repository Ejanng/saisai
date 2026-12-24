import { useEffect, useState } from 'react';

// Local testing only: open http://localhost:5173/?time=2026-12-24T23:59:40 to pretend it is that time.
// This does nothing on the live site.
const offset = (() => {
  if (!import.meta.env.DEV) return 0;
  const wanted = Date.parse(new URLSearchParams(location.search).get('time') ?? '');
  return Number.isNaN(wanted) ? 0 : wanted - Date.now();
})();

export const now = () => Date.now() + offset;

/** Current time in ms on her device, updated several times a second. */
export function useNow(every = 250): number {
  const [time, setTime] = useState(now);
  useEffect(() => {
    const id = setInterval(() => setTime(now()), every);
    return () => clearInterval(id);
  }, [every]);
  return time;
}

export function readClock(time: number) {
  const d = new Date(time);
  const christmas = new Date(d.getFullYear(), 11, 25).getTime();
  // From 1 Dec until midnight on the 25th we count down; any other time it is simply Christmas.
  const waiting = d.getMonth() === 11 && time < christmas;
  return {
    christmas,
    waiting,
    isEve: waiting && d.getDate() === 24,
    isNight: d.getHours() < 6 || d.getHours() >= 18,
  };
}
