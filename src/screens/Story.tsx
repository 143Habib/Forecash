// The month as a short story: one full-screen idea at a time, tap to move on.
import { useEffect, useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { Action } from '../components/Kit';
import { monthlyIn, passport, products } from '../data';
import { digits, taka, useLang } from '../i18n';
import { useLive } from '../live';

const IN = 412_000, OUT = 386_450;

export function Story() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const s = useLive();
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const best = [...products].sort((a, b) => b.sold - a.sold)[0];
  const bars = monthlyIn.map((m) => m.v), top = Math.max(...bars);
  const slides = [
    { k: 'open', t: bn ? 'রহিম গার্মেন্টসের নভেম্বর' : 'November at Rahim Garments', d: bn ? 'এক মিনিটে পুরো মাস।' : 'Your whole month in a minute.', art: <span className="st-coin">৳</span> },
    { k: 'in', t: bn ? `${taka(IN, lang)} এসেছে` : `${taka(IN, lang)} came in`, d: bn ? 'অক্টোবরের চেয়ে ৮% বেশি।' : '8% more than October.', art: <span className="st-bars">{bars.map((b, n) => <i key={n} style={{ '--h': b / top, '--n': n } as CSSProperties} />)}</span> },
    { k: 'best', t: bn ? best.nameBn.replace(/ \(.*/, '') : best.name.replace(/ \(.*/, ''), d: bn ? `সবচেয়ে বেশি বিক্রি: ${digits(best.sold.toLocaleString('en-IN'), lang)} মিটার।` : `Your best seller: ${best.sold.toLocaleString('en-IN')} metres.`, art: <span className="st-roll"><i /><i /><i /></span> },
    { k: 'kept', t: bn ? `${taka(IN - OUT, lang)} রইল` : `${taka(IN - OUT, lang)} stayed with you`, d: bn ? 'সব খরচ দেওয়ার পর।' : 'After every cost was paid.', art: <span className="st-ring" style={{ '--v': (IN - OUT) / IN } as CSSProperties}><b>{digits(Math.round(((IN - OUT) / IN) * 100), lang)}%</b></span> },
    { k: 'time', t: bn ? `${digits(passport.onTime, lang)}% বিল সময়মতো` : `${passport.onTime}% of bills on time`, d: bn ? 'এই অভ্যাসই আপনার পাসপোর্টকে শক্ত করে।' : 'This habit is what makes your passport strong.', art: <span className="st-ring" style={{ '--v': passport.onTime / 100 } as CSSProperties}><Icon name="check" size={64} strokeWidth={2.4} /></span> },
    { k: 'next', t: s.plan ? (bn ? 'সামনের মাসটাও সামলানো' : 'Next month is covered too') : (bn ? 'সামনে একটা খাদ আছে' : 'There is a drop ahead'), d: s.plan ? (bn ? 'পরিকল্পনা A চালু আছে।' : 'Plan A is on.') : (bn ? '৪ ডিসেম্বর। আগে দেখেছেন, তাই পার হওয়া যাবে।' : '4 December. You saw it early, so you can cross it.'), art: <span className={`st-gap${s.plan ? ' ok' : ''}`}><i /><i /><em /></span> },
  ];
  const last = i === slides.length - 1;
  useEffect(() => {
    if (hold || last || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI((x) => x + 1), 4800);
    return () => clearTimeout(t);
  }, [i, hold, last]);
  const move = (n: number) => setI((x) => Math.max(0, Math.min(slides.length - 1, x + n)));
  const sl = slides[i];
  return (
    <div className="page lv">
      <section className={`lv-story st-${sl.k}`} aria-roledescription="carousel" aria-label={bn ? 'মাসের গল্প' : 'Your month'} tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); }}
        onPointerDown={() => setHold(true)} onPointerUp={() => setHold(false)} onPointerLeave={() => setHold(false)}>
        <div className="st-prog" aria-hidden="true">{slides.map((x, n) => <i key={x.k} className={n < i ? 'done' : n === i ? (hold || last ? 'now held' : 'now') : ''} />)}</div>
        <div className="st-slide" key={i} aria-live="polite"><div className="st-art" aria-hidden="true">{sl.art}</div><h2>{sl.t}</h2><p>{sl.d}</p>
          {last && <div className="st-end"><Action href="#/app/radar">{s.plan ? (bn ? 'সামনে দেখুন' : 'Look ahead') : (bn ? 'পার হওয়ার উপায়' : 'See how to cross it')}</Action><Action tone="quiet" onClick={() => setI(0)}>{bn ? 'আবার দেখুন' : 'Play again'}</Action></div>}
        </div>
        <button className="st-tap l" onClick={() => move(-1)} disabled={!i} aria-label={bn ? 'আগেরটা' : 'Back'} />
        {!last && <button className="st-tap r" onClick={() => move(1)} aria-label={bn ? 'পরেরটা' : 'Next'} />}
      </section>
    </div>
  );
}
