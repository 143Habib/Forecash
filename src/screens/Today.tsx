import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { DayStrip, Stamp, type DayEvent } from '../components/Memo';
import { DecisionDeck, Fold } from '../components/Simple';
import { Action, Figure, List, Picto, Row, SectionHead, Seg, useWide } from '../components/Kit';
import { startTour } from '../components/Tour';
import { RESERVE, START_CASH, dayDate, planA, realistic } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';
import { live, useLive } from '../live';
import { speak } from '../speak';

// Short names and pictures for the forecast's planned movements, matched by day.
const MOVES: Record<number, { en: string; bn: string; icon: string }> = {
  2: { en: 'Transport & tea', bn: 'যাতায়াত ও চা', icon: 'truck' },
  6: { en: 'Karim Textile: fabric bill', bn: 'করিম টেক্সটাইল: কাপড়ের বিল', icon: 'tear' },
  10: { en: 'Shop rent', bn: 'দোকান ভাড়া', icon: 'shop' },
  12: { en: 'Dhaka Fashion pays', bn: 'ঢাকা ফ্যাশন দেবে', icon: 'users' },
  15: { en: 'Staff wages', bn: 'কর্মীদের বেতন', icon: 'wage' },
  18: { en: 'Shapla Traders pays', bn: 'শাপলা ট্রেডার্স দেবে', icon: 'users' },
  25: { en: 'Lotus Apparel export order', bn: 'লোটাস অ্যাপারেলের রপ্তানি অর্ডার', icon: 'globe' },
};

// With plan A on, these days mean something else.
const PLAN_MOVES: Record<string, { en: string; bn: string; icon: string }> = {
  'Dhaka Fashion (collected early)': { en: 'Dhaka Fashion pays early', bn: 'ঢাকা ফ্যাশন আগে দেবে', icon: 'users' },
  'Karim Textile: first half': { en: 'Karim Textile: first half', bn: 'করিম টেক্সটাইল: প্রথম ভাগ', icon: 'tear' },
  'Bank SME loan (net of fee)': { en: 'Bank SME loan arrives', bn: 'ব্যাংকের ঋণ আসবে', icon: 'bank' },
  'Karim Textile: second half': { en: 'Karim Textile: second half', bn: 'করিম টেক্সটাইল: দ্বিতীয় ভাগ', icon: 'tear' },
};

/** Four big pictures, for a day when that is all you want to see. */
function SimpleHome({ say, short }: { say: { en: string; bn: string }; short: boolean }) {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);
  return (
    <div className="lv-simple">
      <a className="plate" href="#/app/counter"><Picto name="sale" /> {bn ? 'টাকা এলো' : 'Money came in'}</a>
      <a className="plate" href="#/app/add"><Picto name="wages" /> {bn ? 'টাকা গেল' : 'Money went out'}</a>
      <a className={`plate${short ? ' warn' : ''}`} href="#/app/radar"><Icon name={short ? 'alert' : 'radar'} /> {bn ? 'সামনে কী' : 'What is ahead'}</a>
      <button className="plate" onClick={() => { stop.current(); stop.current = speak(say, lang, () => {}); }}><Icon name="speaker" /> {bn ? 'শুনুন' : 'Listen'}</button>
    </div>
  );
}

export function Today() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const wide = useWide();
  const [span, setSpan] = useState<7 | 30>(30);
  const s = useLive();
  const { values, breach, lowest } = s;
  const same = s.cash === START_CASH && !s.plan && breach === 6;
  const say = !same ? (breach < 0
    ? { en: `You have ${s.cash.toLocaleString('en-IN')} taka today. ${s.plan ? 'Plan A is on. ' : ''}Cash stays above your safe limit for the next thirty days.`, bn: s.plan ? 'পরিকল্পনা চালু আছে। আগামী ত্রিশ দিন আপনার ক্যাশ নিরাপদ সীমার ওপরে থাকবে।' : 'আগামী ত্রিশ দিন আপনার ক্যাশ নিরাপদ সীমার ওপরে থাকবে।' }
    : { en: `You have ${s.cash.toLocaleString('en-IN')} taka today. Cash falls below your safe limit on ${dayDate(breach).toDateString()}.`, bn: 'সাবধান। সামনে এক দিন আপনার ক্যাশ নিরাপদ সীমার নিচে নেমে যাবে। সমাধান দেখুন বোতামে চাপুন।' }) : {
    en: `Good morning, Rahim. You have ${START_CASH.toLocaleString('en-IN')} taka today. On Friday the fourth of December, the fabric bill takes your cash below your safe limit. A rescue plan is ready.`,
    bn: 'শুভ সকাল, রহিম। আজ আপনার হাতে দেড় লাখ টাকা আছে। চার ডিসেম্বর শুক্রবার কাপড়ের বিলের কারণে ক্যাশ নিরাপদ সীমার নিচে নেমে যাবে। সমাধানের পরিকল্পনা তৈরি আছে।',
  };
  const day = (d: number) => fmtDate(dayDate(d), lang);
  const events: DayEvent[] = [
    ...s.ahead(s.plan ? planA : realistic).map((m) => { const x = PLAN_MOVES[m.label] ?? MOVES[m.day]; return { day: m.day, amount: m.amount, icon: x.icon, label: bn ? x.bn : x.en }; }),
    ...s.extra.map((m) => ({ day: m.day, amount: m.amount, icon: 'shop', label: bn ? `নতুন মাল: ${s.items.find((i) => m.label.endsWith(i.en))?.bn ?? ''}` : m.label })),
  ];
  if (s.simple) {
    return (
      <div className="page lv">
        <Figure label={bn ? 'আজ হাতে আছে' : 'Cash in hand'} value={s.cash} />
        <SimpleHome say={say} short={breach >= 0} />
        <div className="lv-chips"><button onClick={() => live.simple(false)}><Icon name="chart" size={17} /> {bn ? 'পুরো পাতা দেখুন' : 'Show the full page'}</button></div>
      </div>
    );
  }
  return (
    <div className="page cols today">
      <div className="col-a">
        <div data-tour="cash"><Figure label={bn ? 'শুভ সকাল, রহিম। আজ হাতে আছে' : 'Good morning, Rahim. Cash in hand'} value={s.cash} say={say}>
          {s.entries.length > 0 && <span className="muted">{bn ? 'আজ সকাল থেকে' : 'Since this morning'} <b className={s.cash >= START_CASH ? 'pos' : 'neg'}>{s.cash >= START_CASH ? '+' : '−'}{taka(Math.abs(s.cash - START_CASH), lang)}</b></span>}
        </Figure></div>

        {breach < 0 ? (
          <div className="plate warn-plate is-safe" role="status">
            <span className="warn-ic"><Icon name="check" size={24} strokeWidth={2.4} /></span>
            <div>
              <b>{bn ? 'আগামী ৩০ দিন নিরাপদ' : 'Safe for the next 30 days'}</b>
              <p>{bn ? `সবচেয়ে কম হলেও ${taka(lowest, lang)} থাকবে।` : `Even on the lowest day you keep ${taka(lowest, lang)}.`}</p>
            </div>
            <Action tone="quiet" href="#/app/radar" iconEnd="arrow">{bn ? 'পরিকল্পনা দেখুন' : 'See the plan'}</Action>
          </div>
        ) : <div className="plate warn-plate" role="status">
          <span className="warn-ic"><Icon name="alert" size={24} strokeWidth={2.2} /></span>
          <div>
            <b>{bn ? `${day(breach)} টাকা কম পড়বে` : `Cash runs short on ${day(breach)}`}</b>
            <p>{breach === 6 && !s.plan ? (bn ? 'কাপড়ের বিল ৳৪,২০,০০০, গ্রাহকের টাকা আসার আগেই।' : 'A Tk 4,20,000 fabric bill comes before customers pay.') : (bn ? `সেদিন হাতে থাকবে ${taka(values[breach], lang)}।` : `You would have ${taka(values[breach], lang)} that day.`)}</p>
          </div>
          <Action href="#/app/radar" iconEnd="arrow">{bn ? 'সমাধান দেখুন' : 'See the fix'}</Action>
        </div>}

        <div className="lv-chips">
          <button onClick={startTour}><Icon name="spark" size={17} /> {bn ? '১ মিনিটের ট্যুর' : 'One-minute tour'}</button>
          <a href="#/app/research"><Icon name="globe" size={17} /> {bn ? 'ব্যবসার গবেষণা' : 'Research'}</a>
          <a href="#/app/story"><Icon name="eye" size={17} /> {bn ? 'মাসের গল্প' : 'Your month'}</a>
          <button onClick={() => live.simple(true)}><Icon name="grid" size={17} /> {bn ? 'সহজ পাতা' : 'Simple view'}</button>
        </div>

        <section className="sec today-deck">
          <SectionHead title={bn ? 'আজ আপনার সিদ্ধান্ত' : 'Your decisions today'} />
          <DecisionDeck />
        </section>
      </div>

      <div className="col-b">
        <section className="plate board" data-tour="days">
          <SectionHead title={span === 30 ? (bn ? 'আগামী ৩০ দিন' : 'Next 30 days') : (bn ? 'আগামী ৭ দিন' : 'Next 7 days')}
            note={<>{bn ? 'সর্বনিম্ন' : 'Lowest'} <b className={(span === 30 ? lowest : Math.min(...values.slice(0, 8))) < RESERVE ? 'neg' : 'pos'}>{taka(span === 30 ? lowest : Math.min(...values.slice(0, 8)), lang)}</b></>}>
            <Seg small label={bn ? 'কত দিনের পূর্বাভাস' : 'Outlook length'} value={span} onChange={setSpan}
              options={[{ id: 7 as 7 | 30, label: bn ? '৭ দিন' : '7 days' }, { id: 30 as 7 | 30, label: bn ? '৩০ দিন' : '30 days' }]} />
          </SectionHead>
          {span === 30
            ? <DayStrip key={s.plan ? 'p' : 'r'} values={values} events={events} label={bn ? 'আগামী ৩০ দিনের ক্যাশ' : 'Next 30 days of cash'} />
            : (
              <ul className="week" aria-label={bn ? 'আগামী ৭ দিনের ক্যাশ' : 'Cash for the next 7 days'}>
                {Array.from({ length: 7 }, (_, k) => k + 1).map((d, i) => {
                  const moves = events.filter((m) => m.day === d);
                  const below = values[d] < RESERVE;
                  return (
                    <li key={d} className={below ? 'below' : ''} style={{ '--i': i } as CSSProperties}>
                      <span className="d">{day(d)}</span>
                      <span className="bal">{taka(values[d], lang)}</span>
                      <span className="ok" aria-label={below ? (bn ? 'নিরাপদ সীমার নিচে' : 'Below safe limit') : (bn ? 'নিরাপদ' : 'Safe')}>
                        <Icon name={below ? 'alert' : 'check'} size={18} strokeWidth={2.4} />
                      </span>
                      {moves.map((m) => <span key={m.label} className="ev">{m.label} {m.amount < 0 ? '−' : '+'}{taka(Math.abs(m.amount), lang)}</span>)}
                    </li>
                  );
                })}
              </ul>
            )}
        </section>

        <div className="today-month">
          <Fold key={String(wide)} open={wide} icon="history" title={bn ? 'এই মাস ও সাম্প্রতিক হিসাব' : 'This month and latest records'} meta={<span className="pos">+{taka(412_000 - 386_450, lang)}</span>}>
            <div className="duo-list">
              <List plate={false} label={bn ? 'এই মাস' : 'This month'}>
                <Row icon="arrow" tone="good" title={bn ? 'আয়' : 'Money in'} sub={bn ? 'অক্টোবরের চেয়ে ৮% বেশি' : '+8% on October'} value={taka(412_000, lang)} valueTone="good" />
                <Row icon="send" title={bn ? 'খরচ' : 'Money out'} sub={bn ? 'খরচের ৬১% কাপড়' : 'Fabric is 61% of spending'} value={taka(386_450, lang)} />
                <Row icon="users" title={bn ? 'গ্রাহকের বাকি' : 'Customers owe you'} sub={s.late.length ? (bn ? `${digits(s.late.length, lang)} জন দেরি করছেন` : `${s.late.length} overdue`) : (bn ? 'কেউ দেরিতে নেই' : 'Nobody is late')} value={taka(s.owedAll, lang)} />
              </List>
              <List plate={false} label={bn ? 'সাম্প্রতিক হিসাব' : 'Latest records'}>
                {s.entries.slice(0, 3).map((e) => <Row key={e.id} icon={e.icon} title={bn ? e.bn : e.en} sub={bn ? 'আজ' : 'Today'} value={`${e.amount < 0 ? '−' : '+'}${taka(Math.abs(e.amount), lang)}`} valueTone={e.amount < 0 ? 'plain' : 'good'} />)}
                <Row icon="sms" title={bn ? 'রহিম · বিকাশ' : 'Rahim · bKash'} sub={<>{day(-3)} <Stamp kind="paid" /></>} value={`+${taka(12_000, lang)}`} valueTone="good" />
                <Row icon="bolt" title={bn ? 'বিদ্যুৎ বিল' : 'Electricity bill'} sub={<>{day(-1)} <Stamp kind="due" /></>} value={`−${taka(1_850, lang)}`} />
                <Row icon="shop" title={bn ? 'দোকান ভাড়া' : 'Shop rent'} sub={<>{day(-5)} <Stamp kind="paid" /></>} value={`−${taka(5_000, lang)}`} />
              </List>
            </div>
            <Action tone="quiet" size="sm" icon="add" href="#/app/add">{bn ? 'হিসাব যোগ করুন' : 'Add a record'}</Action>
          </Fold>
        </div>
      </div>
    </div>
  );
}
