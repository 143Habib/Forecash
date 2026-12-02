// Small shared pieces for the feature screens (Ask your books, Bills, Salaries, Activity, Settings, Setup, search palette).
// Static prototype: nothing here talks to a server.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import { useLang } from '../i18n';

export type Bi = { en: string; bn: string };

/* Extra pictograms in the same family as Icon.tsx: 24px grid, 1.9 stroke, round caps. */
const EXTRA: Record<string, string> = {
  search: 'M11 11m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M20 20l-4-4',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  print: 'M7 9V3h10v6M7 17H4v-8h16v8h-3M7 14h10v7H7z',
  phone: 'M7 2h10v20H7zM11 18h2',
  key: 'M8 15m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M11 12l9-9M17 6l3 3M15 8l2 2',
  sliders: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
  receipt: 'M6 3h12v18l-3-2l-3 2l-3-2l-3 2zM9 8h6M9 12h6M9 16h3',
  history: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v5l3 2',
  chat: 'M4 5h16v11H9l-5 4zM8 10.5h.01M12 10.5h.01M16 10.5h.01',
  flag: 'M5 21V4M5 4h12l-2 4l2 4H5',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  download: 'M12 4v11M7 10l5 5l5-5M5 20h14',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  chevron: 'M9 6l6 6l-6 6',
  back: 'M19 12H5M11 6l-6 6l6 6',
  minus: 'M5 12h14',
};

/** Icon that also knows the extra pictograms above; falls back to the shared Icon set. */
export function Ico({ name, size = 20, strokeWidth = 1.9 }: { name: string; size?: number; strokeWidth?: number }) {
  const d = EXTRA[name];
  if (!d) return <Icon name={name} size={size} strokeWidth={strokeWidth} />;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
/** Latin digits to Bangla digits when the screen is in Bangla. */
export function digits(v: string | number, bn: boolean): string {
  const s = String(v);
  return bn ? s.replace(/\d/g, (d) => BN_DIGITS[Number(d)]) : s;
}
/** Bangla digits back to Latin, so typed Bangla numbers can be read. */
export function latin(s: string): string {
  return s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** Accessible on/off switch: a real button with role="switch", a moving knob and a word, never colour alone. */
export function Switch({ on, onChange, label, words }: { on: boolean; onChange: (next: boolean) => void; label: string; words?: [Bi, Bi] }) {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [onW, offW] = words ?? [{ en: 'On', bn: 'চালু' }, { en: 'Off', bn: 'বন্ধ' }];
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="fx-switch" onClick={() => onChange(!on)}>
      <span className="fx-track" aria-hidden="true"><i /></span>
      <span className="fx-sw-word" aria-hidden="true">{on ? (bn ? onW.bn : onW.en) : (bn ? offW.bn : offW.en)}</span>
    </button>
  );
}

/** One settings line: title and help on the left, the control on the right. */
export function SettingRow({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <div className="fx-set">
      <div><b>{title}</b>{desc && <small>{desc}</small>}</div>
      {children}
    </div>
  );
}

/** Shows a short-lived confirmation keyed by the button that asked for it. */
export function useFlash(ms = 3600) {
  const [key, setKey] = useState<string | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const show = (k: string) => {
    setKey(k);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setKey(null), ms);
  };
  return [key, show] as const;
}

/** Inline "Sample only" confirmation for buttons that would need a server. */
export function Sample({ on, text }: { on: boolean; text?: Bi }) {
  const { lang } = useLang();
  if (!on) return null;
  const t = text ?? { en: 'Sample only: nothing was sent or stored.', bn: 'নমুনা মাত্র: কিছুই পাঠানো বা জমা হয়নি।' };
  return <span className="fx-sample" role="status"><Ico name="check" size={15} strokeWidth={2.4} /> {lang === 'bn' ? t.bn : t.en}</span>;
}
