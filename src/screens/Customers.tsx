import { useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { Stamp } from '../components/Memo';
import { Action, Figure, SectionHead, Seg, Sheet } from '../components/Kit';
import { NewDue } from '../components/NewDue';
import { live, useLive } from '../live';
import { sampleOnly, toast } from '../components/Toast';
import { customerOdds, customers, dayDate } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';

const reminder = (tk: number, bn: boolean) => (bn
  ? `আসসালামু আলাইকুম। নুপুর বুটিকের ১৬ নভেম্বরের ${taka(tk, 'bn')} এখনো বাকি আছে। সুবিধামতো দু-এক দিনের মধ্যে পরিশোধ করলে কৃতজ্ঞ থাকব। ধন্যবাদ, রহিম গার্মেন্টস।`
  : `Assalamu alaikum. Nupur Boutique still has ${taka(tk)} due from 16 Nov. I would be grateful if you could pay in the next day or two. Thank you, Rahim Garments.`);

// Every customer sits on the same stretch of days, so "usually late" is a distance you can see.
const FROM = -14, TO = 29;
const at = (d: number) => `${((d - FROM) / (TO - FROM)) * 100}%`;
const ORDER = { remind: 0, watch: 1, ok: 2 } as const;
const people = [...customers].sort((a, b) => ORDER[a.status as keyof typeof ORDER] - ORDER[b.status as keyof typeof ORDER]);

export function Customers() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [remind, setRemind] = useState(false);
  const [payName, setPayName] = useState(customers[0].name);
  const [paying, setPaying] = useState(false);
  const [bnMsg, setBnMsg] = useState(true);
  const [bill, setBill] = useState('');
  const s = useLive();
  const n = s.late.length, start = s.owedAll === customers.reduce((a, c) => a + c.due, 0);
  const late = s.bills['Nupur Boutique'].filter((b) => b.dayOff < 0).reduce((a, b) => a + b.amount, 0);
  const day = (d: number) => fmtDate(dayDate(d), lang, { day: 'numeric', month: 'short' });

  const startPay = (name: string) => {
    setPayName(name);
    setBill(s.bills[name][0]?.id ?? '');
    setPaying(true);
  };
  const confirm = () => {
    if (!bill) return;
    const id = live.gotPaid(payName, [bill]);
    setPaying(false);
    toast(bn ? 'পরিশোধ চিহ্নিত · হাতের ক্যাশে যোগ হলো' : 'Marked paid · added to cash in hand', () => live.undo(id));
  };
  const payFor = customers.find((c) => c.name === payName)!;

  return (
    <div className="page">
      <Figure label={bn ? 'গ্রাহকদের কাছে মোট বাকি' : 'Customers owe you'} value={s.owedAll}
        say={start ? { en: 'Customers owe you eight lakh thirty five thousand taka. Nupur Boutique is twelve days overdue. A polite reminder is ready.', bn: 'গ্রাহকদের কাছে মোট আট লাখ পঁয়ত্রিশ হাজার টাকা বাকি। নুপুর বুটিক বারো দিন দেরি করছে। একটি ভদ্র অনুস্মারক তৈরি আছে।' }
          : { en: `Customers owe you ${s.owedAll.toLocaleString('en-IN')} taka. The list shows who, and when each one usually pays.`, bn: 'কার কাছে কত বাকি, আর কে কবে টাকা দেন, নিচের তালিকায় দেখুন।' }}>
        {n > 0
          ? <Stamp kind="due" land label={bn ? `${digits(n, lang)} জন দেরিতে` : `${n} overdue`} />
          : <Stamp kind="ok" land label={bn ? 'কেউ দেরিতে নেই' : 'None overdue'} />}
      </Figure>

      <section className="sec">
        <SectionHead title={bn ? 'বাকির খাতা' : 'Dues book'} note={bn ? 'নিজের অভ্যাসের চেয়ে দেরি হলে তবেই মনে করানো হয়' : 'A reminder starts only when someone is later than their own habit'}><NewDue /></SectionHead>
        <ul className="people plate">
          <li className="people-key" aria-hidden="true">
            <span className="rhythm"><em style={{ left: at(0) }}>{bn ? 'আজ' : 'Today'}</em></span>
          </li>
          {people.map((c) => {
            const o = customerOdds[c.name];
            const open = s.bills[c.name], rest = s.owed[c.name];
            const fresh = open.filter((b) => b.fresh).reduce((a, b) => a + b.amount, 0);
            const nPaid = o.bills.filter((b) => !open.some((x) => x.id === b.id)).length;
            const allPaid = rest === 0, overdue = s.late.includes(c);
            const late = o.byDay > c.dueDay;
            const tone = allPaid ? 'paid' : overdue ? 'remind' : c.status === 'remind' ? 'ok' : c.status;
            return (
              <li key={c.name} className={`person is-${tone}`}>
                <span className="av" aria-hidden="true">{(bn ? c.nameBn : c.name).charAt(0)}</span>
                <div className="who"><b>{bn ? c.nameBn : c.name}</b><small>{overdue ? <Stamp kind="due" label={bn ? `${digits(-c.dueDay, lang)} দিন দেরি` : `${-c.dueDay} days late`} /> : allPaid ? <Stamp kind="paid" land label={bn ? 'পরিশোধ' : 'Paid'} /> : (bn ? c.habitBn : c.habit)}{fresh > 0 && <> · <span className="warn">{bn ? `আজ +${taka(fresh, lang)}` : `+${taka(fresh, lang)} today`}</span></>}{nPaid > 0 && !allPaid && <> · {bn ? `${digits(nPaid, lang)}টি বিল পরিশোধ` : `${nPaid} bill${nPaid > 1 ? 's' : ''} paid`}</>}</small></div>
                <b className="owes">{taka(rest, lang)}</b>
                <div className="rhythm" role="img" aria-label={`${bn ? `দেওয়ার কথা ${day(c.dueDay)}` : `Due ${day(c.dueDay)}`}. ${bn ? c.habitBn : c.habit}. ${bn ? `আশা ${day(o.byDay)}` : `Expect ${day(o.byDay)}`}.`}>
                  <i className="now" style={{ left: at(0) }} />
                  {late && <i className="lag" style={{ left: at(c.dueDay), width: `calc(${at(o.byDay)} - ${at(c.dueDay)})` } as CSSProperties} />}
                  {late && <i className="due" style={{ left: at(c.dueDay) }} />}
                  <i className={`lands${o.chance === null ? ' unsure' : ''}`} style={{ left: at(o.byDay) }} />
                  {late && <em className="due-l" style={{ left: at(c.dueDay) }}>{day(c.dueDay)}</em>}
                  <em className="lands-l" style={{ left: at(o.byDay) }}>{day(o.byDay)}</em>
                </div>
                <div className="odds">
                  {allPaid ? null : o.chance === null
                    ? <small>{bn ? 'আগের বিল নেই' : 'No past bills yet'}</small>
                    : <><b>{digits(`${o.chance}%`, lang)}</b><small>{bn ? `সম্ভাবনা · আগের ${digits(o.basis, lang)}টি বিল থেকে` : `likely · from ${o.basis} past bills`}</small></>}
                </div>
                <div className="row-act">
                  {overdue && <Action size="sm" icon="send" onClick={() => setRemind(true)}>{bn ? 'মনে করান' : 'Remind'}</Action>}
                  {!allPaid && <Action tone="quiet" size="sm" icon="check" onClick={() => startPay(c.name)}>{bn ? 'টাকা পেয়েছি' : 'Got paid'}</Action>}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="note">{bn ? 'ছোট দাগ: দেওয়ার কথা। গোল চিহ্ন: আসলে যেদিন দেন। সম্ভাবনা হিসাব হয় গ্রাহকের আগের পরিশোধ করা বিল থেকে। এটি অনুমান, নিশ্চয়তা নয়।' : 'The notch is the due date; the dot is when they really pay. The chance comes from each customer’s past paid bills. It is an estimate, not a promise.'}</p>
      </section>

      <Sheet open={remind} onClose={() => setRemind(false)} title={bn ? 'নুপুর বুটিককে অনুস্মারক' : 'Reminder for Nupur Boutique'}
        footer={<><Action block icon="send" onClick={() => sampleOnly(bn)}>{bn ? 'হোয়াটসঅ্যাপে পাঠান' : 'Send via WhatsApp'}</Action><Action block tone="quiet" icon="sms" onClick={() => sampleOnly(bn)}>{bn ? 'SMS পাঠান' : 'Send SMS'}</Action></>}>
        <Seg label={bn ? 'বার্তার ভাষা' : 'Message language'} value={bnMsg ? 'bn' : 'en'} onChange={(v) => setBnMsg(v === 'bn')} options={[{ id: 'bn', label: 'বাংলা' }, { id: 'en', label: 'English' }]} />
        <p className="bubble" lang={bnMsg ? 'bn' : 'en'}>{reminder(late, bnMsg)}</p>
        <p className="note"><Icon name="lock" size={16} /> {bn ? 'ভদ্র ভাষায়, গ্রাহকের ভাষায়। আপনি নিজে পাঠান: Forecash কখনো আপনার হয়ে বার্তা পাঠায় না।' : 'Polite, in the customer’s language. You send it yourself: Forecash never messages customers for you.'}</p>
      </Sheet>

      <Sheet open={paying} onClose={() => setPaying(false)} title={bn ? `${payFor.nameBn}: টাকা পেয়েছেন?` : `Payment from ${payFor.name}`} note={bn ? 'কোন বিলের টাকা পেয়েছেন, বাছুন।' : 'Which bill does this payment settle?'}
        footer={<><Action block icon="check" disabled={!bill} onClick={confirm}>{bn ? 'পরিশোধ চিহ্ন দিন' : 'Mark paid'}</Action><Action block tone="quiet" onClick={() => setPaying(false)}>{bn ? 'বাতিল' : 'Cancel'}</Action></>}>
        <ul className="rows" role="radiogroup" aria-label={bn ? 'বিল' : 'Bill'}>
          {s.bills[payFor.name].map((b) => (
            <li key={b.id} className="row-item">
              <label className="row-in pick">
                <input type="radio" name="bill" checked={bill === b.id} onChange={() => setBill(b.id)} />
                <span className="row-txt"><b>{b.fresh ? (bn ? 'নতুন বাকি' : 'New due') : b.id}</b><small>{b.fresh ? (bn ? 'আজ লেখা' : 'written today') : bn ? `শেষ তারিখ ${day(b.dayOff)}` : `due ${day(b.dayOff)}`}</small></span>
                <span className="row-val">{taka(b.amount, lang)}</span>
              </label>
            </li>
          ))}
        </ul>
      </Sheet>
    </div>
  );
}
