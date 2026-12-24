import { useEffect, useState } from 'react';
import { config, type PhotoData } from '../config';
import Book from './Book';
import PhotoRope from './PhotoRope';
import FadingBackground from './FadingBackground';
import Pet from './Pet';
import FloatingHearts from './FloatingHearts';
import MusicToggle from './MusicToggle';

export default function Birthday({ token, onExpired }: { token: string; onExpired: () => void }) {
  const [data, setData] = useState<PhotoData | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/photos', { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (res.status === 401) return onExpired();
        const json = (await res.json()) as PhotoData;
        if (!cancelled) setData(json);
      })
      .catch(() => !cancelled && setData({ main: '/placeholders/main.svg', photos: [] }));
    return () => { cancelled = true; };
  }, [token, onExpired]);

  if (!data) {
    return (
      <main className="loading">
        <div className="loading-cake">🎂</div>
        <p>Getting your surprise ready…</p>
      </main>
    );
  }

  return (
    <main className="birthday">
      <FadingBackground photos={data.photos} />
      <FloatingHearts count={10} />
      <PhotoRope photos={data.photos} />
      <section className="book-area">
        <Book
          image={data.main}
          title={config.messageTitle}
          message={data.message ?? config.message}
          signature={config.signature}
        />
      </section>
      <Pet greeting={config.petGreeting} />
      <MusicToggle />
    </main>
  );
}
