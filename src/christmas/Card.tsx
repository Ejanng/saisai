import { useEffect, useRef, type ReactNode } from 'react';

/** A paper card on top of the scene. Closes with the button, Esc, or a tap outside. */
export default function Card({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(400px,calc(100vw-40px))] short:w-[min(560px,calc(100vw-40px))] overflow-visible bg-transparent backdrop:bg-midnight/65"
    >
      <div className="animate-rise max-h-[82dvh] overflow-y-auto rounded-3xl bg-[#fffaf0] p-7 text-center short:p-5 text-[#3a2430] shadow-2xl">
        {children}
        <button type="button" onClick={onClose} className="mt-6 min-h-11 short:mt-4 rounded-full bg-berry px-8 font-semibold text-white transition-colors hover:bg-[#93172a]">
          Close
        </button>
      </div>
    </dialog>
  );
}
