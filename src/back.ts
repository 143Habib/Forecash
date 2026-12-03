// The phone's Back button closes what is open, instead of leaving the screen.
import { useEffect, useId, useRef } from 'react';

const onTop = () => (window.history.state as { sheet?: string } | null)?.sheet;
if (typeof window !== 'undefined') window.addEventListener('popstate', () => { if (onTop() && !document.querySelector('dialog[open]')) window.history.back(); }); // a sheet left behind by a link

export function useBackCloses(open: boolean, onClose: () => void) {
  const id = useId();
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    if (!open) return;
    window.history.pushState({ sheet: id }, '');
    const pop = () => { if (onTop() !== id) close.current(); };
    const timer = window.setTimeout(() => window.addEventListener('popstate', pop), 60); // a sheet that has just closed may still be stepping back
    return () => { window.clearTimeout(timer); window.removeEventListener('popstate', pop); window.setTimeout(() => { if (onTop() === id) window.history.back(); }); };
  }, [open, id]);
}
