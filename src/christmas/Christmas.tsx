import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChristmasContent } from '../../christmas-content';
import { config, type PhotoData } from '../config';
import { now, readClock, useNow } from './clock';
import { useOpened } from './storage';
import Card from './Card';
import Finale from './Finale';
import { Snowman, StreakPet } from './Friends';
import Gifts from './Gifts';
import Music from './Music';
import Snow from './Snow';
import TurnPhone, { useUprightPhone } from './TurnPhone';
import Tree, { ORNAMENTS } from './Tree';
import Village from './Village';
import './christmas.css';

type Open = { kind: 'reason' | 'gift'; index: number } | { kind: 'star' } | null;

export default function Christmas({ token, onExpired }: { token: string; onExpired: () => void }) {
  const [content, setContent] = useState<ChristmasContent | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const expired = useRef(onExpired);
  expired.current = onExpired;

  const load = useCallback(async () => {
    setFailed(false);
    const get = async (url: string) => {
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 401) expired.current();
      if (!res.ok) throw new Error(`${url} ${res.status}`);
      return res.json();
    };
    // Photos are a bonus: if they fail, the rest of the village still opens.
    get('/api/photos').then((d: PhotoData) => setPhotos([...(d.photos ?? []), d.main])).catch(() => {});
    try {
      setContent(await get('/api/christmas'));
    } catch {
      setFailed(true);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const before = document.title;
    document.body.style.background = '#0b1636'; // shows beside the notch on sideways phones
    document.title = `Merry Christmas ${config.herName}`;
    return () => { document.title = before; document.body.style.background = ''; };
  }, []);

  if (!content) {
    return (
      <main className="xmas grid h-dvh place-content-center gap-5 bg-midnight p-6 text-center text-white">
        <p className="font-festive text-4xl">{failed ? 'The snow is blocking the road' : 'Walking to the village…'}</p>
        {failed && <button type="button" onClick={load} className="mx-auto min-h-11 rounded-full bg-candle px-7 font-semibold text-midnight">Try again</button>}
      </main>
    );
  }
  return <Scene content={content} photos={photos} />;
}

/** "api:5.jpeg" and numbers come from the saisai-photos list; other names are files in public/christmas/. */
function findPhoto(photo: string | number, list: string[]): string | undefined {
  if (typeof photo === 'number') return list[photo - 1];
  if (!photo.startsWith('api:')) return `/christmas/${encodeURIComponent(photo)}`;
  const name = photo.slice(4);
  return list.find((url) => decodeURIComponent(new URL(url, location.href).pathname).endsWith(`/${name}`));
}

function Scene({ content, photos }: { content: ChristmasContent; photos: string[] }) {
  const reasons = content.reasons.slice(0, ORNAMENTS.length);
  const time = useNow();
  const clock = readClock(time);
  // Notes and gifts stay shut until the countdown ends.
  const locked = clock.waiting;
  const [nudge, setNudge] = useState(0);
  const [savedLit, light] = useOpened('saisai-xmas-ornaments', reasons.length);
  const [savedGifts, openGift] = useOpened('saisai-xmas-gifts', content.gifts.length);
  const lit = locked ? [] : savedLit;
  const gifts = locked ? [] : savedGifts;
  const [open, setOpen] = useState<Open>(null);
  const [finale, setFinale] = useState<number | null>(null);
  const [burst, setBurst] = useState(0);
  const upright = useUprightPhone();
  const [skipTurn, setSkipTurn] = useState(false);
  const midnightShown = useRef(false);
  const allLit = reasons.length > 0 && lit.length === reasons.length;

  // The real countdown takes over the screen for the last 10 seconds.
  const secondsLeft = Math.ceil((clock.christmas - time) / 1000);
  useEffect(() => {
    if (!clock.waiting || secondsLeft > 10 || midnightShown.current) return;
    midnightShown.current = true;
    setOpen(null);
    setFinale(clock.christmas);
  }, [clock.waiting, clock.christmas, secondsLeft]);

  const celebrate = useCallback(() => setBurst((n) => n + 1), []);
  const close = () => {
    // Closing the last reason reveals the star message.
    if (open?.kind === 'reason' && open.index === lastLit.current) {
      lastLit.current = null;
      celebrate();
      setOpen({ kind: 'star' });
    } else setOpen(null);
  };
  const lastLit = useRef<number | null>(null);
  const tapOrnament = (i: number) => {
    if (locked) return setNudge((n) => n + 1);
    if (!lit.includes(i) && lit.length === reasons.length - 1) lastLit.current = i;
    light(i);
    setOpen({ kind: 'reason', index: i });
  };

  const tapGift = (i: number) => {
    if (locked) return setNudge((n) => n + 1);
    openGift(i);
    setOpen({ kind: 'gift', index: i });
  };

  const night = clock.isNight || finale !== null;
  const gift = open?.kind === 'gift' ? content.gifts[open.index] : null;
  const giftPhoto = gift?.photo === undefined ? undefined : findPhoto(gift.photo, photos);
  const units = [['hours', Math.floor(secondsLeft / 3600)], ['minutes', Math.floor(secondsLeft / 60) % 60], ['seconds', secondsLeft % 60]] as const;

  return (
    <main className="xmas fixed inset-0 overflow-hidden bg-midnight">
      <Village night={night} glowing={allLit} />

      <header className={`absolute inset-x-0 top-[2.5dvh] z-10 px-4 text-center short:right-auto short:left-[2vw] short:w-[31vw] short:px-0 transition-colors duration-1000 ${finale !== null ? 'invisible' : ''} ${night ? 'text-white' : 'text-[#17335c]'}`}>
        <h1 className="font-festive text-[clamp(32px,min(8vw,7dvh),68px)] short:text-[clamp(26px,8.5dvh,34px)] leading-none font-bold">
          {clock.isEve ? `It's Christmas Eve, ${config.herName}` : clock.waiting ? 'Christmas is coming' : `Merry Christmas, ${config.herName}`}
        </h1>
        {clock.waiting && (
          <div className="mt-2 flex justify-center gap-5 short:gap-1" role="timer" aria-label="Time until Christmas">
            {units.map(([name, value]) => (
              <div key={name} className="min-w-14">
                <p className={`text-[clamp(24px,4dvh,40px)] leading-none font-semibold tabular-nums ${night ? 'text-candle' : 'text-berry'}`}>{String(value).padStart(2, '0')}</p>
                <p className="mt-1 text-xs">{name}</p>
              </div>
            ))}
          </div>
        )}
        <p className="mt-2 font-hand text-[clamp(19px,2.8dvh,26px)] leading-tight font-bold">
          {locked ? (clock.isEve ? 'Opens at midnight' : 'Opens on Christmas') : allLit ? 'You lit the whole village. Tap the star.' : `Tap the ornaments (${lit.length} of ${reasons.length})`}
        </p>
      </header>

      <div className="absolute bottom-[19dvh] left-1/2 h-[min(57dvh,118vw)] short:bottom-[6dvh] short:h-[89dvh] -translate-x-1/2">
        <Tree count={reasons.length} lit={lit} locked={locked} onOrnament={tapOrnament} onStar={() => { celebrate(); setOpen({ kind: 'star' }); }} />
      </div>
      <div className="absolute inset-x-0 bottom-[16dvh] mx-auto w-max short:bottom-[2dvh]">
        <Gifts gifts={content.gifts} opened={gifts} locked={locked} onOpen={tapGift} />
      </div>
      <div className="absolute bottom-[2dvh] left-[max(8px,7vw)] sm:bottom-[7dvh] short:bottom-[2dvh]"><StreakPet image={content.petImage} lines={locked ? content.petWaitingLines : content.petLines} nudge={nudge} /></div>
      <div className="absolute right-[max(8px,7vw)] bottom-[2dvh] sm:bottom-[7dvh] short:bottom-[2dvh]"><Snowman lines={content.snowmanLines} /></div>

      {!clock.waiting && finale === null && (
        <button type="button" onClick={() => setFinale(now() + 10_000)} className="absolute bottom-[4dvh] left-1/2 min-h-11 w-max max-w-[38vw] -translate-x-1/2 short:top-[3dvh] short:right-[2vw] short:bottom-auto short:left-auto short:translate-x-0 rounded-full bg-berry px-5 py-2 leading-tight font-semibold text-white shadow-lg transition-colors hover:bg-[#93172a]">
          Replay the countdown
        </button>
      )}

      <Music />
      <Snow burst={burst} />
      {finale !== null && <Finale line={content.finaleLine} endsAt={finale} onZero={celebrate} onClose={() => setFinale(null)} />}

      {upright && !skipTurn && <TurnPhone onSkip={() => setSkipTurn(true)} />}

      {open && (!upright || skipTurn) && (
        <Card key={JSON.stringify(open)} label={open.kind === 'star' ? content.starTitle : gift ? gift.title : `Note ${open.index + 1}`} onClose={close}>
          {open.kind === 'reason' && (
            <>
              <p className="font-semibold text-berry">Note {open.index + 1}</p>
              <p className="mt-3 font-hand text-4xl leading-tight font-bold">{reasons[open.index]}</p>
            </>
          )}
          {open.kind === 'star' && (
            <>
              <h2 className="font-festive text-4xl font-bold text-berry">{content.starTitle}</h2>
              <p className="mt-4 font-hand text-[27px] leading-snug whitespace-pre-line">{content.starMessage}</p>
            </>
          )}
          {gift && (
            <>
              {gift.photo !== undefined && (giftPhoto
                ? <img src={giftPhoto} alt={gift.title} className="mx-auto mb-5 block max-h-[44dvh] max-w-full -rotate-2 rounded-sm border-8 border-white object-contain shadow-lg" />
                : <p className="mb-4 rounded-xl bg-black/5 p-6">This photo couldn't be loaded right now.</p>)}
              <h2 className="font-festive text-4xl font-bold text-berry">{gift.title}</h2>
              <p className="mt-3 font-hand text-[27px] leading-snug whitespace-pre-line">{gift.text}</p>
              {gift.type === 'coupon' && (
                <div className="mt-5 rounded-xl border-2 border-dashed border-pine bg-pine/8 p-4 text-pine">
                  <p className="text-xl font-semibold">{gift.code}</p>
                  <p className="mt-1 text-sm">Screenshot this and send it to me to claim it.</p>
                </div>
              )}
            </>
          )}
        </Card>
      )}
    </main>
  );
}
