import { useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { CountUp, DayStrip, Listen, Stamp } from '../components/Memo';
import { toast } from '../components/Toast';
import { Ico } from '../components/FxBits';
import { RESERVE, START_CASH, agentSuggestions, attention, customers, dayDate, project, realistic } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';
import '../extend.css';

const values = project(realistic);
const lowest = Math.min(...values);
const breach = values.findIndex((v) => v < RESERVE);

// Bangla names for the forecast's planned movements (the engine labels them in English).
const MOVE_BN: Record<string, string> = {
  'Transport & tea': 'যাতায়াত ও চা',
  'Karim Textile: fabric bill': 'করিম টেক্সটাইল: কাপড়ের বিল',
};

type Verdict = 'yes' | 'no';

export function Today() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [span, setSpan] = useState<7 | 30>(30);
  const [verdict, setVerdict] = useState<Record<string, Verdict>>({});
  const owed = customers.reduce((s, c) => s + c.due, 0);
  const say = {
    en: `Good morning, Rahim. You have ${START_CASH.toLocaleString('en-IN')} taka today. On Friday the fourth of December, the fabric bill takes your cash below your safety reserve. A rescue plan is ready.`,
    bn: 'শুভ সকাল, রহিম। আজ আপনার হাতে দেড় লাখ টাকা আছে। চার ডিসেম্বর শুক্রবার কাপড়ের বিলের কারণে ক্যাশ রিজার্ভের নিচে নেমে যাবে। সমাধানের পরিকল্পনা তৈরি আছে।',
  };
  const day = (d: number) => fmtDate(dayDate(d), lang);
  const open = agentSuggestions.filter((s) => !verdict[s.id]).length;

  const decide = (id: string, v: Verdict) => {
    setVerdict((x) => ({ ...x, [id]: v }));
    toast(v === 'yes'
      ? (bn ? 'অনুমোদিত · শুধু নমুনা: কিছুই পাঠানো হয়নি' : 'Approved · sample only: nothing was sent')
      : (bn ? 'এখন নয় · পরে আবার দেখাবে' : 'Not now · it will come back later'));
  };
  const undo = (id: string) => setVerdict((x) => { const n = { ...x }; delete n[id]; return n; });

  return (
    <div className="page">
      <div className="duo">
        <div className="duo-a">
          <section className="fig" aria-label={bn ? 'আজকের ক্যাশ' : 'Cash today'}>
            <div>
              <span className="fig-label"><Icon name="coins" size={20} /> {bn ? 'শুভ সকাল, রহিম। আজ হাতে আছে' : 'Good morning, Rahim. Cash in hand'}</span>
              <CountUp className="fig-num" value={START_CASH} />
            </div>
            <div className="fig-side"><Listen text={say} /></div>
          </section>

          <div className="notice short" role="status">
            <Icon name="alert" size={26} />
            <div>
              <b>{bn ? `${day(breach)} ক্যাশ ${taka(RESERVE, lang)} রিজার্ভের নিচে নামবে` : `Cash falls below your ${taka(RESERVE)} reserve on ${day(breach)}`}</b>
              <span>{bn ? 'করিম টেক্সটাইলের বিল (৳৪,২০,০০০) ঢাকা ফ্যাশনের টাকা আসার আগেই দিতে হবে।' : 'The Karim Textile bill (Tk 4,20,000) is due before Dhaka Fashion usually pays.'}</span>
            </div>
            <a className="btn danger" href="#/app/radar"><Icon name="spark" size={18} /> {bn ? 'ঘাটতি মেটান' : 'Fix this gap'}</a>
          </div>
        </div>

        <section className="block duo-b">
          <div className="block-h">
            <h2><Icon name="radar" /> {span === 30 ? (bn ? 'আগামী ৩০ দিন' : 'Next 30 days') : (bn ? 'আগামী ৭ দিন' : 'Next 7 days')}</h2>
            <div className="row">
              <span className="muted small">{bn ? 'সর্বনিম্ন' : 'Lowest'} <b className="neg num">{taka(span === 30 ? lowest : Math.min(...values.slice(0, 8)), lang)}</b></span>
              <div className="seg" role="group" aria-label={bn ? 'কত দিনের পূর্বাভাস' : 'Outlook length'}>
                <button aria-pressed={span === 7} onClick={() => setSpan(7)}>{bn ? '৭ দিন' : '7 days'}</button>
                <button aria-pressed={span === 30} onClick={() => setSpan(30)}>{bn ? '৩০ দিন' : '30 days'}</button>
              </div>
            </div>
          </div>
          {span === 30
            ? <DayStrip values={values} label={bn ? 'আগামী ৩০ দিনের ক্যাশ' : 'Next 30 days of cash'} />
            : (
              <ul className="xt-week" aria-label={bn ? 'আগামী ৭ দিনের ক্যাশ' : 'Cash for the next 7 days'}>
                {Array.from({ length: 7 }, (_, k) => k + 1).map((d, i) => {
                  const moves = realistic.filter((m) => m.day === d);
                  const below = values[d] < RESERVE;
                  return (
                    <li key={d} className={below ? 'below' : ''} style={{ '--i': i } as CSSProperties}>
                      <span className="d">{day(d)}</span>
                      <span className={`ev${moves.length ? ' has' : ''}`}>
                        {moves.length
                          ? moves.map((m) => `${bn ? MOVE_BN[m.label] ?? m.label : m.label} ${m.amount < 0 ? '−' : '+'}${taka(Math.abs(m.amount), lang)}`).join(' · ')
                          : (bn ? 'কোনো লেনদেন নেই' : 'Nothing planned')}
                      </span>
                      <span className={`bal${below ? ' bad' : ''}`}>{taka(values[d], lang)}</span>
                      <span className={below ? 'bad' : 'ok'} aria-label={below ? (bn ? 'রিজার্ভের নিচে' : 'Below reserve') : (bn ? 'নিরাপদ' : 'Safe')}>
                        <Icon name={below ? 'alert' : 'check'} size={18} strokeWidth={2.4} />
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
        </section>
      </div>

      <div className="split">
        <section className="block">
          <div className="block-h">
            <h2><Ico name="flag" /> {bn ? 'নজর দিন' : 'Needs attention'}</h2>
            <span className="muted small">{bn ? `${digits(attention.length, lang)}টি কাজ` : `${attention.length} items`}</span>
          </div>
          <ul className="xt-list">
            {attention.map((a) => (
              <li key={a.id}>
                <span className={`xt-ic ${a.tone}`}><Icon name={a.icon} size={20} /></span>
                <span className="xt-txt"><b>{bn ? a.titleBn : a.title}</b><small>{bn ? a.subBn : a.sub}</small></span>
                <span className="xt-act">
                  {a.href
                    ? <a className={`btn sm ${'ghost'}`} href={a.href}>{bn ? a.actionBn : a.action} <Icon name="arrow" size={15} /></a>
                    : <button className="btn ghost sm" onClick={() => toast(bn ? 'শুধু নমুনা: ফোন ডায়ালার খোলা হয় না' : 'Sample only: the phone dialler is not opened')}><Icon name="send" size={15} /> {bn ? a.actionBn : a.action}</button>}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="block">
          <div className="block-h">
            <h2><Icon name="spark" /> {bn ? 'সহকারীর পরামর্শ' : 'Agent suggestions'}</h2>
            <span className="muted small">{open ? (bn ? `${digits(open, lang)}টি আপনার সিদ্ধান্তের অপেক্ষায়` : `${open} waiting for you`) : (bn ? 'সব দেখা হয়েছে' : 'All reviewed')}</span>
          </div>
          <ul className="xt-list">
            {agentSuggestions.map((s) => {
              const v = verdict[s.id];
              return (
                <li key={s.id} className={v === 'no' ? 'done' : ''}>
                  <span className="xt-ic"><Icon name={s.icon} size={20} /></span>
                  <span className="xt-txt"><b>{bn ? s.titleBn : s.title}</b><small>{bn ? s.whyBn : s.why}</small></span>
                  <span className="xt-act">
                    {!v && <>
                      <button className="btn ok sm" onClick={() => decide(s.id, 'yes')}><Icon name="check" size={15} /> {bn ? 'অনুমোদন' : 'Approve'}</button>
                      <button className="btn ghost sm" onClick={() => decide(s.id, 'no')}>{bn ? 'এখন নয়' : 'Not now'}</button>
                    </>}
                    {v === 'yes' && <Stamp kind="saved" land label={bn ? 'অনুমোদিত' : 'Approved'} />}
                    {v === 'no' && <span className="muted small">{bn ? 'এখন নয়' : 'Not now'}</span>}
                    {v && <button className="xt-undo" onClick={() => undo(s.id)}>{bn ? 'ফেরান' : 'Undo'}</button>}
                    {s.href && <a className="link" href={s.href}>{bn ? 'বিল দেখুন' : 'See bill'}</a>}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="xt-note"><Icon name="lock" size={16} /> {bn ? 'আপনি অনুমোদন না দিলে কিছুই হয় না। Forecash কখনো টাকা সরায় না।' : 'Nothing happens until you approve. Forecash never moves money.'}</p>
        </section>
      </div>

      <div className="split">
        <section className="block">
          <div className="block-h"><h2><Icon name="chart" /> {bn ? 'এই মাস' : 'This month'}</h2></div>
          <ul className="ledger">
            <li><span className="ic"><Icon name="arrow" /></span><span className="lbl"><b>{bn ? 'আয়' : 'Money in'}</b><small>{bn ? 'অক্টোবরের চেয়ে ৮% বেশি' : '+8% on October'}</small></span><span className="amt pos">{taka(412_000, lang)}</span><span className="st" /></li>
            <li><span className="ic"><Icon name="send" /></span><span className="lbl"><b>{bn ? 'খরচ' : 'Money out'}</b><small>{bn ? 'খরচের ৬১% কাপড়' : 'Fabric is 61% of spending'}</small></span><span className="amt">{taka(386_450, lang)}</span><span className="st" /></li>
            <li><span className="ic"><Icon name="users" /></span><span className="lbl"><b>{bn ? 'গ্রাহকের বাকি' : 'Customers owe you'}</b><small>{bn ? '১ জন দেরি করছেন' : '1 customer is overdue'}</small></span><span className="amt">{taka(owed, lang)}</span><span className="st"><Stamp kind="due" /></span></li>
          </ul>
        </section>
        <section className="block">
          <div className="block-h"><h2><Icon name="tear" /> {bn ? 'সাম্প্রতিক হিসাব' : 'Latest records'}</h2><a className="link" href="#/app/add">{bn ? 'যোগ করুন' : 'Add'}</a></div>
          <ul className="ledger">
            <li><span className="ic"><Icon name="sms" /></span><span className="lbl"><b>{bn ? 'রহিম · বিকাশ' : 'Rahim · bKash'}</b><small>{day(-3)}</small></span><span className="amt pos">+{taka(12_000, lang)}</span><span className="st"><Stamp kind="paid" /></span></li>
            <li><span className="ic"><Icon name="bolt" /></span><span className="lbl"><b>{bn ? 'বিদ্যুৎ বিল' : 'Electricity bill'}</b><small>{day(-1)}</small></span><span className="amt">−{taka(1_850, lang)}</span><span className="st"><Stamp kind="due" /></span></li>
            <li><span className="ic"><Icon name="shop" /></span><span className="lbl"><b>{bn ? 'দোকান ভাড়া' : 'Shop rent'}</b><small>{day(-7)}</small></span><span className="amt">−{taka(5_000, lang)}</span><span className="st"><Stamp kind="paid" /></span></li>
          </ul>
        </section>
      </div>
    </div>
  );
}
