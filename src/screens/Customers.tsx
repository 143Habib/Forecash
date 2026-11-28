import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { CountUp, Listen, Stamp } from '../components/Memo';
import { customers } from '../data';
import { taka, useLang } from '../i18n';

const REMINDER_BN = 'আসসালামু আলাইকুম। নুপুর বুটিকের ১৬ নভেম্বরের ৳৩৫,০০০ বিলটি এখনো বাকি আছে। সুবিধামতো দু-এক দিনের মধ্যে পরিশোধ করলে কৃতজ্ঞ থাকব। ধন্যবাদ, রহিম গার্মেন্টস।';
const REMINDER_EN = 'Assalamu alaikum. Nupur Boutique’s bill of Tk 35,000 from 16 Nov is still due. I would be grateful if you could pay in the next day or two. Thank you, Rahim Garments.';
const KIND = { ok: 'ok', watch: 'watch', remind: 'due' } as const;

export function Customers() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [open, setOpen] = useState(false);
  const [bnMsg, setBnMsg] = useState(true);
  const close = useRef<HTMLButtonElement>(null);
  const owed = customers.reduce((s, c) => s + c.due, 0);

  useEffect(() => {
    if (!open) return;
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="page">
      <section className="fig">
        <div>
          <span className="fig-label"><Icon name="users" size={20} /> {bn ? 'গ্রাহকদের কাছে মোট বাকি' : 'Customers owe you'}</span>
          <CountUp className="fig-num" value={owed} />
        </div>
        <div className="fig-side">
          <Listen text={{ en: 'Customers owe you eight lakh thirty five thousand taka. Nupur Boutique is twelve days overdue. A polite reminder is ready.', bn: 'গ্রাহকদের কাছে মোট আট লাখ পঁয়ত্রিশ হাজার টাকা বাকি। নুপুর বুটিক বারো দিন দেরি করছে। একটি ভদ্র অনুস্মারক তৈরি আছে।' }} />
          <Stamp kind="due" big land label={bn ? '১ জন দেরিতে' : '1 overdue'} />
        </div>
      </section>

      <section className="block">
        <div className="block-h"><h2><Icon name="tear" /> {bn ? 'বাকির খাতা' : 'Dues book'}</h2><span className="muted small">{bn ? 'নিজের অভ্যাসের চেয়ে দেরি হলে তবেই মনে করানো হয়' : 'A reminder starts only when someone is later than their own habit'}</span></div>
        <div className="tbl-wrap">
          <table className="tbl stack">
            <thead><tr><th>{bn ? 'গ্রাহক' : 'Customer'}</th><th className="num">{bn ? 'বাকি' : 'Owes'}</th><th>{bn ? 'দেওয়ার কথা' : 'Due'}</th><th>{bn ? 'সাধারণত' : 'Usually'}</th><th>{bn ? 'অবস্থা' : 'Status'}</th><th><span className="sr">Action</span></th></tr></thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.name}>
                  <td><b>{c.name}</b></td>
                  <td className="num mono">{taka(c.due, lang)}</td>
                  <td>{c.dueOn}</td>
                  <td className="muted habit">{c.habit}</td>
                  <td><Stamp kind={KIND[c.status as keyof typeof KIND]} label={c.status === 'remind' ? (bn ? '১২ দিন দেরি' : '12 days late') : c.status === 'watch' ? (bn ? '১০ ডিসে আশা' : 'Expect 10 Dec') : undefined} tilt={-3} /></td>
                  <td>{c.status === 'remind' && <button className="btn primary sm" onClick={() => setOpen(true)}><Icon name="send" size={15} /> {bn ? 'মনে করান' : 'Remind'}</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {open && (
        <div className="dialog-wrap" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="dialog sheet plain" role="dialog" aria-modal="true" aria-labelledby="rem-h">
            <div className="row"><h2 id="rem-h">{bn ? 'নুপুর বুটিককে অনুস্মারক' : 'Reminder for Nupur Boutique'}</h2>
              <button ref={close} className="x-btn" onClick={() => setOpen(false)} aria-label={bn ? 'বন্ধ করুন' : 'Close'}><Icon name="x" /></button></div>
            <div className="seg" role="group" aria-label="Message language">
              <button aria-pressed={bnMsg} onClick={() => setBnMsg(true)}>বাংলা</button>
              <button aria-pressed={!bnMsg} onClick={() => setBnMsg(false)}>English</button>
            </div>
            <p className={`bubble${bnMsg ? ' bn' : ''}`}>{bnMsg ? REMINDER_BN : REMINDER_EN}</p>
            <p className="muted small">{bn ? 'ভদ্র ভাষায়, গ্রাহকের ভাষায়। আপনি নিজে পাঠান: Forecash কখনো আপনার হয়ে বার্তা পাঠায় না।' : 'Polite, in the customer’s language. You send it yourself: Forecash never messages customers for you.'}</p>
            <div className="row"><button className="btn primary"><Icon name="send" size={18} /> {bn ? 'হোয়াটসঅ্যাপে পাঠান' : 'Send via WhatsApp'}</button><button className="btn ghost">{bn ? 'SMS পাঠান' : 'Send SMS'}</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
