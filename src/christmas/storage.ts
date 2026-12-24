import { useCallback, useState } from 'react';

/** Remembers which items were opened, on this device. */
export function useOpened(key: string, count: number): [number[], (i: number) => void] {
  const [opened, setOpened] = useState<number[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      return Array.isArray(saved) ? saved.filter((i) => Number.isInteger(i) && i >= 0) : [];
    } catch {
      return [];
    }
  });
  const open = useCallback((i: number) => {
    setOpened((cur) => {
      if (cur.includes(i)) return cur;
      const next = [...cur, i];
      try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* private mode */ }
      return next;
    });
  }, [key]);
  return [opened.filter((i) => i < count), open];
}
