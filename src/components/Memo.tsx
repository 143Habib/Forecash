import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { Icon } from './Icon';
import { RESERVE, dayDate } from '../data';
import { taka, useLang } from '../i18n';
import { useTheme } from '../theme';
import { canSpeak, speak } from '../speak';

/* ---------- Rubber stamps: status is a shape + icon + word, never colour alone ---------- */

export type StampKind = 'short' | 'paid' | 'due' | 'saved' | 'best' | 'trap' | 'watch' | 'ok' | 'info' | 'signed';

const STAMPS: Record<StampKind, { en: string; bn: string; icon: string }> = {
  short: { en: 'Short', bn: 'ঘাটতি', icon: 'alert' },
  paid: { en: 'Paid', bn: 'পরিশোধ', icon: 'check' },
  due: { en: 'Due', bn: 'বাকি', icon: 'clock' },
  saved: { en: 'Saved', bn: 'সংরক্ষিত', icon: 'check' },
  best: { en: 'Best', bn: 'সেরা', icon: 'star' },
  trap: { en: 'Trap', bn: 'ফাঁদ', icon: 'x' },
  watch: { en: 'Watch', bn: 'নজরে', icon: 'eye' },
  ok: { en: 'On time', bn: 'সময়মতো', icon: 'check' },
  info: { en: 'Note', bn: 'নোট', icon: 'spark' },
  signed: { en: 'Signed', bn: 'স্বাক্ষরিত', icon: 'shield' },
};

export function Stamp({ kind, label, tilt = -4, land = false, big = false, delay = 0 }:
  { kind: StampKind; label?: string; tilt?: number; land?: boolean; big?: boolean; delay?: number }) {
  const { lang } = useLang();
  const s = STAMPS[kind];
  return (
    <span className={`stamp st-${kind}${land ? ' inked' : ''}${big ? ' big' : ''}`}
      style={{ '--tilt': `${tilt}deg`, '--delay': `${delay}ms`, '--mx': `${(tilt * 37 + (label?.length ?? kind.length) * 13) % 140}px`, '--my': `${(tilt * 23 + kind.length * 29) % 140}px` } as CSSProperties}>
      <Icon name={s.icon} size={big ? 20 : 14} strokeWidth={2.6} />
      <b>{label ?? (lang === 'bn' ? s.bn : s.en)}</b>
    </span>
  );
}

/* ---------- Numbers that count up when they appear (and glide when they change) ---------- */

export function CountUp({ value, className = '', ms = 1100 }: { value: number; className?: string; ms?: number }) {
  const { lang } = useLang();
  const [shown, setShown] = useState(value);
  const from = useRef<number | null>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(value); from.current = value; return; }
    const start = from.current ?? value * 0.6;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - k, 4);
      setShown(start + (value - start) * e);
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); from.current = value; };
  }, [value, ms]);
  return <b className={className} aria-label={taka(value, lang)}><span aria-hidden="true">{taka(Math.round(shown / 50) * 50 === Math.round(value / 50) * 50 ? value : shown, lang)}</span></b>;
}

/* ---------- Small world pieces ---------- */

export function Serial({ n, prefix = 'No.' }: { n: number | string; prefix?: string }) {
  return <span className="serial"><small>{prefix}</small> {typeof n === 'number' ? String(n).padStart(4, '0') : n}</span>;
}

export function Perf({ className = '' }: { className?: string }) {
  return <div className={`perf ${className}`} role="presentation" />;
}

export function ThemeSwitch() {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <button className="chip-btn" onClick={(e) => toggle(e.clientX, e.clientY)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
      <Icon name={dark ? 'sun' : 'moon'} size={18} />
    </button>
  );
}

export function LangSwitch({ wide = false }: { wide?: boolean }) {
  const { lang, setLang } = useLang();
  return (
    <button className={`chip-btn lang-btn${wide ? ' wide' : ''}`} onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
      aria-label={lang === 'en' ? 'বাংলায় দেখুন' : 'Show in English'}>
      {lang === 'en' ? 'বাংলা' : 'EN'}
    </button>
  );
}

/** Reads the screen's key fact aloud: the core aid for owners who do not read comfortably. */
export function Listen({ text, label = true }: { text: { en: string; bn: string }; label?: boolean }) {
  const { lang } = useLang();
  const [on, setOn] = useState(false);
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);
  if (!canSpeak()) return null;
  const click = () => {
    if (on) { stop.current(); return; }
    setOn(true);
    stop.current = speak(text, lang, () => setOn(false));
  };
  return (
    <button className={`listen${on ? ' on' : ''}`} onClick={click} aria-pressed={on}
      aria-label={on ? 'Stop reading' : 'Read this aloud'}>
      <span className="listen-ic"><Icon name={on ? 'stop' : 'speaker'} size={18} /></span>
      {label && <span>{on ? (lang === 'bn' ? 'থামুন' : 'Stop') : (lang === 'bn' ? 'শুনুন' : 'Listen')}</span>}
      {on && <span className="eq" aria-hidden="true"><i /><i /><i /><i /></span>}
    </button>
  );
}

/* ---------- The 30-day strip: each day is a stub; scrub to read any day ---------- */

const fmtDay = (d: number) => dayDate(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

export function DayStrip({ values, start, label = 'Next 30 days of cash' }: { values: number[]; start?: number; label?: string }) {
  const { lang } = useLang();
  const breach = values.findIndex((v) => v < RESERVE);
  const [active, setActive] = useState(start ?? (breach > 0 ? breach : 0));
  const box = useRef<HTMLDivElement>(null);
  const hi = Math.max(...values, RESERVE) * 1.06;
  const lo = Math.min(...values, 0) * 1.12;
  const frac = (v: number) => (v - lo) / (hi - lo);
  const zero = frac(0);
  const v = values[active];
  const below = v < RESERVE;
  const n = values.length;

  useEffect(() => { if (start !== undefined) setActive(start); }, [start]);

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = box.current!.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (n - 1));
    setActive(Math.max(0, Math.min(n - 1, i)));
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, PageUp: 7, PageDown: -7 };
    if (e.key in step) { e.preventDefault(); setActive((a) => Math.max(0, Math.min(n - 1, a + step[e.key]))); }
    if (e.key === 'Home') setActive(0);
    if (e.key === 'End') setActive(n - 1);
  };

  return (
    <div className="strip">
      <div className="strip-read" aria-live="polite">
        <span className="strip-day">{active === 0 ? (lang === 'bn' ? 'আজ' : 'Today') : fmtDay(active)}</span>
        <CountUp className={`strip-val${below ? ' neg' : ''}`} value={v} ms={320} />
        <span className={`strip-state${below ? ' neg' : ' pos'}`}><Icon name={below ? 'alert' : 'check'} size={18} strokeWidth={2.4} /> {below ? (lang === 'bn' ? 'রিজার্ভের নিচে' : 'Below your reserve') : (lang === 'bn' ? 'নিরাপদ' : 'Safe')}</span>
      </div>
      <div className="stubs" ref={box} role="slider" tabIndex={0} aria-label={label}
        aria-valuemin={0} aria-valuemax={n - 1} aria-valuenow={active}
        aria-valuetext={`${fmtDay(active)}: ${taka(v)}${below ? ', below your safety reserve' : ''}`}
        onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); pick(e); }}
        onPointerMove={(e) => { if (e.buttons || e.pointerType === 'mouse') pick(e); }}
        onKeyDown={key}
        style={{ '--res': frac(RESERVE), '--zero': zero, '--n': n } as CSSProperties}>
        <span className="zero-line" aria-hidden="true" />
        <span className="res-line" aria-hidden="true"><em>{lang === 'bn' ? 'রিজার্ভ' : 'Reserve'} {taka(RESERVE, lang)}</em></span>
        {values.map((val, i) => {
          const f = frac(val);
          const bottom = Math.min(f, zero);
          const height = Math.max(Math.abs(f - zero), 0.012);
          return (
            <span key={i} className={`stub${val < RESERVE ? ' neg' : ''}${val < 0 ? ' debt' : ''}${i === active ? ' on' : ''}`}
              style={{ '--b': bottom, '--h': height, '--i': i } as CSSProperties}>
              <i />
              <small>{dayDate(i).getDate()}</small>
            </span>
          );
        })}
        {breach > 0 && (
          <span className="stub-stamp" style={{ '--at': (breach + 0.5) / n } as CSSProperties} aria-hidden="true">
            <Stamp kind="short" land delay={1100} tilt={-8} />
          </span>
        )}
      </div>
    </div>
  );
}
