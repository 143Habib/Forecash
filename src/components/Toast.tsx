import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';

// A quiet confirmation for prototype actions: nothing is ever sent or stored.
const EVT = 'fc-toast';

export function toast(msg: string) {
  window.dispatchEvent(new CustomEvent<string>(EVT, { detail: msg }));
}

/** The standard prototype answer in the reader's language. */
export function sampleOnly(bn: boolean, what: 'sent' | 'saved' | 'made' = 'sent') {
  const en = { sent: 'Sample only: nothing was sent', saved: 'Sample only: nothing was saved', made: 'Sample only: nothing was created' }[what];
  const b = { sent: 'শুধু নমুনা: কিছুই পাঠানো হয়নি', saved: 'শুধু নমুনা: কিছুই সংরক্ষণ হয়নি', made: 'শুধু নমুনা: কিছুই তৈরি হয়নি' }[what];
  toast(bn ? b : en);
}

export function Toaster() {
  const [items, setItems] = useState<{ id: number; msg: string }[]>([]);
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
      const msg = (e as CustomEvent<string>).detail;
      setItems((xs) => [...xs.filter((x) => x.msg !== msg).slice(-2), { id, msg }]);
      timers.push(window.setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 3200));
    };
    window.addEventListener(EVT, on);
    return () => { window.removeEventListener(EVT, on); timers.forEach(clearTimeout); };
  }, []);
  return createPortal(
    <div className="toasts app" role="status" aria-live="polite" ref={box} popover="manual">
      {items.map((t) => <p key={t.id} className="toast"><Icon name="check" size={17} strokeWidth={2.4} /> {t.msg}</p>)}
    </div>,
    document.body,
  );
}
