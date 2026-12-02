import { useEffect, useState } from 'react';
import { CountUp, Listen, Stamp } from '../components/Memo';
import { Fold } from '../components/Simple';
import { Ico, Sample, Switch, digits, useFlash, type Bi } from '../components/FxBits';
import { taka, useLang } from '../i18n';
import '../features.css';

/* Supplier bills (money you owe) with a two-person approval step. Static sample: nothing is ever paid from here. */

type Status = 'open' | 'pending' | 'approved' | 'rejected' | 'removed';
type Bill = { id: string; supplier: string; supplierBn: string; what: Bi; amount: number; due: Bi; overdue: boolean; icon: string; dupOf?: string; status: Status };

const START: Bill[] = [
  { id: 'b1', supplier: 'Karim Textile', supplierBn: 'করিম টেক্সটাইল', what: { en: 'Fabric bill · delivered 20 Nov', bn: 'কাপড়ের বিল · ২০ নভে ডেলিভারি' }, amount: 420_000, due: { en: 'Fri 4 Dec', bn: 'শুক্র ৪ ডিসে' }, overdue: false, icon: 'shop', status: 'open' },
  { id: 'b2', supplier: 'Electricity', supplierBn: 'বিদ্যুৎ বিল', what: { en: 'November meter bill', bn: 'নভেম্বরের মিটার বিল' }, amount: 1_850, due: { en: 'Fri 27 Nov', bn: 'শুক্র ২৭ নভে' }, overdue: true, icon: 'bolt', status: 'pending' },
  { id: 'b3', supplier: 'Shop rent', supplierBn: 'দোকান ভাড়া', what: { en: 'December rent · landlord', bn: 'ডিসেম্বরের ভাড়া · বাড়িওয়ালা' }, amount: 35_000, due: { en: 'Tue 8 Dec', bn: 'মঙ্গল ৮ ডিসে' }, overdue: false, icon: 'today', status: 'open' },
  { id: 'b4', supplier: 'Sadar Transport', supplierBn: 'সদর ট্রান্সপোর্ট', what: { en: 'Delivery to Dhaka · bill photo 26 Nov', bn: 'ঢাকায় ডেলিভারি · বিলের ছবি ২৬ নভে' }, amount: 3_200, due: { en: 'Mon 30 Nov', bn: 'সোম ৩০ নভে' }, overdue: false, icon: 'truck', status: 'open' },
  { id: 'b5', supplier: 'Sadar Transport', supplierBn: 'সদর ট্রান্সপোর্ট', what: { en: 'Delivery to Dhaka · bill photo 27 Nov', bn: 'ঢাকায় ডেলিভারি · বিলের ছবি ২৭ নভে' }, amount: 3_200, due: { en: 'Mon 30 Nov', bn: 'সোম ৩০ নভে' }, overdue: false, icon: 'truck', dupOf: 'b4', status: 'open' },
];

const LETTER_EN = `Dear Karim Textile,

Assalamu alaikum. Thank you for the fabric delivered on 20 November. Your bill of Tk 4,20,000 is due on Friday 4 December.

A large customer payment reaches us later this month. May we pay in two parts: Tk 2,10,000 on 4 December and Tk 2,10,000 on 24 December?

We have paid every bill to you in full, and we will keep doing so. Thank you for your understanding.

Rahim
Rahim Garments, Cumilla`;

const LETTER_BN = `প্রিয় করিম টেক্সটাইল,

আসসালামু আলাইকুম। ২০ নভেম্বর কাপড় পাঠানোর জন্য ধন্যবাদ। আপনার ৪,২০,০০০ টাকার বিলটি শুক্রবার ৪ ডিসেম্বর দেওয়ার কথা।

আমাদের একটি বড় গ্রাহকের টাকা এই মাসের শেষে আসবে। আমরা কি দুই ভাগে দিতে পারি: ৪ ডিসেম্বর ২,১০,০০০ টাকা এবং ২৪ ডিসেম্বর ২,১০,০০০ টাকা?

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
  const dupCount = bills.filter(isDup).length;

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
    window.print();
  };

  return (
    <div className="page">
      <section className="fig">
        <div>
          <span className="fig-label"><Ico name="receipt" size={20} /> {bn ? 'যে বিলগুলো দিতে হবে' : 'Bills you have to pay'}</span>
          <CountUp className="fig-num" value={total} />
        </div>
        <div className="fig-side">
          <Listen text={{ en: 'You have bills of about four lakh sixty thousand taka to pay. The electricity bill is one day late. One transport bill may be a duplicate.', bn: 'আপনার প্রায় চার লাখ ষাট হাজার টাকার বিল দিতে হবে। বিদ্যুৎ বিল এক দিন দেরি হয়েছে। একটি ট্রান্সপোর্ট বিল দুবার আসতে পারে।' }} />
          {overdue > 0
            ? <Stamp kind="short" big land label={bn ? `${digits(overdue, true)}টি মেয়াদ পার` : `${overdue} overdue`} />
            : <Stamp kind="ok" big land label={bn ? 'সব সময়মতো' : 'All on time'} />}
        </div>
      </section>

      <section className="block" aria-labelledby="bills-h">
        <div className="block-h">
          <h2 id="bills-h"><Ico name="receipt" /> {bn ? 'খোলা বিল' : 'Open bills'}</h2>
          <span className="muted small">{bn ? 'বিলের ছবি, SMS ও কথা থেকে' : 'From bill photos, SMS and voice notes'}</span>
        </div>
        <label className="fx-search">
          <Ico name="search" />
          <input className="fx-input" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder={bn ? 'সরবরাহকারী খুঁজুন' : 'Search suppliers'} aria-label={bn ? 'সরবরাহকারী খুঁজুন' : 'Search suppliers'} />
        </label>
        {dupCount > 0 && <p className="fx-note"><Ico name="alert" size={15} /> {bn ? 'একই সরবরাহকারী, একই টাকা, একদিনের ব্যবধানে: দুবার লেখা হয়ে থাকতে পারে।' : 'Same supplier, same amount, one day apart: it may have been recorded twice.'}</p>}

        <ul className="fx-list">
          {list.length === 0 && <li className="fx-empty"><Ico name="search" size={18} /> {bn ? 'কোনো বিল মেলেনি' : 'No bills match'}</li>}
          {list.map((b) => {
            const dup = isDup(b);
            const isBlocked = !!blocked[b.supplier];
            return (
              <li key={b.id} className={`fx-item${dup ? ' dup' : ''}${isBlocked ? ' off' : ''}`}>
                <span className="ic"><Ico name={b.icon} /></span>
                <div className="lbl"><b>{bn ? b.supplierBn : b.supplier}</b><small>{pick(b.what)} · {bn ? 'শেষ দিন' : 'due'} {pick(b.due)}</small></div>
                <span className="amt">{taka(b.amount, lang)}</span>
                <div className="fx-tags">
                  {dup ? <Stamp kind="watch" label={bn ? 'দুবার হতে পারে' : 'Possible duplicate'} tilt={-3} />
                    : b.overdue ? <Stamp kind="short" label={bn ? 'মেয়াদ পার' : 'Overdue'} tilt={-3} />
                    : <Stamp kind="ok" tilt={-3} />}
                  {isBlocked && <Stamp kind="trap" label={bn ? 'বন্ধ করা' : 'Blocked'} tilt={2} />}
                </div>
                <div className="fx-actions">
                  {dup ? (
                    <>
                      <button className="btn ghost sm" onClick={() => set(b.id, { status: 'removed' })}><Ico name="trash" size={16} /> {bn ? 'বাড়তিটা সরান' : 'Remove duplicate'}</button>
                      <button className="btn ghost sm" onClick={() => set(b.id, { dupOf: undefined })}>{bn ? 'দুটোই আসল' : 'Keep both'}</button>
                    </>
                  ) : (
                    <button className={`btn ${b.id === 'b1' ? 'primary' : 'ghost'} sm`} disabled={isBlocked} onClick={() => set(b.id, { status: 'pending' })}>
                      <Ico name="check" size={16} /> {isBlocked ? (bn ? 'সরবরাহকারী বন্ধ' : 'Supplier blocked') : (bn ? 'পেমেন্ট প্রস্তুত করুন' : 'Prepare payment')}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="block" aria-labelledby="appr-h">
        <div className="block-h">
          <h2 id="appr-h"><Ico name="shield" /> {bn ? 'অনুমোদন' : 'Approvals'}</h2>
          <div className="seg" role="group" aria-label={bn ? 'কে দেখছেন' : 'Viewing as'}>
            <button aria-pressed={!asApprover} onClick={() => setAsApprover(false)}>{bn ? 'মালিক: রহিম' : 'Owner: Rahim'}</button>
            <button aria-pressed={asApprover} onClick={() => setAsApprover(true)}>{bn ? 'অনুমোদনকারী: সালমা' : 'Approver: Salma'}</button>
          </div>
        </div>
        <p className="fx-note"><Ico name="lock" size={15} /> {bn ? 'যিনি প্রস্তুত করেন, তিনি অনুমোদন দিতে পারেন না। Forecash কখনো টাকা পাঠায় না: অনুমোদনের পর আপনি নিজে বিকাশ বা ব্যাংক থেকে দেন।' : 'The person who prepares a payment cannot approve it. Forecash never moves money: after approval you pay from bKash or the bank yourself.'}</p>
        <ul className="fx-list">
          {approvals.length === 0 && <li className="fx-empty"><Ico name="clock" size={18} /> {bn ? 'এখনো কিছু নেই। উপরে "পেমেন্ট প্রস্তুত করুন" চাপুন।' : 'Nothing yet. Tap "Prepare payment" above.'}</li>}
          {approvals.map((b) => (
            <li key={b.id} className="fx-item">
              <span className="ic"><Ico name={b.icon} /></span>
              <div className="lbl"><b>{bn ? b.supplierBn : b.supplier}</b><small>{bn ? 'প্রস্তুত করেছেন রহিম · আজ' : 'Prepared by Rahim · today'}</small></div>
              <span className="amt">{taka(b.amount, lang)}</span>
              <div className="fx-tags">
                {b.status === 'pending' && <Stamp kind="due" label={bn ? 'অনুমোদনের অপেক্ষায়' : 'Waiting for approval'} tilt={-3} />}
                {b.status === 'approved' && <Stamp kind="paid" label={bn ? 'অনুমোদিত' : 'Approved'} land tilt={-3} />}
                {b.status === 'rejected' && <Stamp kind="trap" label={bn ? 'বাতিল' : 'Rejected'} land tilt={-3} />}
              </div>
              <div className="fx-actions">
                {b.status === 'pending' && (asApprover ? (
                  <>
                    <button className="btn primary sm" onClick={() => set(b.id, { status: 'approved' })}><Ico name="check" size={16} /> {bn ? 'অনুমোদন দিন' : 'Approve'}</button>
                    <button className="btn ghost sm" onClick={() => set(b.id, { status: 'rejected' })}><Ico name="x" size={16} /> {bn ? 'বাতিল করুন' : 'Reject'}</button>
                  </>
                ) : (
                  <span className="muted small">{bn ? 'সালমা অনুমোদন দেবেন। নিজের পেমেন্ট নিজে অনুমোদন করা যায় না।' : 'Salma approves this. You cannot approve your own payment.'}</span>
                ))}
                {b.status === 'approved' && <span className="muted small">{bn ? 'এখন নিজে পরিশোধ করুন, তারপর রসিদের ছবি তুলুন।' : 'Now pay it yourself, then photograph the receipt.'}</span>}
                {b.status === 'rejected' && <button className="btn ghost sm" onClick={() => set(b.id, { status: 'open' })}>{bn ? 'আবার প্রস্তুত করুন' : 'Prepare again'}</button>}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Fold icon="truck" title={bn ? 'সরবরাহকারী: চালু বা বন্ধ' : 'Suppliers: allow or block'}>
      <section className="block in-fold" aria-labelledby="sup-h">
        <div className="block-h">
          <h2 id="sup-h"><Ico name="truck" /> {bn ? 'সরবরাহকারী' : 'Suppliers'}</h2>
          <span className="muted small">{bn ? 'বন্ধ করা সরবরাহকারীর বিল প্রস্তুত করা যাবে না' : 'Bills from a blocked supplier cannot be prepared'}</span>
        </div>
        <div>
          {suppliers.map((s) => (
            <div key={s.supplier} className="fx-set">
              <div><b>{bn ? s.supplierBn : s.supplier}</b><small>{blocked[s.supplier] ? (bn ? 'নতুন পেমেন্ট বন্ধ' : 'New payments stopped') : (bn ? 'পেমেন্ট করা যাবে' : 'Payments allowed')}</small></div>
              <Switch on={!blocked[s.supplier]} onChange={(on) => setBlocked((m) => ({ ...m, [s.supplier]: !on }))}
                label={`${bn ? s.supplierBn : s.supplier}: ${bn ? 'পেমেন্ট অনুমতি' : 'allow payments'}`}
                words={[{ en: 'Allowed', bn: 'অনুমতি' }, { en: 'Blocked', bn: 'বন্ধ' }]} />
            </div>
          ))}
        </div>
      </section>
      </Fold>

      <Fold icon="clock" title={bn ? 'সরবরাহকারীর কাছে আরও সময় চান' : 'Ask a supplier for more time'}>
      <section className="block in-fold" aria-labelledby="time-h">
        <div className="block-h">
          <h2 id="time-h"><Ico name="clock" /> {bn ? 'আরও সময় চান' : 'Ask for more time'}</h2>
          <div className="seg" role="group" aria-label={bn ? 'চিঠির ভাষা' : 'Letter language'}>
            <button aria-pressed={letterBn} onClick={() => setLetterBn(true)}>বাংলা</button>
            <button aria-pressed={!letterBn} onClick={() => setLetterBn(false)}>English</button>
          </div>
        </div>
        <p className="muted">{bn ? 'করিম টেক্সটাইলকে বিল দুই ভাগে দেওয়ার ভদ্র অনুরোধ। আপনি নিজে পাঠান।' : 'A polite request to Karim Textile to split the bill in two. You send it yourself.'}</p>
        <pre className="fx-letter fx-print" lang={letterBn ? 'bn' : 'en'}>{letter}</pre>
        <div className="fx-actions">
          <button className="btn primary" onClick={copy}><Ico name="copy" size={18} /> {bn ? 'কপি করুন' : 'Copy'}</button>
          <button className="btn ghost" onClick={print}><Ico name="print" size={18} /> {bn ? 'প্রিন্ট করুন' : 'Print'}</button>
          <Sample on={flash === 'copied'} text={{ en: 'Copied. Paste it into WhatsApp or SMS.', bn: 'কপি হয়েছে। হোয়াটসঅ্যাপ বা SMS-এ পেস্ট করুন।' }} />
          <Sample on={flash === 'copyfail'} text={{ en: 'Could not copy here. Press and hold the letter to select it.', bn: 'এখানে কপি হলো না। চিঠিটি চেপে ধরে নির্বাচন করুন।' }} />
        </div>
      </section>
      </Fold>
    </div>
  );
}
