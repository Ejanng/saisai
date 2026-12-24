import { useCallback, useEffect, useState } from 'react';
import { config } from '../config';
import FloatingHearts from './FloatingHearts';
import { chooseSong, primeMusic, stopMusic } from '../music';

export type Unlocked = { token: string; site: 'birthday' | 'christmas' };
type Status = 'idle' | 'checking' | 'wrong' | 'error';

export default function PinGate({ onUnlock }: { onUnlock: (session: Unlocked) => void }) {
  const [digits, setDigits] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  const press = useCallback(
    (d: string) => {
      if (status === 'checking' || status === 'wrong') return;
      if (digits.length === 3) primeMusic(); // must happen inside the tap/keypress
      setStatus('idle');
      setDigits((cur) => (cur.length < 4 ? cur + d : cur));
    },
    [status, digits],
  );

  const back = useCallback(() => {
    if (status === 'checking') return;
    setDigits((cur) => cur.slice(0, -1));
  }, [status]);

  // submit when 4 digits are in
  useEffect(() => {
    if (digits.length !== 4) return;
    let cancelled = false;
    setStatus('checking');
    (async () => {
      try {
        const res = await fetch('/api/verify-pin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin: digits }),
        });
        if (cancelled) return;
        if (res.ok) {
          const session = (await res.json()) as Unlocked;
          chooseSong(session.site);
          onUnlock(session);
          return;
        }
        stopMusic();
        setStatus(res.status === 401 ? 'wrong' : 'error');
      } catch {
        stopMusic();
        if (!cancelled) setStatus('error');
      }
      if (!cancelled) setTimeout(() => { setDigits(''); setStatus((s) => (s === 'wrong' ? 'idle' : s)); }, 700);
    })();
    return () => { cancelled = true; };
  }, [digits, onUnlock]);

  // physical keyboard support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press, back]);

  return (
    <main className="pin-screen">
      <FloatingHearts />
      <div className={`pin-card ${status === 'wrong' ? 'shake' : ''}`}>
        <div className="pin-lock">{status === 'checking' ? '💫' : '🔒'}</div>
        <h1>Hi {config.herName}!</h1>
        <p className="pin-sub">Enter the secret code to open your surprise</p>

        <div className="pin-dots" aria-label={`${digits.length} of 4 digits entered`}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`pin-dot ${i < digits.length ? 'filled' : ''} ${status === 'wrong' ? 'wrong' : ''}`} />
          ))}
        </div>

        <p className={`pin-msg ${status}`}>
          {status === 'wrong' && 'Not quite… try again 🥺'}
          {status === 'error' && 'Something went wrong, try again'}
        </p>

        <div className="pin-pad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} type="button" onClick={() => press(d)}>{d}</button>
          ))}
          <span />
          <button type="button" onClick={() => press('0')}>0</button>
          <button type="button" className="pin-back" onClick={back} aria-label="Delete">⌫</button>
        </div>
      </div>
    </main>
  );
}
