import { printPage } from '../phone';
import { useEffect, useState } from 'react';
import { Stamp } from '../components/Memo';
import { Fold } from '../components/Simple';
import { Action, Figure, SectionHead, Seg } from '../components/Kit';
import { Ico, Sample, SettingRow, Switch, digits, useFlash, type Bi } from '../components/FxBits';
import { dayDate } from '../data';
import { fmtDate, taka, useLang } from '../i18n';

/* Supplier bills (money you owe) with a two-person approval step. Static sample: nothing is ever paid from here. */

type Status = 'open' | 'pending' | 'approved' | 'rejected' | 'removed';
type Bill = { day: number; id: string; supplier: string; supplierBn: string; what: Bi; amount: number; due: Bi; overdue: boolean; icon: string; dupOf?: string; status: Status };

const START: Bill[] = [
  { id: 'b1', day: 6, supplier: 'Karim Textile', supplierBn: 'করিম টেক্সটাইল', what: { en: 'Fabric bill · delivered 20 Nov', bn: 'কাপড়ের বিল · ২০ নভে ডেলিভারি' }, amount: 420_000, due: { en: 'Fri 4 Dec', bn: 'শুক্র ৪ ডিসে' }, overdue: false, icon: 'shop', status: 'open' },
  { id: 'b2', day: -1, supplier: 'Electricity', supplierBn: 'বিদ্যুৎ বিল', what: { en: 'November meter bill', bn: 'নভেম্বরের মিটার বিল' }, amount: 1_850, due: { en: 'Fri 27 Nov', bn: 'শুক্র ২৭ নভে' }, overdue: true, icon: 'bolt', status: 'pending' },
  { id: 'b3', day: 10, supplier: 'Shop rent', supplierBn: 'দোকান ভাড়া', what: { en: 'December rent · landlord', bn: 'ডিসেম্বরের ভাড়া · বাড়িওয়ালা' }, amount: 35_000, due: { en: 'Tue 8 Dec', bn: 'মঙ্গল ৮ ডিসে' }, overdue: false, icon: 'today', status: 'open' },
  { id: 'b4', day: 2, supplier: 'Sadar Transport', supplierBn: 'সদর ট্রান্সপোর্ট', what: { en: 'Delivery to Dhaka · bill photo 26 Nov', bn: 'ঢাকায় ডেলিভারি · বিলের ছবি ২৬ নভে' }, amount: 3_200, due: { en: 'Mon 30 Nov', bn: 'সোম ৩০ নভে' }, overdue: false, icon: 'truck', status: 'open' },
  { id: 'b5', day: 2, supplier: 'Sadar Transport', supplierBn: 'সদর ট্রান্সপোর্ট', what: { en: 'Delivery to Dhaka · bill photo 27 Nov', bn: 'ঢাকায় ডেলিভারি · বিলের ছবি ২৭ নভে' }, amount: 3_200, due: { en: 'Mon 30 Nov', bn: 'সোম ৩০ নভে' }, overdue: false, icon: 'truck', dupOf: 'b4', status: 'open' },
];

const LETTER_EN = `Dear Karim Textile,

Assalamu alaikum. Thank you for the fabric delivered on 20 November. Your bill of Tk 4,20,000 is due on Friday 4 December.

A large customer payment reaches us on 23 December. May we pay in two parts: Tk 2,10,000 on 4 December and Tk 2,10,000 on 24 December?

We have paid every bill to you in full, and we will keep doing so. Thank you for your understanding.

Rahim
Rahim Garments, Cumilla`;

const LETTER_BN = `প্রিয় করিম টেক্সটাইল,

আসসালামু আলাইকুম। ২০ নভেম্বর কাপড় পাঠানোর জন্য ধন্যবাদ। আপনার ৪,২০,০০০ টাকার বিলটি শুক্রবার ৪ ডিসেম্বর দেওয়ার কথা।

আমাদের একটি বড় গ্রাহকের টাকা ২৩ ডিসেম্বর আসবে। আমরা কি দুই ভাগে দিতে পারি: ৪ ডিসেম্বর ২,১০,০০০ টাকা এবং ২৪ ডিসেম্বর ২,১০,০০০ টাকা?

আমরা সবসময় আপনার প্রতিটি বিল পুরো পরিশোধ করেছি, ভবিষ্যতেও করব। আপনার সহযোগিতার জন্য ধন্যবাদ।

রহিম
রহিম গার্মেন্টস, কুমিল্লা`;

export function Bills() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const pick = (b: Bi) => (bn ? b.bn : b.en);
  const [bills, setBills] = useState<Bill[]>(START);
  const [query, setQuery] = useState('');
  const [asApprover, setAsApprover] = useState(false);
  const [blocked, setBlocked] = useState<Record<string, boolean>>({});
  const [letterBn, setLetterBn] = useState(true);
  const [flash, show] = useFlash();

  // Clean up the print-only class if the screen closes mid-print.
  useEffect(() => () => document.body.classList.remove('fx-printing'), []);

  const set = (id: string, patch: Partial<Bill>) => setBills((bs) => bs.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const isDup = (b: Bill) => !!b.dupOf && b.status !== 'removed';
  const owing = bills.filter((b) => b.status !== 'removed' && b.status !== 'approved' && !isDup(b));
  const total = owing.reduce((n, b) => n + b.amount, 0);
  const overdue = owing.filter((b) => b.overdue).length;

  const q = query.trim().toLowerCase();
  const list = bills.filter((b) => b.status === 'open' && (!q || b.supplier.toLowerCase().includes(q) || b.supplierBn.includes(query.trim()) || pick(b.what).toLowerCase().includes(q)));
  const approvals = bills.filter((b) => b.status === 'pending' || b.status === 'approved' || b.status === 'rejected');
  const suppliers = Array.from(new Map(bills.map((b) => [b.supplier, b])).values());

  const letter = letterBn ? LETTER_BN : LETTER_EN;
  const copy = async () => {
    try { await navigator.clipboard.writeText(letter); show('copied'); } catch { show('copyfail'); }
  };
  const print = () => {
    document.body.classList.add('fx-printing');
    const done = () => { document.body.classList.remove('fx-printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    printPage();
  };

  // Bills hang on the day they fall due, soonest first; a repeat hangs over the bill it repeats.
  const days = Array.from(new Set(list.map((b) => b.day))).sort((a, b) => a - b);
  const slip = (b: Bill) => {
    const dup = isDup(b);
    const isBlocked = !!blocked[b.supplier];
    return (
      <article key={b.id} className={`slip${dup ? ' dup' : ''}${isBlocked ? ' off' : ''}`}>
        <div className="slip-top">
          <span className="row-ic"><Ico name={b.icon} size={20} /></span>
          <span className="row-txt"><b>{bn ? b.supplierBn : b.supplier}</b><small>{pick(b.what)}</small></span>
          <b className="slip-amt">{taka(b.amount, lang)}</b>
        </div>
        <div className="slip-act">
          {dup ? (
            <>
              <Stamp kind="watch" label={bn ? 'দুবার হতে পারে' : 'Possible duplicate'} />
              <Action tone="quiet" size="sm" icon="trash" onClick={() => set(b.id, { status: 'removed' })}>{bn ? 'বাড়তিটা সরান' : 'Remove duplicate'}</Action>
              <Action tone="text" size="sm" onClick={() => set(b.id, { dupOf: undefined })}>{bn ? 'দুটোই আসল' : 'Keep both'}</Action>
            </>
          ) : (
            <>
              {isBlocked ? <Stamp kind="trap" label={bn ? 'বন্ধ করা' : 'Blocked'} /> : b.overdue ? <Stamp kind="short" label={bn ? 'মেয়াদ পার' : 'Overdue'} /> : <Stamp kind="ok" />}
              <Action tone={b.id === 'b1' ? 'primary' : 'quiet'} size="sm" disabled={isBlocked} onClick={() => set(b.id, { status: 'pending' })}>
                {isBlocked ? (bn ? 'সরবরাহকারী বন্ধ' : 'Supplier blocked') : (bn ? 'পেমেন্ট প্রস্তুত করুন' : 'Prepare payment')}
              </Action>
            </>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="page cols flip bills">
      <div className="col-b">
        <Figure label={bn ? 'যে বিলগুলো দিতে হবে' : 'Bills you have to pay'} value={total}
          say={{ en: 'You have bills of about four lakh sixty thousand taka to pay. The electricity bill is one day late. One transport bill may be a duplicate.', bn: 'আপনার প্রায় চার লাখ ষাট হাজার টাকার বিল দিতে হবে। বিদ্যুৎ বিল এক দিন দেরি হয়েছে। একটি ট্রান্সপোর্ট বিল দুবার আসতে পারে।' }}>
          {overdue > 0
            ? <Stamp kind="short" land label={bn ? `${digits(overdue, true)}টি মেয়াদ পার` : `${overdue} overdue`} />
            : <Stamp kind="ok" land label={bn ? 'সব সময়মতো' : 'All on time'} />}
        </Figure>

        <section className="sec" aria-labelledby="bills-h">
          <SectionHead id="bills-h" title={bn ? 'খোলা বিল' : 'Open bills'} note={bn ? 'বিলের ছবি, SMS ও কথা থেকে' : 'From bill photos, SMS and voice notes'} />
          <label className="find">
            <Ico name="search" />
            <input className="input" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder={bn ? 'সরবরাহকারী খুঁজুন' : 'Search suppliers'} aria-label={bn ? 'সরবরাহকারী খুঁজুন' : 'Search suppliers'} />
          </label>

          {list.length === 0 && <p className="note">{bn ? 'কোনো বিল মেলেনি' : 'No bills match'}</p>}
          <ol className="line">
            {days.map((d) => {
              const on = list.filter((b) => b.day === d);
              return (
                <li key={d}>
                  <div className="line-day"><b>{fmtDate(dayDate(d), lang, { day: 'numeric' })}</b><small>{fmtDate(dayDate(d), lang, { month: 'short' })}</small><em>{d < 0 ? (bn ? 'পেরিয়েছে' : 'past') : d === 0 ? (bn ? 'আজ' : 'today') : bn ? `${digits(d, true)} দিন` : `${d} days`}</em></div>
                  <div className={`line-slips${on.some(isDup) && on.length > 1 ? ' doubled' : ''}`}>
                    {on.some(isDup) && on.length > 1 && <p className="note">{bn ? 'একই সরবরাহকারী, একই টাকা, একদিনের ব্যবধানে: দুবার লেখা হয়ে থাকতে পারে।' : 'Same supplier, same amount, one day apart: it may have been recorded twice.'}</p>}
                    {on.map(slip)}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      <div className="col-a">
        <section className="sec" aria-labelledby="appr-h">
          <SectionHead id="appr-h" title={bn ? 'অনুমোদন' : 'Approvals'} note={bn ? 'যিনি প্রস্তুত করেন, তিনি অনুমোদন দিতে পারেন না।' : 'The person who prepares a payment cannot approve it.'} />
          <Seg label={bn ? 'কে দেখছেন' : 'Viewing as'} value={asApprover ? 'salma' : 'rahim'} onChange={(v) => setAsApprover(v === 'salma')}
            options={[{ id: 'rahim', label: bn ? 'মালিক: রহিম' : 'Owner: Rahim' }, { id: 'salma', label: bn ? 'অনুমোদনকারী: সালমা' : 'Approver: Salma' }]} />
          {approvals.length === 0 && <p className="note">{bn ? 'এখনো কিছু নেই। একটি বিলে "পেমেন্ট প্রস্তুত করুন" চাপুন।' : 'Nothing yet. Tap "Prepare payment" on a bill.'}</p>}
          <ul className="sign-list">
            {approvals.map((b) => {
              const s = b.status;
              return (
                <li key={b.id} className={`plate sign is-${s}`}>
                  <div className="slip-top">
                    <span className="row-ic"><Ico name={b.icon} size={20} /></span>
                    <span className="row-txt"><b>{bn ? b.supplierBn : b.supplier}</b><small>{bn ? 'শেষ দিন' : 'due'} {pick(b.due)}</small></span>
                    <b className="slip-amt">{taka(b.amount, lang)}</b>
                  </div>
                  <div className="two-keys" aria-label={bn ? 'দুজনের সই' : 'Two signatures'}>
                    <span className="on"><Ico name="check" size={15} strokeWidth={2.6} /> {bn ? 'রহিম প্রস্তুত করেছেন' : 'Rahim prepared'}</span>
                    <i />
                    <span className={s === 'approved' ? 'on' : s === 'rejected' ? 'no' : ''}><Ico name={s === 'approved' ? 'check' : s === 'rejected' ? 'x' : 'clock'} size={15} strokeWidth={2.6} /> {s === 'approved' ? (bn ? 'সালমার অনুমোদন' : 'Salma approved') : s === 'rejected' ? (bn ? 'সালমা বাতিল করেছেন' : 'Salma rejected') : (bn ? 'সালমার অপেক্ষায়' : 'Waiting for Salma')}</span>
                  </div>
                  {s === 'pending' && (asApprover
                    ? <div className="act-row"><Action size="sm" icon="check" onClick={() => set(b.id, { status: 'approved' })}>{bn ? 'অনুমোদন দিন' : 'Approve'}</Action><Action size="sm" tone="quiet" icon="x" onClick={() => set(b.id, { status: 'rejected' })}>{bn ? 'বাতিল করুন' : 'Reject'}</Action></div>
                    : <p className="note">{bn ? 'সালমা অনুমোদন দেবেন। নিজের পেমেন্ট নিজে অনুমোদন করা যায় না।' : 'Salma approves this. You cannot approve your own payment.'}</p>)}
                  {s === 'approved' && <p className="note">{bn ? 'এখন নিজে পরিশোধ করুন, তারপর রসিদের ছবি তুলুন।' : 'Now pay it yourself, then photograph the receipt.'}</p>}
                  {s === 'rejected' && <div className="act-row"><Action size="sm" tone="quiet" onClick={() => set(b.id, { status: 'open' })}>{bn ? 'আবার প্রস্তুত করুন' : 'Prepare again'}</Action></div>}
                </li>
              );
            })}
          </ul>
          <p className="note"><Ico name="lock" size={16} /> {bn ? 'Forecash কখনো টাকা পাঠায় না: অনুমোদনের পর আপনি নিজে বিকাশ বা ব্যাংক থেকে দেন।' : 'Forecash never moves money: after approval you pay from bKash or the bank yourself.'}</p>
        </section>

        <div className="folds">
          <Fold icon="clock" title={bn ? 'সরবরাহকারীর কাছে আরও সময় চান' : 'Ask a supplier for more time'}>
            <p className="lead">{bn ? 'করিম টেক্সটাইলকে বিল দুই ভাগে দেওয়ার ভদ্র অনুরোধ। আপনি নিজে পাঠান।' : 'A polite request to Karim Textile to split the bill in two. You send it yourself.'}</p>
            <Seg label={bn ? 'চিঠির ভাষা' : 'Letter language'} value={letterBn ? 'bn' : 'en'} onChange={(v) => setLetterBn(v === 'bn')} options={[{ id: 'bn', label: 'বাংলা' }, { id: 'en', label: 'English' }]} />
            <pre className="letter fx-print" lang={letterBn ? 'bn' : 'en'}>{letter}</pre>
            <div className="act-row">
              <Action icon="copy" onClick={copy}>{bn ? 'কপি করুন' : 'Copy'}</Action>
              <Action tone="quiet" icon="print" onClick={print}>{bn ? 'প্রিন্ট করুন' : 'Print'}</Action>
            </div>
            <Sample on={flash === 'copied'} text={{ en: 'Copied. Paste it into WhatsApp or SMS.', bn: 'কপি হয়েছে। হোয়াটসঅ্যাপ বা SMS-এ পেস্ট করুন।' }} />
            <Sample on={flash === 'copyfail'} text={{ en: 'Could not copy here. Press and hold the letter to select it.', bn: 'এখানে কপি হলো না। চিঠিটি চেপে ধরে নির্বাচন করুন।' }} />
          </Fold>
          <Fold icon="truck" title={bn ? 'সরবরাহকারী: চালু বা বন্ধ' : 'Suppliers: allow or block'}>
            <p className="note">{bn ? 'বন্ধ করা সরবরাহকারীর বিল প্রস্তুত করা যাবে না' : 'Bills from a blocked supplier cannot be prepared'}</p>
            <div>
              {suppliers.map((x) => (
                <SettingRow key={x.supplier} title={bn ? x.supplierBn : x.supplier} desc={blocked[x.supplier] ? (bn ? 'নতুন পেমেন্ট বন্ধ' : 'New payments stopped') : (bn ? 'পেমেন্ট করা যাবে' : 'Payments allowed')}>
                  <Switch on={!blocked[x.supplier]} onChange={(on) => setBlocked((m) => ({ ...m, [x.supplier]: !on }))}
                    label={`${bn ? x.supplierBn : x.supplier}: ${bn ? 'পেমেন্ট অনুমতি' : 'allow payments'}`}
                    words={[{ en: 'Allowed', bn: 'অনুমতি' }, { en: 'Blocked', bn: 'বন্ধ' }]} />
                </SettingRow>
              ))}
            </div>
          </Fold>
        </div>
      </div>
    </div>
  );
}
