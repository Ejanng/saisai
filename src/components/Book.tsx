import { useLayoutEffect, useRef, useState } from 'react';
import { config } from '../config';

type Props = { image: string; title: string; message: string; signature: string };

// Smallest message font (px) we shrink to before falling back to scrolling.
const MIN_FONT = 13;

export default function Book({ image, title, message, signature }: Props) {
  const [open, setOpen] = useState(false);
  const innerRef = useRef<HTMLDivElement>(null);
  const [showScrollHint, setShowScrollHint] = useState(false);

  // Shrink the message font until the whole message fits on the page.
  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const fit = () => {
      el.style.fontSize = '';
      let size = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollHeight > el.clientHeight && size > MIN_FONT) {
        size -= 0.5;
        el.style.fontSize = `${size}px`;
      }
      setShowScrollHint(el.scrollHeight > el.clientHeight + 2 && el.scrollTop + el.clientHeight < el.scrollHeight - 8);
    };
    fit();
    document.fonts?.ready.then(fit); // handwriting font changes text size once loaded
    const ro = new ResizeObserver(fit);
    ro.observe(el.parentElement!);
    return () => ro.disconnect();
  }, [title, message, signature]);

  const onScroll = () => {
    const el = innerRef.current;
    if (el) setShowScrollHint(el.scrollTop + el.clientHeight < el.scrollHeight - 8);
  };

  return (
    <div className={`book ${open ? 'open' : ''}`}>
      {/* right page: the message (revealed when the cover flips) */}
      <div className="page page-right">
        <div className="page-inner" ref={innerRef} onScroll={onScroll}>
          <h2>{title}</h2>
          {message.split(/\n\s*\n/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          <p className="signature">{signature}</p>
        </div>
        {open && showScrollHint && <div className="scroll-hint">scroll ↓</div>}
      </div>

      {/* the cover: front = cover art, back = left page with her photo */}
      <button
        type="button"
        className="cover"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close the book' : 'Open the book'}
      >
        <div className="cover-front">
          <div className="cover-ribbon" />
          <span className="cover-emoji">🎂</span>
          <h2>{config.bookCoverTitle}</h2>
          <p>{config.bookCoverSubtitle}</p>
        </div>
        <div className="cover-back page-left">
          <div className="photo-frame">
            <img src={image} alt={config.herName} />
            <span className="tape tape-l" />
            <span className="tape tape-r" />
          </div>
          <p className="photo-caption">the birthday girl ✨</p>
        </div>
      </button>
    </div>
  );
}
