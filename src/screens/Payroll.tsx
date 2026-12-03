import { useState, type CSSProperties } from 'react';
import { Stamp } from '../components/Memo';
import { Fold } from '../components/Simple';
import { Action, Figure, List, Row, SectionHead, Seg, ThumbBar, useWide } from '../components/Kit';
import { Ico, Sample, digits, latin, useFlash, type Bi } from '../components/FxBits';
import { taka, useLang } from '../i18n';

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
  const wide = useWide();

  const most = Math.max(...staff.map((x) => x.salary));
  const active = staff.filter((s) => !s.left);
  const salaries = active.reduce((n, s) => n + s.salary, 0);
  const bonuses = active.reduce((n, s) => n + s.bonus, 0);
  const dueNow = salaries + bonuses;
  const pctNum = Math.max(0, Math.min(200, Number(pct) || 0));
  const bonusPreview = active.reduce((n, s) => n + Math.round((s.salary * pctNum) / 100), 0);
  const bonusAdded = bonuses > 0;

  const set = (id: string, patch: Partial<Staff>) => setStaff((ss) => ss.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const addBonus = () => { setStaff((ss) => ss.map((s) => (s.left ? s : { ...s, bonus: Math.round((s.salary * pctNum) / 100) }))); };
  const slip = staff.find((s) => s.id === slipId) ?? staff[0];
  const yearTotal = slip.salary * 11 + slip.salary * EARLIER_BONUS_SHARE + slip.bonus;

  return (
    <div className="page payroll">
      <Figure label={<>{bn ? 'এই মাসের বেতন' : 'Salaries this month'}{bonusAdded ? (bn ? ' (বোনাসসহ)' : ' (with bonus)') : ''}</>} value={paid ?? dueNow}
        say={{ en: 'Salaries this month are sixty thousand taka for four staff. They are due on the thirteenth of December.', bn: 'এই মাসে চারজন কর্মীর বেতন ষাট হাজার টাকা। তেরোই ডিসেম্বরের মধ্যে দিতে হবে।' }}>
        {paid !== null
          ? <Stamp kind="paid" land label={bn ? 'পরিশোধ · ২৮ নভে' : 'Paid · 28 Nov'} />
          : <Stamp kind="due" land label={bn ? 'শেষ দিন ১৩ ডিসে' : 'Due 13 Dec'} />}
      </Figure>

      <section className="sec" aria-labelledby="staff-h">
        <SectionHead id="staff-h" title={bn ? 'কর্মী' : 'Staff'} note={bn ? `${digits(active.length, true)} জন কাজ করছেন` : `${active.length} working`} />
        <ul className="envs">
          {staff.map((x, k) => {
            const state = x.left ? 'gone' : paid !== null ? 'sealed' : 'open';
            return (
              <li key={x.id} className={`env is-${state}`} style={{ '--i': k, '--cash': 0.4 + 0.6 * (x.salary / most) } as CSSProperties}>
                <div className="env-art" aria-hidden="true">
                  <i className="env-back" /><i className="env-cash b" /><i className="env-cash" /><i className="env-front" /><i className="env-flap" />
                  <span className="env-seal"><Ico name="check" size={18} strokeWidth={2.8} /></span>
                </div>
                <div className="env-txt">
                  <b>{bn ? x.nameBn : x.name}</b>
                  <small>{pick(x.role)}{x.bonus > 0 && !x.left ? ` · ${bn ? 'বোনাস' : 'bonus'} ${taka(x.bonus, lang)}` : ''}</small>
                  <span className="env-amt">{taka(x.salary, lang)}</span>
                  <span className="sr">{x.left ? (bn ? 'চলে গেছেন' : 'Left') : paid !== null ? (bn ? 'পরিশোধ' : 'Paid') : (bn ? 'বাকি' : 'Due')}</span>
                </div>
                {x.left
                  ? <Action tone="text" size="sm" disabled={paid !== null} onClick={() => set(x.id, { left: false })}>{bn ? 'ফিরিয়ে আনুন' : 'Undo'}</Action>
                  : <Action tone="text" size="sm" disabled={paid !== null} label={`${bn ? x.nameBn : x.name}: ${bn ? 'চলে গেছেন' : 'mark as left'}`} onClick={() => set(x.id, { left: true, bonus: 0 })}>{bn ? 'চলে গেছেন' : 'Mark as left'}</Action>}
              </li>
            );
          })}
        </ul>
        {paid !== null && (
          <List>
            <Row icon="wage" tone="good" title={bn ? 'বেতন · নভেম্বর' : 'Salaries · November'} sub={bn ? 'নগদ খরচ হিসেবে লেখা হয়েছে · আজ' : 'Booked as cash out · today'} value={`−${taka(paid, lang)}`}
              action={<Action tone="text" size="sm" onClick={() => setPaid(null)}>{bn ? 'ফিরিয়ে নিন' : 'Undo'}</Action>} />
          </List>
        )}
        {paid !== null && <p className="note">{bn ? 'নমুনা মাত্র: শুধু এই স্ক্রিনে লেখা হয়েছে। কর্মীদের আপনি নিজে দিন; Forecash কখনো টাকা পাঠায় না।' : 'Sample only: booked on this screen. Pay your staff yourself; Forecash never moves money.'}</p>}
      </section>

      {paid === null && <ThumbBar><Action size="lg" block icon="coins" disabled={dueNow === 0} onClick={() => setPaid(dueNow)}>{bn ? `বেতন দেওয়া হয়েছে · ${taka(dueNow, lang)}` : `Mark salaries paid · ${taka(dueNow, lang)}`}</Action></ThumbBar>}

      <div className="folds two">
        <Fold key={`b${wide}`} open={wide} icon="star" title={bn ? 'সবার জন্য ঈদ বোনাস' : 'Eid bonus for everyone'} meta={taka(bonusPreview, lang)}>
          <div className="field">
            <label htmlFor="pct">{bn ? 'মাসিক বেতনের কত শতাংশ?' : 'What percent of monthly salary?'}</label>
            <span className="inline">
              <span className="with-unit"><input id="pct" className="input" inputMode="numeric" value={digits(pct, bn)} onChange={(e) => setPct(latin(e.target.value).replace(/\D/g, '').slice(0, 3))} /><b>%</b></span>
              {['50', '100'].map((x) => <button key={x} type="button" className="chip" aria-pressed={pct === x} onClick={() => setPct(x)}>{digits(x, bn)}%</button>)}
            </span>
          </div>
          <ul className="rows">
            {active.map((x) => <Row key={x.id} title={bn ? x.nameBn : x.name} sub={<>{digits(pctNum, bn)}% {bn ? 'এর' : 'of'} {taka(x.salary, lang)}</>} value={taka(Math.round((x.salary * pctNum) / 100), lang)} />)}
          </ul>
          <div className="act-row between">
            <span>{bn ? 'মোট বোনাস' : 'Total bonus'} <b>{taka(bonusPreview, lang)}</b></span>
            {bonusAdded
              ? <Action tone="quiet" icon="x" disabled={paid !== null} onClick={() => setStaff((ss) => ss.map((x) => ({ ...x, bonus: 0 })))}>{bn ? 'বোনাস সরান' : 'Remove bonus'}</Action>
              : <Action tone="quiet" icon="add" disabled={bonusPreview === 0 || paid !== null} onClick={addBonus}>{bn ? 'পরের বেতনে যোগ করুন' : 'Add to next pay'}</Action>}
          </div>
          {paid !== null && <p className="note">{bn ? 'এ মাসের বেতন দেওয়া হয়ে গেছে। বদলাতে চাইলে আগে “ফিরিয়ে নিন” চাপুন।' : 'This month is already paid. To change it, press Undo on the salary line first.'}</p>}
        </Fold>

        <Fold key={`s${wide}`} open={wide} icon="eye" title={bn ? 'বেতন স্লিপ: কর্মী যা দেখেন' : 'Payslip: what the employee sees'}>
          <Seg label={bn ? 'কার স্লিপ' : 'Whose payslip'} value={slipId} onChange={setSlipId} options={staff.map((x) => ({ id: x.id, label: (bn ? x.nameBn : x.name).split(' ')[0] }))} />
          <article className="payslip">
            <header><b>{bn ? slip.nameBn : slip.name}</b><small>{pick(slip.role)} · {bn ? 'রহিম গার্মেন্টস' : 'Rahim Garments'} · {bn ? 'নভেম্বর ২০২৬' : 'November 2026'}</small></header>
            <dl className="facts">
              <dt>{bn ? 'মাসিক বেতন' : 'Monthly salary'}</dt><dd>{taka(slip.salary, lang)}</dd>
              <dt>{bn ? 'এবারের বোনাস' : 'Bonus this pay'}</dt><dd>{taka(slip.bonus, lang)}</dd>
              <dt>{bn ? 'এবার মোট' : 'Total this pay'}</dt><dd>{taka(slip.left ? 0 : slip.salary + slip.bonus, lang)} {slip.left ? <Stamp kind="info" label={bn ? 'চলে গেছেন' : 'Left'} /> : paid !== null ? <Stamp kind="paid" /> : <Stamp kind="due" />}</dd>
              <dt>{bn ? 'এ বছর মোট' : 'Total this year'}</dt><dd className="pos">{taka(yearTotal, lang)}</dd>
            </dl>
            <p className="note">{bn ? 'এ বছর মোট = জানুয়ারি থেকে নভেম্বরের বেতন + দুই ঈদের বোনাস + এবারের বোনাস।' : 'Total this year = salary January to November + two earlier Eid bonuses + this bonus.'}</p>
          </article>
          <div className="act-row"><Action tone="quiet" icon="link" onClick={() => show('link')}>{bn ? 'গোপন স্লিপ লিংক কপি' : 'Copy private payslip link'}</Action></div>
          <Sample on={flash === 'link'} text={{ en: 'Sample only: no link was made. A real link would show this person only their own payslip.', bn: 'নমুনা মাত্র: কোনো লিংক তৈরি হয়নি। আসল লিংকে কর্মী শুধু নিজের স্লিপ দেখবেন।' }} />
        </Fold>
      </div>
    </div>
  );
}
