import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';
import { useLang } from '../i18n';

// A quiet confirmation for prototype actions: nothing is ever sent or stored.
const EVT = 'fc-toast';

type Note = { msg: string; undo?: () => void };
export function toast(msg: string, undo?: () => void) {
  window.dispatchEvent(new CustomEvent<Note>(EVT, { detail: { msg, undo } }));
}

/** The standard prototype answer in the reader's language. */
export function sampleOnly(bn: boolean, what: 'sent' | 'saved' | 'made' = 'sent') {
  const en = { sent: 'Sample only: nothing was sent', saved: 'Sample only: nothing was saved', made: 'Sample only: nothing was created' }[what];
  const b = { sent: 'শুধু নমুনা: কিছুই পাঠানো হয়নি', saved: 'শুধু নমুনা: কিছুই সংরক্ষণ হয়নি', made: 'শুধু নমুনা: কিছুই তৈরি হয়নি' }[what];
  toast(bn ? b : en);
}

export function Toaster() {
  const { lang } = useLang();
  const [items, setItems] = useState<(Note & { id: number })[]>([]);
  const box = useRef<HTMLDivElement>(null);
  // A popover sits in the top layer; showing it again lifts it over a sheet that opened later.
  useEffect(() => {
    const el = box.current;
    if (!el?.showPopover) return;
    if (el.matches(':popover-open')) el.hidePopover();
    if (items.length) el.showPopover();
  }, [items]);
  useEffect(() => {
    let n = 0;
    const timers: number[] = [];
    const on = (e: Event) => {
      const id = ++n;
      const { msg, undo } = (e as CustomEvent<Note>).detail;
      setItems((xs) => [...xs.filter((x) => x.msg !== msg).slice(-2), { id, msg, undo }]);
      timers.push(window.setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), undo ? 6000 : 3200));
    };
    window.addEventListener(EVT, on);
    return () => { window.removeEventListener(EVT, on); timers.forEach(clearTimeout); };
  }, []);
  return createPortal(
    <div className="toasts app" role="status" aria-live="polite" ref={box} popover="manual">
      {items.map((t) => <p key={t.id} className="toast"><Icon name="check" size={17} strokeWidth={2.4} /> {t.msg}
        {t.undo && <button onClick={() => { t.undo!(); setItems((xs) => xs.filter((x) => x.id !== t.id)); }}>{lang === 'bn' ? 'ফেরান' : 'Undo'}</button>}</p>)}
    </div>,
    document.body,
  );
}
