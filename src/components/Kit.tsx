// The app's shared pieces. Every screen is built from these; styles live in app.css under the same names.
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { Ico } from './FxBits';
import { CountUp, Listen } from './Memo';
import { useBackCloses } from '../back';
import { useLang } from '../i18n';

export type Tone = 'plain' | 'good' | 'bad' | 'warn';

/** True on screens wide enough to lay secondary things open instead of folding them. */
export function useWide(min = 1080): boolean {
  const q = `(min-width: ${min}px)`;
  const [wide, setWide] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setWide(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [q]);
  return wide;
}

/* ---------- The screen's one number, with its voice beside it ---------- */

export function Figure({ label, value, tone = 'plain', say, children, className = '' }: {
  label: ReactNode;
  /** A number is shown as taka and glides when it changes; a string or node is shown as it is. */
  value: number | ReactNode;
  tone?: Tone;
  say?: { en: string; bn: string };
  /** One short status line under the number. */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`figure ${className}`}>
      <div className="figure-main">
        <span className="figure-label">{label}</span>
        {typeof value === 'number' ? <CountUp className={`figure-num tone-${tone}`} value={value} ms={700} /> : <b className={`figure-num tone-${tone}`}>{value}</b>}
        {children && <div className="figure-status">{children}</div>}
      </div>
      {say && <Listen text={say} />}
    </section>
  );
}

/* ---------- Section header: a title, an optional quiet note, an optional control ---------- */

export function SectionHead({ title, note, children, id }: { title: ReactNode; note?: ReactNode; children?: ReactNode; id?: string }) {
  return (
    <div className="sec-head">
      <div><h2 id={id}>{title}</h2>{note && <p>{note}</p>}</div>
      {children && <div className="sec-act">{children}</div>}
    </div>
  );
}

/* ---------- List + row ---------- */

export function List({ children, label, plate = true, className = '' }: { children: ReactNode; label?: string; plate?: boolean; className?: string }) {
  return <ul className={`rows${plate ? ' plate' : ''} ${className}`} aria-label={label}>{children}</ul>;
}

export function Row({ icon, lead, tone = 'plain', title, sub, value, valueTone = 'plain', action, href, onClick, state, style }: {
  icon?: string;
  /** Replaces the icon (an avatar, a checkbox). */
  lead?: ReactNode;
  tone?: Tone;
  title: ReactNode;
  sub?: ReactNode;
  value?: ReactNode;
  valueTone?: Tone;
  /** Buttons or a status; drops under the text on phones. */
  action?: ReactNode;
  href?: string;
  onClick?: () => void;
  state?: 'done' | 'off';
  style?: CSSProperties;
}) {
  const body = (
    <>
      {(lead || icon) && (lead ?? <span className={`row-ic tone-${tone}`}><Ico name={icon!} size={20} /></span>)}
      <span className="row-txt"><b>{title}</b>{sub && <small>{sub}</small>}</span>
      {value !== undefined && <span className={`row-val tone-${valueTone}`}>{value}</span>}
      {(href || onClick) && !action && <Ico name="chevron" size={18} />}
    </>
  );
  return (
    <li className={`row-item${state ? ` is-${state}` : ''}${icon || lead ? '' : ' no-lead'}`} style={style}>
      {href ? <a className="row-in" href={href}>{body}</a> : onClick ? <button type="button" className="row-in" onClick={onClick}>{body}</button> : <div className="row-in">{body}</div>}
      {action && <div className="row-act">{action}</div>}
    </li>
  );
}

/* ---------- Segmented control: the thumb slides, so the change is seen as well as read ---------- */

export function Seg<T extends string | number>({ label, options, value, onChange, small = false }: {
  label: string; options: { id: T; label: ReactNode; icon?: string }[]; value: T; onChange: (id: T) => void; small?: boolean;
}) {
  const at = Math.max(0, options.findIndex((o) => o.id === value));
  return (
    <div className={`segm${small ? ' small' : ''}`} role="group" aria-label={label} style={{ '--n': options.length, '--at': at } as CSSProperties}>
      <i className="segm-thumb" aria-hidden="true" />
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.icon && <Ico name={o.icon} size={18} />}<span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Buttons ---------- */

export function Action({ children, icon, iconEnd, href, onClick, tone = 'primary', size = 'md', block = false, disabled, type = 'button', label, className = '' }: {
  children?: ReactNode; icon?: string; iconEnd?: string; href?: string; onClick?: (e: { currentTarget: HTMLElement }) => void;
  /** primary = the one thing to do next · quiet = everything else · text = smallest · danger = destroys something */
  tone?: 'primary' | 'quiet' | 'text' | 'danger'; size?: 'sm' | 'md' | 'lg'; block?: boolean; disabled?: boolean; type?: 'button' | 'submit'; label?: string; className?: string;
}) {
  const cls = `btn ${tone === 'quiet' ? 'ghost' : tone} ${size === 'md' ? '' : size}${block ? ' block' : ''} ${className}`.replace(/\s+/g, ' ').trim();
  const px = size === 'sm' ? 17 : 19;
  const body = <>{icon && <Ico name={icon} size={px} strokeWidth={2.1} />}{children}{iconEnd && <Ico name={iconEnd} size={px} strokeWidth={2.1} />}</>;
  return href
    ? <a className={cls} href={href} onClick={onClick} aria-label={label}>{body}</a>
    : <button type={type} className={cls} onClick={onClick} disabled={disabled} aria-label={label}>{body}</button>;
}

/** Keeps the main action within thumb reach: sticks above the phone's bottom bar until its own place scrolls into view. */
export function ThumbBar({ children }: { children: ReactNode }) {
  return <div className="thumb-bar">{children}</div>;
}

/* ---------- Sheet: slides up from the bottom on phones, a centred dialog on desktop ---------- */

export function Sheet({ open, onClose, title, note, children, footer, size = 'md' }: {
  open: boolean; onClose: () => void; title: ReactNode; note?: ReactNode; children: ReactNode;
  /** Actions pinned to the bottom of the sheet. */
  footer?: ReactNode;
  size?: 'md' | 'lg';
}) {
  const { lang } = useLang();
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [live, setLive] = useState(open); // keeps the content while it slides away
  const grab = useRef<{ y: number; t: number } | null>(null);
  useBackCloses(open, onClose);

  useEffect(() => {
    const d = ref.current!;
    if (open) { setLive(true); if (!d.open) d.showModal(); return; }
    if (d.open) d.close();
    const t = window.setTimeout(() => setLive(false), 320);
    return () => window.clearTimeout(t);
  }, [open]);

  const down = useCallback((e: PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    grab.current = { y: e.clientY, t: performance.now() };
    e.currentTarget.setPointerCapture(e.pointerId);
    ref.current!.classList.add('is-dragging');
  }, []);
  const move = useCallback((e: PointerEvent<HTMLElement>) => {
    if (grab.current) ref.current!.style.setProperty('--drag', `${Math.max(0, e.clientY - grab.current.y)}px`);
  }, []);
  const up = useCallback((e: PointerEvent<HTMLElement>) => {
    const g = grab.current;
    if (!g) return;
    grab.current = null;
    const dy = e.clientY - g.y;
    ref.current!.classList.remove('is-dragging');
    ref.current!.style.removeProperty('--drag');
    if (dy > 110 || (dy > 30 && dy / (performance.now() - g.t) > 0.6)) onClose();
  }, [onClose]);

  return (
    <dialog ref={ref} className={`app sheet-dlg ${size}`} aria-labelledby={id}
      onCancel={(e) => { if (e.target !== e.currentTarget) return; e.preventDefault(); onClose(); }} onClose={(e) => { if (open && e.target === e.currentTarget) onClose(); }} /* React also hands a sheet the events of one opened on top of it */
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {(open || live) && (
        <div className="sheet-in">
          <header className="sheet-head" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <div><h2 id={id}>{title}</h2>{note && <p>{note}</p>}</div>
            <button type="button" className="icon-btn" onClick={onClose} aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Close'}><Ico name="x" size={20} /></button>
          </header>
          <div className="sheet-body">{children}</div>
          {footer && <footer className="sheet-foot">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

/* ---------- Pictograms for people who do not read: one lit part, the rest a quiet outline ---------- */

const PICTO: Record<string, ReactNode> = {
  sale: <><rect className="pf" x="4" y="11" width="33" height="20" rx="3" /><circle cx="20.500" cy="21" r="5" /><path d="M9 16.500v0M32 25.500v0" /><path className="pl" d="M26 31c0-2.300 3.600-4.100 8-4.100s8 1.800 8 4.100v6.400c0 2.300-3.600 4.100-8 4.100s-8-1.800-8-4.100z" /><path d="M26 31c0 2.300 3.600 4.100 8 4.100s8-1.800 8-4.100M26 34.300c0 2.300 3.600 4.100 8 4.100s8-1.800 8-4.100" /></>,
  rent: <><path className="pf" d="M10 22v19h28V22" /><path className="pl" d="M7 18l3.500-10.500h27L41 18a5.670 5.670 0 0 1-11.330 0a5.670 5.670 0 0 1-11.340 0A5.670 5.670 0 0 1 7 18z" /><path d="M18.330 18l1.500-10.500M29.670 18l-1.500-10.500" /><path d="M26 41V29h7.500v12M15 29h6.500v6.500H15z" /></>,
  transport: <><path className="pf" d="M3.500 12h25v22h-25z" /><path className="pl" d="M28.500 19h8L44 26.500V34H28.500z" /><circle className="ps" cx="12.500" cy="35" r="4.200" /><circle className="ps" cx="35" cy="35" r="4.200" /></>,
  power: <><path className="pf" d="M24 5.500a13 13 0 0 0-7.600 23.500c1.700 1.300 2.600 2.800 2.600 4.700h10c0-1.900.9-3.400 2.600-4.700A13 13 0 0 0 24 5.500z" /><path d="M19.500 37.800h9M21.500 42h5" /><path className="pl" d="M25.800 11.500l-7 9h4.600l-1.600 7.200 7.200-9.300h-4.700z" /></>,
  wages: <><circle className="pf" cx="17" cy="13.500" r="7" /><path className="pf" d="M4.500 40v-3.500a12.500 12.500 0 0 1 12.500-12.500c3 0 5.700 1 7.800 2.800" /><rect className="pl" x="23" y="27.500" width="21" height="13.500" rx="2" /><circle cx="33.500" cy="34.200" r="3" /></>,
  tea: <><path className="pf" d="M13 16.500h22l-2.500 22.300a3 3 0 0 1-3 2.700h-11a3 3 0 0 1-3-2.700z" /><path className="pl" d="M14 25h20l-1.600 13.800a3 3 0 0 1-3 2.700H18.600a3 3 0 0 1-3-2.700z" /><path d="M20 5.500c-2.200 2.600 2.200 4 0 7M28 5.500c-2.200 2.600 2.200 4 0 7" /></>,
};

export function Picto({ name, size = 44 }: { name: string; size?: number }) {
  return <svg className="picto" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">{PICTO[name]}</svg>;
}
