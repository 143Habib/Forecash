import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../components/Icon';
import { CountUp, Listen, Stamp } from '../components/Memo';
import { sampleOnly, toast } from '../components/Toast';
import { customerOdds, customers, dayDate } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';
import '../extend.css';

const REMINDER_BN = 'আসসালামু আলাইকুম। নুপুর বুটিকের ১৬ নভেম্বরের ৳৩৫,০০০ বিলটি এখনো বাকি আছে। সুবিধামতো দু-এক দিনের মধ্যে পরিশোধ করলে কৃতজ্ঞ থাকব। ধন্যবাদ, রহিম গার্মেন্টস।';
const REMINDER_EN = 'Assalamu alaikum. Nupur Boutique’s bill of Tk 35,000 from 16 Nov is still due. I would be grateful if you could pay in the next day or two. Thank you, Rahim Garments.';
const KIND = { ok: 'ok', watch: 'watch', remind: 'due' } as const;

type Dialog = null | { kind: 'remind' } | { kind: 'pay'; name: string };

export function Customers() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [dlg, setDlg] = useState<Dialog>(null);
  const [bnMsg, setBnMsg] = useState(true);
  const [paid, setPaid] = useState<Record<string, boolean>>({});
  const [bill, setBill] = useState('');
  const close = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const left = (name: string) => customerOdds[name].bills.filter((b) => !paid[b.id]).reduce((s, b) => s + b.amount, 0);
  const owed = customers.reduce((s, c) => s + left(c.name), 0);
  const day = (d: number) => fmtDate(dayDate(d), lang, { day: 'numeric', month: 'short' });
  const open = dlg !== null;

  useEffect(() => {
    if (!open) return;
    close.current?.focus();
    const back = opener.current;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDlg(null); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; back?.focus(); };
  }, [open]);

  const startPay = (name: string, el: HTMLButtonElement) => {
    opener.current = el;
    setBill(customerOdds[name].bills.find((b) => !paid[b.id])?.id ?? '');
    setDlg({ kind: 'pay', name });
  };
  const confirm = () => {
    if (!bill) return;
    setPaid((p) => ({ ...p, [bill]: true }));
    setDlg(null);
    toast(bn ? 'পরিশোধ চিহ্নিত · শুধু নমুনা: কিছুই সংরক্ষণ হয়নি' : 'Marked paid · sample only: nothing was saved');
  };
  const payFor = dlg?.kind === 'pay' ? customers.find((c) => c.name === dlg.name)! : null;

  return (
    <div className="page">
      <section className="fig">
        <div>
          <span className="fig-label"><Icon name="users" size={20} /> {bn ? 'গ্রাহকদের কাছে মোট বাকি' : 'Customers owe you'}</span>
          <CountUp className="fig-num" value={owed} />
        </div>
        <div className="fig-side">
          <Listen text={{ en: 'Customers owe you eight lakh thirty five thousand taka. Nupur Boutique is twelve days overdue. A polite reminder is ready.', bn: 'গ্রাহকদের কাছে মোট আট লাখ পঁয়ত্রিশ হাজার টাকা বাকি। নুপুর বুটিক বারো দিন দেরি করছে। একটি ভদ্র অনুস্মারক তৈরি আছে।' }} />
          {left('Nupur Boutique') > 0
            ? <Stamp kind="due" land label={bn ? '১ জন দেরিতে' : '1 overdue'} />
            : <Stamp kind="ok" land label={bn ? 'কেউ দেরিতে নেই' : 'None overdue'} />}
        </div>
      </section>

      <section className="block">
        <div className="block-h"><h2><Icon name="tear" /> {bn ? 'বাকির খাতা' : 'Dues book'}</h2><span className="muted small">{bn ? 'নিজের অভ্যাসের চেয়ে দেরি হলে তবেই মনে করানো হয়' : 'A reminder starts only when someone is later than their own habit'}</span></div>
        <div className="tbl-wrap">
          <table className="tbl stack xt-cust">
            <thead><tr><th>{bn ? 'গ্রাহক' : 'Customer'}</th><th className="num">{bn ? 'বাকি' : 'Owes'}</th><th>{bn ? 'দেওয়ার কথা' : 'Due'}</th><th>{bn ? 'সাধারণত' : 'Usually'}</th><th>{bn ? 'পুরো টাকা পাওয়ার সম্ভাবনা' : 'Chance of full payment'}</th><th>{bn ? 'অবস্থা' : 'Status'}</th><th><span className="sr">{bn ? 'কাজ' : 'Action'}</span></th></tr></thead>
            <tbody>
              {customers.map((c) => {
                const o = customerOdds[c.name];
                const rest = left(c.name);
                const nPaid = o.bills.filter((b) => paid[b.id]).length;
                const allPaid = rest === 0;
                return (
                  <tr key={c.name}>
                    <td><b>{bn ? c.nameBn : c.name}</b></td>
                    <td className="num mono">{taka(rest, lang)}</td>
                    <td>{day(c.dueDay)}</td>
                    <td className="muted habit">{bn ? c.habitBn : c.habit}</td>
                    <td className="chance">
                      {allPaid ? <span className="muted small">—</span>
                        : o.chance === null
                          ? <span className="muted small">{bn ? 'নতুন গ্রাহক · আগের বিল নেই' : 'New customer · no past bills yet'}</span>
                          : (
                            <span className="xt-chance">
                              <span className={`xt-meter${o.chance < 75 ? ' warn' : ''}`} style={{ '--v': o.chance } as CSSProperties} aria-hidden="true"><i /></span>
                              <b>{digits(`${o.chance}%`, lang)}</b>
                              <small>{bn ? `আনুমানিক ${day(o.byDay)} · আগের ${digits(o.basis, lang)}টি বিল থেকে` : `by ${day(o.byDay)} · from ${o.basis} past bills`}</small>
                            </span>
                          )}
                    </td>
                    <td>
                      {allPaid
                        ? <Stamp kind="paid" land label={bn ? 'পরিশোধ' : 'Paid'} />
                        : <Stamp kind={KIND[c.status as keyof typeof KIND]} label={c.status === 'remind' ? (bn ? '১২ দিন দেরি' : '12 days late') : c.status === 'watch' && c.expectDay !== null ? (bn ? `আশা ${day(c.expectDay)}` : `Expect ${day(c.expectDay)}`) : undefined} />}
                      {nPaid > 0 && !allPaid && <small className="muted" style={{ display: 'block' }}>{bn ? `${digits(nPaid, lang)}টি বিল পরিশোধ` : `${nPaid} bill paid`}</small>}
                    </td>
                    <td>
                      {!allPaid && (
                        <span className="xt-act xt-act-row">
                          {c.status === 'remind' && <button className="btn primary sm" onClick={(e) => { opener.current = e.currentTarget; setDlg({ kind: 'remind' }); }}><Icon name="send" size={15} /> {bn ? 'মনে করান' : 'Remind'}</button>}
                          <button className="btn ghost sm" onClick={(e) => startPay(c.name, e.currentTarget)}><Icon name="check" size={15} /> {bn ? 'টাকা পেয়েছি' : 'Confirm payment'}</button>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="xt-note"><Icon name="spark" size={16} /> {bn ? 'সম্ভাবনা হিসাব হয় গ্রাহকের আগের পরিশোধ করা বিল থেকে। এটি অনুমান, নিশ্চয়তা নয়।' : 'The chance comes from each customer’s past paid bills. It is an estimate, not a promise.'}</p>
      </section>

      {/* The dialog lives on <body> so nothing in the app frame can sit above it or trap it. */}
      {dlg?.kind === 'remind' && createPortal(
        <div className="dialog-wrap" onClick={(e) => { if (e.target === e.currentTarget) setDlg(null); }}>
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="rem-h">
            <div className="row"><h2 id="rem-h">{bn ? 'নুপুর বুটিককে অনুস্মারক' : 'Reminder for Nupur Boutique'}</h2>
              <button ref={close} className="x-btn" onClick={() => setDlg(null)} aria-label={bn ? 'বন্ধ করুন' : 'Close'}><Icon name="x" /></button></div>
            <div className="seg" role="group" aria-label={bn ? 'বার্তার ভাষা' : 'Message language'}>
              <button aria-pressed={bnMsg} onClick={() => setBnMsg(true)}>বাংলা</button>
              <button aria-pressed={!bnMsg} onClick={() => setBnMsg(false)}>English</button>
            </div>
            <p className={`bubble${bnMsg ? ' bn' : ''}`} lang={bnMsg ? 'bn' : 'en'}>{bnMsg ? REMINDER_BN : REMINDER_EN}</p>
            <p className="muted small">{bn ? 'ভদ্র ভাষায়, গ্রাহকের ভাষায়। আপনি নিজে পাঠান: Forecash কখনো আপনার হয়ে বার্তা পাঠায় না।' : 'Polite, in the customer’s language. You send it yourself: Forecash never messages customers for you.'}</p>
            <div className="row">
              <button className="btn primary" onClick={() => sampleOnly(bn)}><Icon name="send" size={18} /> {bn ? 'হোয়াটসঅ্যাপে পাঠান' : 'Send via WhatsApp'}</button>
              <button className="btn ghost" onClick={() => sampleOnly(bn)}>{bn ? 'SMS পাঠান' : 'Send SMS'}</button>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {payFor && createPortal(
        <div className="dialog-wrap" onClick={(e) => { if (e.target === e.currentTarget) setDlg(null); }}>
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="pay-h">
            <div className="row"><h2 id="pay-h">{bn ? `${payFor.nameBn}: টাকা পেয়েছেন?` : `Payment from ${payFor.name}`}</h2>
              <button ref={close} className="x-btn" onClick={() => setDlg(null)} aria-label={bn ? 'বন্ধ করুন' : 'Close'}><Icon name="x" /></button></div>
            <p className="muted">{bn ? 'কোন বিলের টাকা পেয়েছেন, বাছুন।' : 'Which bill does this payment settle?'}</p>
            <div role="radiogroup" aria-label={bn ? 'বিল' : 'Bill'}>
              {customerOdds[payFor.name].bills.filter((b) => !paid[b.id]).map((b) => (
                <label key={b.id} className={`xt-pick${bill === b.id ? '' : ' off'}`}>
                  <input type="radio" name="bill" checked={bill === b.id} onChange={() => setBill(b.id)} />
                  <span className="xt-txt"><b className="mono">{b.id}</b><small>{bn ? `শেষ তারিখ ${day(b.dayOff)}` : `due ${day(b.dayOff)}`}</small></span>
                  <span className="amt">{taka(b.amount, lang)}</span>
                </label>
              ))}
            </div>
            <div className="row">
              <button className="btn primary" disabled={!bill} onClick={confirm}><Icon name="check" size={18} /> {bn ? 'পরিশোধ চিহ্ন দিন' : 'Mark paid'}</button>
              <button className="btn ghost" onClick={() => setDlg(null)}>{bn ? 'বাতিল' : 'Cancel'}</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
