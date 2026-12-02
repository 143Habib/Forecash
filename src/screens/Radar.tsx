import { Fragment, useMemo, useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { CashChart, type Series } from '../components/CashChart';
import { CountUp, Listen, Stamp } from '../components/Memo';
import { RESERVE, dayDate, earlyAsk, eidPlan, planA, plans, project, realistic, type Movement } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';
import { toast } from '../components/Toast';
import { Fold } from '../components/Simple';
import '../extend.css';

const DUE_DAY = 4; // Dhaka Fashion's invoice is due on 2 Dec; cash lands on day 4 at the earliest
const onTime = project(realistic.map((m) => (m.label.startsWith('Dhaka Fashion') ? { ...m, day: DUE_DAY } : m)));

/** The forecast if the chosen customers pay early (or, for a new customer, pay part in advance). */
function withAsks(ids: string[]): Movement[] {
  let moves = [...realistic];
  for (const a of earlyAsk.filter((x) => ids.includes(x.id))) {
    if (a.from === null) { moves.push({ day: a.to, amount: a.amount, label: a.name, kind: 'in' }); continue; }
    moves = moves.flatMap((m) => {
      if (!m.label.startsWith(a.match)) return [m];
      return m.amount > a.amount ? [{ ...m, amount: m.amount - a.amount }, { ...m, day: a.to, amount: a.amount }] : [{ ...m, day: a.to }];
    });
  }
  return moves;
}
const gapOf = (ids: string[]) => Math.max(0, RESERVE - Math.min(...project(withAsks(ids))));

export function Radar() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [view, setView] = useState<'cases' | 'plan'>('cases');
  const [late, setLate] = useState(8);
  const [accepted, setAccepted] = useState(false);

  const payDay = DUE_DAY + late;
  const whatIf = useMemo(() => project(realistic.map((m) => (m.label.startsWith('Dhaka Fashion') ? { ...m, day: payDay } : m))), [payDay]);
  const lowest = Math.min(...whatIf);
  const lowDay = whatIf.indexOf(lowest);
  const gapStart = whatIf.findIndex((v) => v < RESERVE);
  const gapEnd = whatIf.length - 1 - [...whatIf].reverse().findIndex((v) => v < RESERVE);
  const shortDays = whatIf.filter((v) => v < RESERVE).length;
  const need = Math.max(0, RESERVE - lowest); // what it takes to keep the reserve on the worst day
  const top = view === 'plan' ? plans[0].lowest : lowest; // the big number turns green the moment the plan is on
  const day = (d: number) => fmtDate(dayDate(d), lang);

  const series: Series[] = view === 'cases'
    ? [{ name: bn ? `ঢাকা ফ্যাশন ${digits(late, lang)} দিন দেরিতে` : `Dhaka Fashion pays ${late} days late`, values: whatIf, color: 'var(--carbon)' },
      { name: bn ? 'সময়মতো দিলে' : 'If they paid on time', values: onTime, color: 'var(--muted)', dashed: true }]
    : [{ name: bn ? 'পরিকল্পনা A সহ' : 'With plan A', values: project(planA), color: 'var(--ok)' },
      { name: bn ? 'পরিকল্পনা ছাড়া' : 'Without a plan', values: project(realistic), color: 'var(--short)', dashed: true }];

  const say = {
    en: `If Dhaka Fashion pays ${late} days late, your cash is lowest on ${dayDate(lowDay).toDateString()}, at ${Math.abs(lowest).toLocaleString('en-IN')} taka ${lowest < 0 ? 'in debt' : ''}. You would need ${need.toLocaleString('en-IN')} taka to keep your safe limit. Plan A closes the whole gap.`,
    bn: `ঢাকা ফ্যাশন ${digits(late, 'bn')} দিন দেরিতে দিলে ${day(lowDay)} ক্যাশ সবচেয়ে কম হবে। নিরাপদ সীমা ঠিক রাখতে ${taka(need, 'bn')} দরকার। পরিকল্পনা A পুরো ঘাটতি মেটায়।`,
  };

  const planCard = (i: number) => {
    const p = plans[i];
    return (
            <article className={`quote-slip${i === 0 ? ' best' : ''}`}>
              {i === 0 ? <Stamp kind="best" /> : <Stamp kind="watch" label={bn ? `${digits(p.closes, lang)}% মেটায়` : `Closes ${p.closes}%`} />}
              <h3><span className="plan-id">{bn ? 'পরিকল্পনা' : 'Plan'} {p.id} ·</span> {bn ? p.titleBn : p.title}</h3>
              <ol>{(bn ? p.stepsBn : p.steps).map((s) => <li key={s}>{s}</li>)}</ol>
              <div className="qs-foot">
                <div><small>{bn ? 'সর্বনিম্ন ব্যালেন্স' : 'Lowest balance'}</small><b className={p.lowest >= RESERVE ? 'pos' : 'neg'}>{taka(p.lowest, lang)}</b></div>
                <div><small>{bn ? 'খরচ' : 'Cost'}</small><b className="txt">{bn ? p.costBn : p.cost}</b></div>
              </div>
              {i === 0 && (accepted
                ? <p className="okline"><Stamp kind="saved" land label={bn ? 'গৃহীত' : 'Accepted'} /> {bn ? '৩টি কাজ যোগ হয়েছে। আপনার অনুমতি ছাড়া কিছু পাঠানো হবে না।' : '3 tasks added. Nothing is sent without your tap.'}</p>
                : <button className="btn primary" onClick={() => { setAccepted(true); setView('plan'); }}><Icon name="check" size={18} /> {bn ? 'পরিকল্পনা A নিন' : 'Accept plan A'}</button>)}
            </article>
    );
  };

  return (
    <div className="page">
      <div className="duo">
        <div className="duo-a">
          <section className="fig">
            <div>
              <span className="fig-label"><Icon name="alert" size={20} /> {view === 'plan' ? (bn ? 'পরিকল্পনা A নিলে সবচেয়ে কম ক্যাশ' : 'Lowest cash with plan A') : (bn ? 'আগামী ৩০ দিনে সবচেয়ে কম ক্যাশ' : 'Lowest cash in the next 30 days')}</span>
              <CountUp className={`fig-num${top < RESERVE ? ' neg' : ''}`} value={top} ms={700} />
            </div>
            <div className="fig-side">
              <Listen text={say} />
              {view === 'cases' && need > 0
                ? <Stamp kind="short" land key={need} label={bn ? `ঘাটতি ${taka(need, lang)}` : `Short ${taka(need, lang)}`} />
                : <Stamp kind="ok" land label={bn ? 'নিরাপদ' : 'Safe'} />}
            </div>
          </section>

          {planCard(0)}
        </div>

        <section className="block duo-b">
          <div className="block-h">
            <h2><Icon name="radar" /> {view === 'cases' ? (bn ? 'আগামী ৩০ দিন' : 'Next 30 days') : (bn ? 'পরিকল্পনা A-এর পরে' : 'After rescue plan A')}</h2>
            <div className="seg" role="group" aria-label={bn ? 'চার্টের ধরন' : 'Chart view'}>
              <button aria-pressed={view === 'cases'} onClick={() => setView('cases')}>{bn ? 'পূর্বাভাস' : 'Outlook'}</button>
              <button aria-pressed={view === 'plan'} onClick={() => setView('plan')}>{bn ? 'পরিকল্পনা A সহ' : 'With plan A'}</button>
            </div>
          </div>
          <CashChart key={view} series={series} markBreach={view === 'cases'} />
          <div className="legend">{series.map((s) => <span key={s.name}><i style={{ background: s.color }} /> {s.name}</span>)}</div>
        </section>
      </div>

      <Fold icon="clock" title={bn ? 'গ্রাহক আরও দেরি করলে?' : 'What if a customer pays even later?'} meta={`${digits(late, lang)} ${bn ? 'দিন' : 'days'}`}>
          <div className={`whatif${view === 'plan' ? ' off' : ''}`}>
            <label htmlFor="late"><Icon name="clock" /> {bn ? 'ঢাকা ফ্যাশন কত দিন দেরিতে দেবে?' : 'What if Dhaka Fashion pays late?'}</label>
            <output htmlFor="late">{digits(late, lang)} {bn ? 'দিন' : late === 1 ? 'day' : 'days'}</output>
            <input id="late" type="range" min={0} max={14} value={late} onChange={(e) => setLate(Number(e.target.value))} disabled={view === 'plan'}
              aria-valuetext={bn ? `${digits(late, lang)} দিন দেরি` : `${late} days late`} />
            <dl className="readout" aria-live="polite">
              <div><dt>{bn ? 'টাকা আসে' : 'Their Tk 80,000 lands'}</dt><dd>{day(payDay)}</dd></div>
              <div><dt>{bn ? 'সবচেয়ে কম' : 'Lowest day'}</dt><dd className="neg">{day(lowDay)}</dd></div>
              <div><dt>{bn ? 'নিরাপদ সীমার নিচে' : 'Below safe limit'}</dt><dd>{gapStart >= 0 ? `${day(gapStart)} – ${day(gapEnd)}` : '—'} <small>({digits(shortDays, lang)} {bn ? 'দিন' : 'days'})</small></dd></div>
            </dl>
            <p>{bn ? 'তারা সাধারণত ৮ দিন দেরিতে দেয়। স্লাইড করে দেখুন ক্যাশ কীভাবে বদলায়: ঘাটতি শেষ হয় রপ্তানি অর্ডারের টাকা এলে।' : 'They usually pay 8 days late. Slide to see how their delay moves your cash; the gap only closes when the export order pays.'}</p>
          </div>
      </Fold>
      <Fold icon="bank" title={bn ? 'ঋণ ছাড়া অন্য উপায়' : 'Another way, without a loan'} meta={bn ? '৬৪% মেটায়' : 'Closes 64%'}>{planCard(1)}</Fold>
      <Fold icon="star" title={bn ? 'আগে আদায় ও ঈদের প্রস্তুতি' : 'Collect early, and get ready for Eid'}><PlanAhead /></Fold>
    </div>
  );
}

/* ---------- Plan ahead: ask for early payment, and get ready for Eid ---------- */
function PlanAhead() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [tab, setTab] = useState<'early' | 'eid'>('early');
  const [pick, setPick] = useState<string[]>(['dhaka', 'nupur']);
  const [plan, setPlan] = useState<string[] | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const day = (d: number, year = false) => fmtDate(dayDate(d), lang, year ? { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' } : undefined);
  const before = gapOf([]);
  const after = gapOf(pick);
  const pct = Math.round(((before - after) / before) * 100);
  const toggle = (id: string) => setPick((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 3 ? p : [...p, id]));

  const cost = eidPlan.costs.reduce((s, c) => s + c.amount, 0);
  const setAside = cost - eidPlan.extraSales;
  const weeks = Math.floor(eidPlan.warnDay / 7);
  const perWeek = Math.ceil(setAside / weeks / 100) * 100;

  return (
    <section className="block">
      <div className="block-h">
        <h2><Icon name="clock" /> {bn ? 'আগে থেকে প্রস্তুতি' : 'Plan ahead'}</h2>
        <div className="seg" role="group" aria-label={bn ? 'পরিকল্পনার ধরন' : 'Planner'}>
          <button aria-pressed={tab === 'early'} onClick={() => setTab('early')}><Icon name="users" size={17} /> {bn ? 'আগে আদায়' : 'Collect early'}</button>
          <button aria-pressed={tab === 'eid'} onClick={() => setTab('eid')}><Icon name="star" size={17} /> {bn ? 'ঈদুল ফিতর' : 'Eid ul-Fitr'}</button>
        </div>
      </div>

      {tab === 'early' && (plan === null
        ? (
          <div className="xt-grid2">
            <div>
              <p className="xt-sub">{bn ? 'কাদের কাছে আগে টাকা চাইবেন? (সর্বোচ্চ ৩ জন)' : 'Who will you ask to pay early? (up to 3)'}</p>
              {earlyAsk.map((a) => {
                const on = pick.includes(a.id);
                const full = !on && pick.length >= 3;
                return (
                  <label key={a.id} className={`xt-pick${on ? '' : ' off'}`}>
                    <input type="checkbox" checked={on} disabled={full} onChange={() => toggle(a.id)} />
                    <span className="xt-txt"><b>{bn ? a.nameBn : a.name}</b><small>{bn ? a.habitBn : a.habit} · {bn ? `${day(a.to)}-এর মধ্যে চান` : `ask for ${day(a.to)}`}</small></span>
                    <span className="amt pos">+{taka(a.amount, lang)}</span>
                  </label>
                );
              })}
            </div>
            <div className="xt-stack" aria-live="polite">
              <p className="xt-line">
                {after === 0
                  ? <>{bn ? 'ঘাটতি ' : 'The gap of '}<b className="neg">{taka(before, lang)}</b>{bn ? ' পুরো মিটে যায়।' : ' closes completely.'}</>
                  : <>{bn ? 'ঘাটতি ' : 'The gap shrinks from '}<b className="neg">{taka(before, lang)}</b>{bn ? ' থেকে কমে ' : ' to '}<b className={after < before ? 'pos' : 'neg'}>{taka(after, lang)}</b>{bn ? ' হয়।' : '.'}</>}
              </p>
              <div className="xt-meter" style={{ '--v': pct } as CSSProperties} role="img"
                aria-label={bn ? `ঘাটতির ${digits(pct, lang)}% মেটে` : `${pct}% of the gap closed`}><i /></div>
              <p className="xt-note"><Icon name="spark" size={16} /> {bn ? 'বাকিটা মেটাতে উপরের পরিকল্পনা A দেখুন। কাকে কী বলবেন, আপনিই ঠিক করেন।' : 'Plan A above covers the rest. You decide who to ask and how.'}</p>
              <button className="btn primary" style={{ alignSelf: 'flex-start' }} disabled={!pick.length} onClick={() => { setPlan(pick); setDone([]); }}>
                <Icon name="check" size={18} /> {bn ? 'এই পরিকল্পনা নিন' : 'Accept this plan'}
              </button>
            </div>
          </div>
        )
        : (
          <div className="xt-stack">
            <div className="xt-head">
              <p className="xt-sub"><Icon name="check" size={18} /> {bn ? `আদায়ের কাজ · ${digits(plan.length, lang)}টির ${digits(done.length, lang)}টি শেষ` : `Collection tasks · ${done.length} of ${plan.length} done`}</p>
              <button className="xt-undo" onClick={() => setPlan(null)}>{bn ? 'পরিকল্পনা বদলান' : 'Change plan'}</button>
            </div>
            <ul className="xt-list">
              {earlyAsk.filter((a) => plan.includes(a.id)).map((a) => {
                const isDone = done.includes(a.id);
                return (
                  <li key={a.id} className={isDone ? 'done' : ''}>
                    <span className="xt-ic"><Icon name="users" size={20} /></span>
                    <span className="xt-txt"><b>{bn ? `${a.nameBn}-এর কাছে ${taka(a.amount, lang)} চান` : `Ask ${a.name} for ${taka(a.amount, lang)}`}</b><small>{bn ? `${day(a.to)}-এর মধ্যে` : `by ${day(a.to)}`} · {bn ? a.habitBn : a.habit}</small></span>
                    <span className="xt-act">
                      {isDone
                        ? <><Stamp kind="paid" land label={bn ? 'শেষ' : 'Done'} /><button className="xt-undo" onClick={() => setDone((d) => d.filter((x) => x !== a.id))}>{bn ? 'ফেরান' : 'Undo'}</button></>
                        : <button className="btn ghost sm" onClick={() => setDone((d) => [...d, a.id])}><Icon name="check" size={15} /> {bn ? 'শেষ হয়েছে' : 'Mark done'}</button>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

      {tab === 'eid' && (
        <div className="xt-eid">
          <div>
            <p className="xt-sub"><Icon name="star" size={18} /> {bn ? `ঈদুল ফিতর · আনুমানিক ${day(eidPlan.eidDay, true)}` : `Eid ul-Fitr · around ${day(eidPlan.eidDay, true)}`}</p>
            <dl className="xt-kv">
              {eidPlan.costs.map((c) => (
                <Fragment key={c.en}>
                  <dt><Icon name={c.icon} size={17} /> {bn ? c.bn : c.en}</dt><dd className="neg">−{taka(c.amount, lang)}</dd>
                </Fragment>
              ))}
              <dt><Icon name="coins" size={17} /> {bn ? 'রমজানে বাড়তি বিক্রি (গত বছরের মতো)' : 'Extra Ramadan sales (like last year)'}</dt><dd className="pos">+{taka(eidPlan.extraSales, lang)}</dd>
              <dt className="tot">{bn ? 'আলাদা করে রাখুন' : 'Set aside'}</dt><dd className="tot">{taka(setAside, lang)}</dd>
            </dl>
            <p className="muted small" style={{ marginTop: 8 }}>{bn ? 'চাঁদ দেখার উপর তারিখ এক দিন আগে-পরে হতে পারে।' : 'The date can move a day with the moon sighting.'}</p>
          </div>
          <div className="xt-stack">
            <div className="xt-when">
              <span className="row small" style={{ color: 'var(--warn)', fontWeight: 700 }}><Icon name="bell" size={16} /> {bn ? '৩০ দিন আগে সতর্কতা' : 'Warning 30 days ahead'}</span>
              <b>{bn ? `${day(eidPlan.warnDay, true)} আপনাকে মনে করানো হবে` : `We will remind you on ${day(eidPlan.warnDay, true)}`}</b>
              <span className="num">{taka(setAside, lang)}</span>
              <span className="muted small">{bn ? `এখন থেকে সপ্তাহে প্রায় ${taka(perWeek, lang)} রাখলে ${digits(weeks, lang)} সপ্তাহে জমে যাবে` : `About ${taka(perWeek, lang)} a week for ${weeks} weeks gets you there`}</span>
            </div>
            <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={() => toast(bn ? 'শুধু নমুনা: সাপ্তাহিক সঞ্চয় চালু হয়নি' : 'Sample only: no weekly set-aside was started')}>
              <Icon name="coins" size={18} /> {bn ? 'সাপ্তাহিক সঞ্চয় শুরু করুন' : 'Start a weekly set-aside'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
