// The one-minute tour: it walks through the real screens, points at the real thing, and reads each step aloud.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Ico } from './FxBits';
import { useLang } from '../i18n';
import { live } from '../live';
import { speak } from '../speak';

type Stop = { tab: string; at: string; en: string; bn: string; act?: () => void };
export const STOPS: Stop[] = [
  { tab: 'today', at: 'cash', en: 'This is the cash in your hand today.', bn: 'এটা আজ আপনার হাতের টাকা।' },
  { tab: 'today', at: 'days', en: 'Each block is one day ahead. Red means money will run short.', bn: 'সামনের প্রতিটি দিন একটি করে স্তম্ভ। লাল মানে সেদিন টাকা কম পড়বে।' },
  { tab: 'radar', at: 'plan', en: 'It finds a way out before that day comes. You only say yes.', bn: 'সেই দিন আসার আগেই সমাধান খুঁজে দেয়। আপনি শুধু হ্যাঁ বলবেন।' },
  { tab: 'add', at: 'add', en: 'To record something, tap a picture and then the taka notes. No typing.', bn: 'হিসাব রাখতে ছবিতে চাপুন, তারপর টাকার নোটে। কিছু লিখতে হয় না।' },
  { tab: 'counter', at: 'counter', en: 'When someone pays, the phone tells you who, and how much.', bn: 'কেউ টাকা দিলে ফোন বলে দেয়, কে দিল আর কত দিল।', act: () => { live.pay(); } },
  { tab: 'goals', at: 'goals', en: 'Save for Eid or a new machine, a few notes at a time.', bn: 'ঈদ বা নতুন মেশিনের জন্য একটু একটু করে জমান।', act: () => live.save('eid', 500) },
  { tab: 'stock', at: 'stock', en: 'See which shelf empties first, and if you can afford to refill it.', bn: 'কোন মাল আগে ফুরাবে দেখুন, আর কেনার টাকা থাকবে কি না।' },
  { tab: 'research', at: 'research', en: 'It looks at the shops around you and shows how you can earn more.', bn: 'আশপাশের দোকান দেখে জানায়, কীভাবে আপনার আয় বাড়তে পারে।', act: () => document.querySelector<HTMLElement>('.rs-side > .btn')?.click() },
  { tab: 'loans', at: 'loans', en: 'It turns every loan offer into its true yearly cost.', bn: 'প্রতিটি ঋণের আসল খরচ কত, সোজা করে দেখায়।' },
  { tab: 'passport', at: 'passport', en: 'And your own records become a paper the bank can trust.', bn: 'আর আপনার রোজকার হিসাবই হয়ে যায় ব্যাংকের কাছে আপনার পরিচয়।' },
];

const EVT = 'fc-tour';
export const startTour = () => window.dispatchEvent(new Event(EVT));

export function Tour() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const [i, setI] = useState(-1);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [sound, setSound] = useState(true);
  const [play, setPlay] = useState(true);
  const stop = useRef<() => void>(() => {});
  const card = useRef<HTMLDivElement>(null);
  const did = useRef(new Set<number>()); // each stop's small demonstration runs once per tour
  const on = i >= 0, s = on ? STOPS[i] : null;

  useEffect(() => {
    const go = () => { did.current.clear(); setSound(true); setPlay(true); setI(0); };
    const hash = () => { if (/\/tour$/.test(window.location.hash)) { window.history.replaceState(null, '', '#/app/today'); go(); } };
    hash();
    window.addEventListener(EVT, go); window.addEventListener('hashchange', hash);
    return () => { window.removeEventListener(EVT, go); window.removeEventListener('hashchange', hash); };
  }, []);

  const end = useCallback((home = true) => { stop.current(); setI(-1); setBox(null); if (home) window.location.hash = '#/app/today'; }, []);
  const next = useCallback(() => { if (i + 1 < STOPS.length) setI(i + 1); else end(); }, [i, end]);

  // Walk to the screen, wait for the real element, bring it into view and follow it.
  useEffect(() => {
    if (!s) return;
    if (!window.location.hash.startsWith(`#/app/${s.tab}`)) window.location.hash = `#/app/${s.tab}`;
    let raf = 0, tries = 0, moved = false, key = '';
    const tick = () => {
      const el = document.querySelector<HTMLElement>(`[data-tour="${s.at}"]`);
      if (el) {
        if (!moved) { moved = true; const r = el.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, window.scrollY + r.top - Math.max(90, (window.innerHeight * 0.62 - Math.min(r.height, window.innerHeight * 0.5)) / 2)), behavior: 'smooth' }); }
        const r = el.getBoundingClientRect(), pad = 10, b = { x: Math.max(6, r.left - pad), y: Math.max(6, r.top - pad), w: Math.min(window.innerWidth - 12, r.width + pad * 2), h: Math.min(window.innerHeight * 0.6, r.height + pad * 2) };
        const k = `${Math.round(b.x)},${Math.round(b.y)},${Math.round(b.w)},${Math.round(b.h)}`;
        if (k !== key) { key = k; setBox(b); }
      } else if (++tries > 240) setBox(null);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const act = s.act && !did.current.has(i) ? setTimeout(() => { did.current.add(i); s.act!(); }, 1500) : 0;
    card.current?.focus();
    return () => { cancelAnimationFrame(raf); clearTimeout(act); };
  }, [s, i]);

  // Going somewhere else by yourself ends the tour.
  useEffect(() => {
    if (!s) return;
    const away = () => { if (!new RegExp(`^#/app/${s.tab}(/|$)`).test(window.location.hash) && !/\/tour$/.test(window.location.hash)) end(false); };
    window.addEventListener('hashchange', away);
    return () => window.removeEventListener('hashchange', away);
  }, [s, end]);

  // Speak, then move on by itself while it is playing.
  useEffect(() => {
    if (!s) return;
    let timer = 0, over = false;
    const after = (ms: number) => { if (!over && play) timer = window.setTimeout(next, ms); };
    const floor = performance.now() + 3600;
    const wait = setTimeout(() => {
      if (sound) stop.current = speak(s, lang, () => after(Math.max(900, floor - performance.now())));
      else after(4600);
    }, 700);
    return () => { over = true; clearTimeout(wait); clearTimeout(timer); stop.current(); };
  }, [s, sound, play, lang, next]);

  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => { if (document.querySelector('dialog[open]') || (e.target as HTMLElement).closest?.('input, textarea, select, [role="slider"]')) return; if (e.key === 'Escape') end(false); if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') setI((x) => Math.max(0, x - 1)); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [on, next, end]);

  if (!s) return null;
  return createPortal(
    <div className="app tour" style={box ? { '--x': `${box.x}px`, '--y': `${box.y}px`, '--w': `${box.w}px`, '--h': `${box.h}px` } as CSSProperties : undefined}>
      <div className={`tour-hole${box ? '' : ' none'}`} aria-hidden="true" />
      <div className="tour-card" role="dialog" aria-modal="false" aria-label={bn ? 'ট্যুর' : 'Tour'} tabIndex={-1} ref={card}>
        <div className="tour-prog" aria-hidden="true">{STOPS.map((x, n) => <i key={x.at} className={n <= i ? 'on' : ''} />)}</div>
        <p aria-live="polite">{bn ? s.bn : s.en}</p>
        <div className="tour-act">
          <button className="icon-btn" onClick={() => setSound((v) => !v)} aria-pressed={sound} aria-label={sound ? (bn ? 'কণ্ঠ বন্ধ করুন' : 'Mute') : (bn ? 'কণ্ঠ চালু করুন' : 'Unmute')}><Ico name={sound ? 'speaker' : 'x'} size={20} /></button>
          <button className="icon-btn" onClick={() => setPlay((v) => !v)} aria-label={play ? (bn ? 'থামান' : 'Pause') : (bn ? 'চালান' : 'Play')}><Ico name={play ? 'stop' : 'arrow'} size={20} /></button>
          <span className="tour-gap" />
          <button className="btn ghost" onClick={() => end(false)}>{bn ? 'শেষ করুন' : 'Leave'}</button>
          <button className="btn primary" onClick={next}>{i === STOPS.length - 1 ? (bn ? 'শুরু করুন' : 'Start using it') : (bn ? 'পরেরটা' : 'Next')}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
