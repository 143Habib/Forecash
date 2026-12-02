import { useState } from 'react';
import { CountUp, Listen, Stamp } from '../components/Memo';
import { Fold } from '../components/Simple';
import { Ico, Sample, digits, latin, useFlash, type Bi } from '../components/FxBits';
import { taka, useLang } from '../i18n';
import '../features.css';

/* Staff salaries. Paying here only books the cash-out in the sample: Forecash never moves money. */

type Staff = { id: string; name: string; nameBn: string; role: Bi; salary: number; left: boolean; bonus: number };

const START: Staff[] = [
  { id: 's1', name: 'Salma Akter', nameBn: 'সালমা আক্তার', role: { en: 'Accounts', bn: 'হিসাব' }, salary: 22_000, left: false, bonus: 0 },
  { id: 's2', name: 'Jamal Hossain', nameBn: 'জামাল হোসেন', role: { en: 'Cutting master', bn: 'কাটিং মাস্টার' }, salary: 18_000, left: false, bonus: 0 },
  { id: 's3', name: 'Ruma Begum', nameBn: 'রুমা বেগম', role: { en: 'Tailor', bn: 'দর্জি' }, salary: 12_000, left: false, bonus: 0 },
  { id: 's4', name: 'Kamal Uddin', nameBn: 'কামাল উদ্দিন', role: { en: 'Delivery', bn: 'ডেলিভারি' }, salary: 8_000, left: false, bonus: 0 },
];

// Earlier this year each person got two Eid bonuses of half a month's salary (sample history).
const EARLIER_BONUS_SHARE = 1;

export function Payroll() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const pick = (b: Bi) => (bn ? b.bn : b.en);
  const [staff, setStaff] = useState<Staff[]>(START);
  const [paid, setPaid] = useState<number | null>(null);
  const [pct, setPct] = useState('50');
  const [slipId, setSlipId] = useState('s3');
  const [flash, show] = useFlash();

  const active = staff.filter((s) => !s.left);
  const salaries = active.reduce((n, s) => n + s.salary, 0);
  const bonuses = active.reduce((n, s) => n + s.bonus, 0);
  const dueNow = salaries + bonuses;
  const pctNum = Math.max(0, Math.min(200, Number(latin(pct)) || 0));
  const bonusPreview = active.reduce((n, s) => n + Math.round((s.salary * pctNum) / 100), 0);
  const bonusAdded = bonuses > 0;

  const set = (id: string, patch: Partial<Staff>) => setStaff((ss) => ss.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const addBonus = () => { setStaff((ss) => ss.map((s) => (s.left ? s : { ...s, bonus: Math.round((s.salary * pctNum) / 100) }))); setPaid(null); };
  const slip = staff.find((s) => s.id === slipId) ?? staff[0];
  const yearTotal = slip.salary * 11 + slip.salary * EARLIER_BONUS_SHARE + slip.bonus;

  return (
    <div className="page">
      <section className="fig">
        <div>
          <span className="fig-label"><Ico name="wage" size={20} /> {bn ? 'এই মাসের বেতন' : 'Salaries this month'}</span>
          <CountUp className="fig-num" value={paid ?? dueNow} />
        </div>
        <div className="fig-side">
          <Listen text={{ en: 'Salaries this month are sixty thousand taka for four staff. They are due on the thirteenth of December.', bn: 'এই মাসে চারজন কর্মীর বেতন ষাট হাজার টাকা। ১৩ ডিসেম্বরের মধ্যে দিতে হবে।' }} />
          {paid !== null
            ? <Stamp kind="paid" big land label={bn ? 'পরিশোধ · ২৮ নভে' : 'Paid · 28 Nov'} />
            : <Stamp kind="due" big land label={bn ? 'শেষ দিন ১৩ ডিসে' : 'Due 13 Dec'} />}
        </div>
      </section>

      <section className="block" aria-labelledby="staff-h">
        <div className="block-h">
          <h2 id="staff-h"><Ico name="users" /> {bn ? 'কর্মী' : 'Staff'}</h2>
          <span className="muted small">{bn ? `${digits(active.length, true)} জন কাজ করছেন` : `${active.length} working`}</span>
        </div>
        <div className="tbl-wrap">
          <table className="tbl fx-stack">
            <thead><tr><th>{bn ? 'নাম' : 'Name'}</th><th className="num">{bn ? 'মাসিক বেতন' : 'Monthly salary'}</th><th>{bn ? 'অবস্থা' : 'Status'}</th><th><span className="sr">{bn ? 'কাজ' : 'Action'}</span></th></tr></thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.id} className={s.left ? 'off' : ''}>
                  <td className="fx-who-cell"><b>{bn ? s.nameBn : s.name}</b><small>{pick(s.role)}{s.bonus > 0 && !s.left ? ` · ${bn ? 'বোনাস' : 'bonus'} ${taka(s.bonus, lang)}` : ''}</small></td>
                  <td className="num mono">{taka(s.salary, lang)}</td>
                  <td>{s.left ? <Stamp kind="info" label={bn ? 'চলে গেছেন' : 'Left'} tilt={-3} />
                    : paid !== null ? <Stamp kind="paid" tilt={-3} />
                    : <Stamp kind="due" tilt={-3} />}</td>
                  <td>
                    {s.left
                      ? <button className="btn ghost sm" onClick={() => set(s.id, { left: false })}>{bn ? 'ফিরিয়ে আনুন' : 'Undo'}</button>
                      : <button className="btn ghost sm" onClick={() => { set(s.id, { left: true, bonus: 0 }); setPaid(null); }}>{bn ? 'চলে গেছেন' : 'Mark as left'}</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="fx-total"><span>{bn ? 'এখন দিতে হবে' : 'To pay now'}{bonusAdded ? (bn ? ' (বোনাসসহ)' : ' (with bonus)') : ''}</span><b>{taka(dueNow, lang)}</b></div>
        {paid === null ? (
          <div className="fx-actions">
            <button className="btn primary" disabled={dueNow === 0} onClick={() => setPaid(dueNow)}><Ico name="coins" size={18} /> {bn ? `বেতন দিন · ${taka(dueNow, lang)}` : `Pay salaries · ${taka(dueNow, lang)}`}</button>
          </div>
        ) : (
          <div className="fx-card glow">
            <ul className="ledger">
              <li>
                <span className="ic"><Ico name="wage" /></span>
                <span className="lbl"><b>{bn ? 'বেতন · নভেম্বর' : 'Salaries · November'}</b><small>{bn ? 'নগদ খরচ হিসেবে লেখা হয়েছে · আজ' : 'Booked as cash out · today'}</small></span>
                <span className="amt neg">−{taka(paid, lang)}</span>
                <Stamp kind="saved" land />
              </li>
            </ul>
            <Sample on text={{ en: 'Sample only: booked on this screen. Pay your staff yourself; Forecash never moves money.', bn: 'নমুনা মাত্র: শুধু এই স্ক্রিনে লেখা হয়েছে। কর্মীদের আপনি নিজে দিন; Forecash কখনো টাকা পাঠায় না।' }} />
            <div className="fx-actions"><button className="btn ghost sm" onClick={() => setPaid(null)}>{bn ? 'ফিরিয়ে নিন' : 'Undo'}</button></div>
          </div>
        )}
      </section>

      <div className="split">
        <Fold icon="star" title={bn ? 'সবার জন্য ঈদ বোনাস' : 'Eid bonus for everyone'}>
        <section className="block in-fold" aria-labelledby="eid-h">
          <div className="block-h"><h2 id="eid-h"><Ico name="star" /> {bn ? 'সবার জন্য ঈদ বোনাস' : 'Eid bonus for everyone'}</h2></div>
          <label className="fx-field">
            <span>{bn ? 'মাসিক বেতনের কত শতাংশ?' : 'What percent of monthly salary?'}</span>
            <span className="fx-pct">
              <input className="fx-input" inputMode="numeric" value={pct} onChange={(e) => setPct(e.target.value)} aria-label={bn ? 'বোনাসের শতাংশ' : 'Bonus percent'} />
              <b>%</b>
              <span className="fx-chips">
                {['50', '100'].map((p) => <button key={p} type="button" className="fx-chip" aria-pressed={latin(pct) === p} onClick={() => setPct(p)}>{digits(p, bn)}%</button>)}
              </span>
            </span>
          </label>
          <ul className="fx-list">
            {active.map((s) => (
              <li key={s.id} className="fx-item">
                <span className="ic"><Ico name="wage" /></span>
                <div className="lbl"><b>{bn ? s.nameBn : s.name}</b><small>{digits(pctNum, bn)}% {bn ? 'এর' : 'of'} {taka(s.salary, lang)}</small></div>
                <span className="amt">{taka(Math.round((s.salary * pctNum) / 100), lang)}</span>
              </li>
            ))}
          </ul>
          <div className="fx-total"><span>{bn ? 'মোট বোনাস' : 'Total bonus'}</span><b>{taka(bonusPreview, lang)}</b></div>
          <div className="fx-actions">
            <button className="btn primary" disabled={bonusPreview === 0} onClick={addBonus}><Ico name="add" size={18} /> {bn ? 'পরের বেতনে যোগ করুন' : 'Add to next pay'}</button>
            {bonusAdded && <button className="btn ghost" onClick={() => setStaff((ss) => ss.map((s) => ({ ...s, bonus: 0 })))}>{bn ? 'বোনাস সরান' : 'Remove bonus'}</button>}
          </div>
        </section>
        </Fold>

        <Fold icon="eye" title={bn ? 'বেতন স্লিপ: কর্মী যা দেখেন' : 'Payslip: what the employee sees'}>
        <section className="block in-fold" aria-labelledby="slip-h">
          <div className="block-h"><h2 id="slip-h"><Ico name="eye" /> {bn ? 'বেতন স্লিপ: কর্মী যা দেখেন' : 'Payslip: what the employee sees'}</h2></div>
          <div className="seg" role="group" aria-label={bn ? 'কার স্লিপ' : 'Whose payslip'}>
            {staff.map((s) => <button key={s.id} aria-pressed={s.id === slipId} onClick={() => setSlipId(s.id)}>{(bn ? s.nameBn : s.name).split(' ')[0]}</button>)}
          </div>
          <article className="fx-card glow">
            <h3><Ico name="wage" /> {bn ? slip.nameBn : slip.name}</h3>
            <span className="muted small">{pick(slip.role)} · {bn ? 'রহিম গার্মেন্টস' : 'Rahim Garments'} · {bn ? 'নভেম্বর ২০২৬' : 'November 2026'}</span>
            <dl className="fields">
              <dt>{bn ? 'মাসিক বেতন' : 'Monthly salary'}</dt><dd className="mono">{taka(slip.salary, lang)}</dd>
              <dt>{bn ? 'এবারের বোনাস' : 'Bonus this pay'}</dt><dd className="mono">{taka(slip.bonus, lang)}</dd>
              <dt>{bn ? 'এবার মোট' : 'Total this pay'}</dt><dd className="mono">{taka(slip.left ? 0 : slip.salary + slip.bonus, lang)}</dd>
              <dt>{bn ? 'এ বছর মোট' : 'Total this year'}</dt><dd className="mono pos">{taka(yearTotal, lang)}</dd>
              <dt>{bn ? 'অবস্থা' : 'Status'}</dt><dd>{slip.left ? <Stamp kind="info" label={bn ? 'চলে গেছেন' : 'Left'} /> : paid !== null ? <Stamp kind="paid" /> : <Stamp kind="due" />}</dd>
            </dl>
            <p className="muted small">{bn ? 'এ বছর মোট = জানুয়ারি থেকে নভেম্বরের বেতন + দুই ঈদের বোনাস + এবারের বোনাস।' : 'Total this year = salary January to November + two earlier Eid bonuses + this bonus.'}</p>
            <div className="fx-actions">
              <button className="btn ghost" onClick={() => show('link')}><Ico name="link" size={18} /> {bn ? 'গোপন স্লিপ লিংক কপি' : 'Copy private payslip link'}</button>
            </div>
            <Sample on={flash === 'link'} text={{ en: 'Sample only: no link was made. A real link would show this person only their own payslip.', bn: 'নমুনা মাত্র: কোনো লিংক তৈরি হয়নি। আসল লিংকে কর্মী শুধু নিজের স্লিপ দেখবেন।' }} />
          </article>
        </section>
        </Fold>
      </div>
    </div>
  );
}
