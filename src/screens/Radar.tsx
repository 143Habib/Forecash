import { Fragment, useMemo, useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { CashChart, type Series } from '../components/CashChart';
import { Stamp } from '../components/Memo';
import { Action, Figure, Row, SectionHead, Seg, ThumbBar, useWide } from '../components/Kit';
import { RESERVE, dayDate, earlyAsk, eidPlan, planA, plans, project, realistic, type Movement } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';
import { toast } from '../components/Toast';
import { Fold } from '../components/Simple';
import { live, useLive } from '../live';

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
const STEP_ICON = ['users', 'tear', 'bank'];
// One scale for every view, so plan A is seen lifting the road and not just redrawing it.
const ALL = [...project(realistic), ...project(planA), ...onTime];
const DOMAIN: [number, number] = [Math.min(...ALL), Math.max(...ALL)];
const gapOf = (ids: string[]) => Math.max(0, RESERVE - Math.min(...project(withAsks(ids))));

export function Radar() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const s = useLive();
  const accepted = s.plan;
  const [view, setView] = useState<'cases' | 'plan'>(accepted ? 'plan' : 'cases');
  const [late, setLate] = useState(8);
  // What was recorded today, and any stock on order, moves every version of the month.
  const base = project(accepted ? planA : realistic), shift = s.values.map((v, d) => v - base[d]);
  const now = (xs: number[]) => xs.map((v, d) => v + shift[d]);
  const wide = useWide();

  const payDay = DUE_DAY + late;
  const planned = now(project(planA)), plannedLow = Math.min(...planned);
  const whatIf = now(useMemo(() => project(realistic.map((m) => (m.label.startsWith('Dhaka Fashion') ? { ...m, day: payDay } : m))), [payDay]));
  const lowest = Math.min(...whatIf);
  const lowDay = whatIf.indexOf(lowest);
  const gapStart = whatIf.findIndex((v) => v < RESERVE);
  const gapEnd = whatIf.length - 1 - [...whatIf].reverse().findIndex((v) => v < RESERVE);
  const shortDays = whatIf.filter((v) => v < RESERVE).length;
  const need = Math.max(0, RESERVE - lowest); // what it takes to keep the reserve on the worst day
  const top = view === 'plan' ? plannedLow : lowest; // the big number turns green the moment the plan is on
  const day = (d: number) => fmtDate(dayDate(d), lang);

  const series: Series[] = view === 'cases'
    ? [{ name: bn ? `ঢাকা ফ্যাশন ${digits(late, lang)} দিন দেরিতে` : `Dhaka Fashion pays ${late} days late`, values: whatIf, color: 'var(--danger)' },
      { name: bn ? 'সময়মতো দিলে' : 'If they paid on time', values: now(onTime), color: 'var(--muted)', dashed: true }]
    : [{ name: bn ? 'পরিকল্পনা A সহ' : 'With plan A', values: planned, color: 'var(--ok)' },
      { name: bn ? 'পরিকল্পনা ছাড়া' : 'Without a plan', values: now(project(realistic)), color: 'var(--short)', dashed: true }];

  const moved = shift.some((x) => x !== 0);
  const say = view === 'plan' && plannedLow >= RESERVE ? { en: `With plan A your lowest cash in the next thirty days is ${plannedLow.toLocaleString('en-IN')} taka. You stay above your safe limit.`, bn: 'পরিকল্পনা চালু আছে। আগামী ত্রিশ দিন আপনার ক্যাশ নিরাপদ সীমার ওপরে থাকবে।' }
    : moved ? { en: `Your cash is lowest at ${lowest.toLocaleString('en-IN')} taka. Plan A closes the gap.`, bn: 'সামনে এক দিন আপনার ক্যাশ নিরাপদ সীমার নিচে নেমে যাবে। পরিকল্পনাটি নিলে ঘাটতি মিটবে।' } : {
    en: `If Dhaka Fashion pays ${late} days late, your cash is lowest on ${dayDate(lowDay).toDateString()}, at ${Math.abs(lowest).toLocaleString('en-IN')} taka ${lowest < 0 ? 'in debt' : ''}. You would need ${need.toLocaleString('en-IN')} taka to keep your safe limit. Plan A closes the whole gap.`,
    bn: `ঢাকা ফ্যাশন ${digits(late, 'bn')} দিন দেরিতে দিলে ${day(lowDay)} ক্যাশ সবচেয়ে কম হবে। নিরাপদ সীমা ঠিক রাখতে ${taka(need, 'bn')} দরকার। পরিকল্পনা A পুরো ঘাটতি মেটায়।`,
  };

  const planBody = (i: number) => {
    const p = plans[i];
    return (
      <>
        <ol className={`plan-steps${i === 0 && accepted ? ' is-on' : ''}`}>
          {(bn ? p.stepsBn : p.steps).map((t, k) => (
            <li key={t} style={{ '--i': k } as CSSProperties}><span><Icon name={i === 0 && accepted ? 'check' : i === 1 && k === 2 ? 'alert' : STEP_ICON[k]} size={19} strokeWidth={2.1} /></span>{t}</li>
          ))}
        </ol>
        <dl className="pair">
          <div><dt>{bn ? 'সর্বনিম্ন ব্যালেন্স' : 'Lowest balance'}</dt><dd className={(i ? p.lowest : plannedLow) >= RESERVE ? 'pos' : 'neg'}>{taka(i ? p.lowest : plannedLow, lang)}</dd></div>
          <div><dt>{bn ? 'খরচ' : 'Cost'}</dt><dd>{bn ? p.costBn : p.cost}</dd></div>
        </dl>
      </>
    );
  };

  return (
    <div className="page cols radar">
      <div className="col-a">
        <Figure label={view === 'plan' ? (bn ? 'পরিকল্পনা A নিলে সবচেয়ে কম ক্যাশ' : 'Lowest cash with plan A') : (bn ? 'আগামী ৩০ দিনে সবচেয়ে কম ক্যাশ' : 'Lowest cash in the next 30 days')}
          value={top} tone={top < RESERVE ? 'bad' : 'good'} say={say}>
          {view === 'plan' && plannedLow < RESERVE ? <Stamp kind="short" land label={bn ? `ঘাটতি ${taka(RESERVE - plannedLow, lang)}` : `Short by ${taka(RESERVE - plannedLow, lang)}`} /> : view === 'cases' && need > 0
            ? <Stamp kind="short" land key={need} label={bn ? `ঘাটতি ${taka(need, lang)}` : `Short by ${taka(need, lang)}`} />
            : <Stamp kind="ok" land label={bn ? 'নিরাপদ' : 'Safe'} />}
        </Figure>

        <section className="plate plan" data-tour="plan">
          <SectionHead title={bn ? `পরিকল্পনা A: ${plans[0].titleBn}` : `Plan A: ${plans[0].title}`} note={<Stamp kind="best" label={bn ? 'পুরো ঘাটতি মেটায়' : 'Closes the whole gap'} />} />
          {planBody(0)}
        </section>
        {accepted
          ? <p className="done-line"><span className="done-ic"><Icon name="check" size={22} strokeWidth={2.6} /></span><span><b>{bn ? 'গৃহীত' : 'Accepted'}</b> {bn ? '৩টি কাজ যোগ হয়েছে। আপনার অনুমতি ছাড়া কিছু পাঠানো হবে না।' : '3 tasks added. Nothing is sent without your tap.'}</span> <Action tone="text" size="sm" onClick={() => { live.plan(false); setView('cases'); }}>{bn ? 'ফিরিয়ে নিন' : 'Undo'}</Action></p>
          : <ThumbBar><Action block size="lg" icon="check" onClick={() => { live.plan(true); setView('plan'); }}>{bn ? 'পরিকল্পনা A নিন' : 'Accept plan A'}</Action></ThumbBar>}
      </div>

      <div className="col-b">
        <section className="plate board">
          <SectionHead title={view === 'cases' ? (bn ? 'আগামী ৩০ দিন' : 'Next 30 days') : (bn ? 'পরিকল্পনা A-এর পরে' : 'After rescue plan A')}>
            <Seg small label={bn ? 'চার্টের ধরন' : 'Chart view'} value={view} onChange={setView}
              options={[{ id: 'cases', label: bn ? 'পূর্বাভাস' : 'Outlook' }, { id: 'plan', label: bn ? 'পরিকল্পনা A সহ' : 'With plan A' }]} />
          </SectionHead>
          <CashChart series={series} domain={DOMAIN} markBreach={view === 'cases'} />
          <div className="legend">{series.map((x, k) => <span key={x.name}><i className={k ? 'dash' : ''} style={{ color: k ? x.color : undefined }} /> {x.name}</span>)}</div>
        </section>

        <div className="folds">
          <Fold key={String(wide)} open={wide} icon="clock" title={bn ? 'গ্রাহক আরও দেরি করলে?' : 'What if a customer pays even later?'} meta={`${digits(late, lang)} ${bn ? 'দিন' : 'days'}`}>
            <div className={`whatif${view === 'plan' ? ' off' : ''}`}>
              <div className="slide-top"><label htmlFor="late">{bn ? 'ঢাকা ফ্যাশন কত দিন দেরিতে দেবে?' : 'How late will Dhaka Fashion pay?'}</label>
                <output htmlFor="late">{digits(late, lang)} {bn ? 'দিন' : late === 1 ? 'day' : 'days'}</output></div>
              <input id="late" className="slider" type="range" min={0} max={14} value={late} onChange={(e) => setLate(Number(e.target.value))} disabled={view === 'plan'}
                style={{ '--v': late / 14 } as CSSProperties} aria-valuetext={bn ? `${digits(late, lang)} দিন দেরি` : `${late} days late`} />
              <dl className="pair three" aria-live="polite">
                <div><dt>{bn ? 'টাকা আসে' : 'Their Tk 80,000 lands'}</dt><dd>{day(payDay)}</dd></div>
                <div><dt>{bn ? 'সবচেয়ে কম' : 'Lowest day'}</dt><dd className="neg">{day(lowDay)}</dd></div>
                <div><dt>{bn ? 'নিরাপদ সীমার নিচে' : 'Below safe limit'}</dt><dd>{gapStart >= 0 ? `${day(gapStart)} – ${day(gapEnd)}` : '—'} <small>({digits(shortDays, lang)} {bn ? 'দিন' : 'days'})</small></dd></div>
              </dl>
              <p className="note">{bn ? 'তারা সাধারণত ৮ দিন দেরিতে দেয়। স্লাইড করে দেখুন ক্যাশ কীভাবে বদলায়: ঘাটতি শেষ হয় রপ্তানি অর্ডারের টাকা এলে।' : 'They usually pay 8 days late. Slide to see how their delay moves your cash; the gap only closes when the export order pays.'}</p>
            </div>
          </Fold>
          <Fold icon="bank" title={bn ? 'ঋণ ছাড়া অন্য উপায়' : 'Another way, without a loan'} meta={bn ? '৬৪% মেটায়' : 'Closes 64%'}>
            <h3>{bn ? `পরিকল্পনা B: ${plans[1].titleBn}` : `Plan B: ${plans[1].title}`}</h3>
            {planBody(1)}
          </Fold>
          <Fold icon="star" title={bn ? 'আগে আদায় ও ঈদের প্রস্তুতি' : 'Collect early, and get ready for Eid'}><PlanAhead /></Fold>
        </div>
      </div>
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
    <div className="stack">
      <Seg label={bn ? 'পরিকল্পনার ধরন' : 'Planner'} value={tab} onChange={setTab}
        options={[{ id: 'early', icon: 'users', label: bn ? 'আগে আদায়' : 'Collect early' }, { id: 'eid', icon: 'star', label: bn ? 'ঈদুল ফিতর' : 'Eid ul-Fitr' }]} />

      {tab === 'early' && (plan === null
        ? (
          <>
            <p className="lead">{bn ? 'কাদের কাছে আগে টাকা চাইবেন? (সর্বোচ্চ ৩ জন)' : 'Who will you ask to pay early? (up to 3)'}</p>
            <ul className="rows">
              {earlyAsk.map((a) => {
                const on = pick.includes(a.id);
                const full = !on && pick.length >= 3;
                return (
                  <li key={a.id} className={`row-item${on ? '' : ' is-off'}`}>
                    <label className="row-in pick">
                      <input type="checkbox" checked={on} disabled={full} onChange={() => toggle(a.id)} />
                      <span className="row-txt"><b>{bn ? a.nameBn : a.name}</b><small>{bn ? a.habitBn : a.habit} · {bn ? `${day(a.to)}-এর মধ্যে চান` : `ask for ${day(a.to)}`}</small></span>
                      <span className="row-val tone-good">+{taka(a.amount, lang)}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <div className="stack" aria-live="polite">
              <p className="lead">
                {after === 0
                  ? <>{bn ? 'ঘাটতি ' : 'The gap of '}<b className="neg">{taka(before, lang)}</b>{bn ? ' পুরো মিটে যায়।' : ' closes completely.'}</>
                  : <>{bn ? 'ঘাটতি ' : 'The gap shrinks from '}<b className="neg">{taka(before, lang)}</b>{bn ? ' থেকে কমে ' : ' to '}<b className={after < before ? 'pos' : 'neg'}>{taka(after, lang)}</b>{bn ? ' হয়।' : '.'}</>}
              </p>
              <div className="meter" style={{ '--v': pct } as CSSProperties} role="img"
                aria-label={bn ? `ঘাটতির ${digits(pct, lang)}% মেটে` : `${pct}% of the gap closed`}><i /></div>
              <p className="note">{bn ? 'বাকিটা মেটাতে উপরের পরিকল্পনা A দেখুন। কাকে কী বলবেন, আপনিই ঠিক করেন।' : 'Plan A above covers the rest. You decide who to ask and how.'}</p>
              <div className="act-row"><Action tone="quiet" icon="check" disabled={!pick.length} onClick={() => { setPlan(pick); setDone([]); }}>{bn ? 'এই পরিকল্পনা নিন' : 'Accept this plan'}</Action></div>
            </div>
          </>
        )
        : (
          <>
            <SectionHead title={bn ? `আদায়ের কাজ · ${digits(plan.length, lang)}টির ${digits(done.length, lang)}টি শেষ` : `Collection tasks · ${done.length} of ${plan.length} done`}>
              <Action tone="text" size="sm" onClick={() => setPlan(null)}>{bn ? 'পরিকল্পনা বদলান' : 'Change plan'}</Action>
            </SectionHead>
            <ul className="rows">
              {earlyAsk.filter((a) => plan.includes(a.id)).map((a) => {
                const isDone = done.includes(a.id);
                return (
                  <Row key={a.id} icon={isDone ? 'check' : 'users'} tone={isDone ? 'good' : 'plain'} state={isDone ? 'done' : undefined}
                    title={bn ? `${a.nameBn}-এর কাছে ${taka(a.amount, lang)} চান` : `Ask ${a.name} for ${taka(a.amount, lang)}`}
                    sub={<>{bn ? `${day(a.to)}-এর মধ্যে` : `by ${day(a.to)}`} · {bn ? a.habitBn : a.habit}</>}
                    action={isDone
                      ? <Action tone="text" size="sm" onClick={() => setDone((d) => d.filter((x) => x !== a.id))}>{bn ? 'ফেরান' : 'Undo'}</Action>
                      : <Action tone="quiet" size="sm" icon="check" onClick={() => setDone((d) => [...d, a.id])}>{bn ? 'শেষ হয়েছে' : 'Mark done'}</Action>} />
                );
              })}
            </ul>
          </>
        ))}

      {tab === 'eid' && (
        <div className="capture even">
          <div className="stack">
            <p className="lead">{bn ? `ঈদুল ফিতর · আনুমানিক ${day(eidPlan.eidDay, true)}` : `Eid ul-Fitr · around ${day(eidPlan.eidDay, true)}`}</p>
            <dl className="facts sum">
              {eidPlan.costs.map((c) => (
                <Fragment key={c.en}>
                  <dt>{bn ? c.bn : c.en}</dt><dd>−{taka(c.amount, lang)}</dd>
                </Fragment>
              ))}
              <dt>{bn ? 'রমজানে বাড়তি বিক্রি (গত বছরের মতো)' : 'Extra Ramadan sales (like last year)'}</dt><dd className="pos">+{taka(eidPlan.extraSales, lang)}</dd>
              <dt className="tot">{bn ? 'আলাদা করে রাখুন' : 'Set aside'}</dt><dd className="tot">{taka(setAside, lang)}</dd>
            </dl>
            <p className="note">{bn ? 'চাঁদ দেখার উপর তারিখ এক দিন আগে-পরে হতে পারে।' : 'The date can move a day with the moon sighting.'}</p>
          </div>
          <div className="stack">
            <p className="lead"><Icon name="bell" size={18} /> {bn ? `${day(eidPlan.warnDay, true)} আপনাকে মনে করানো হবে` : `We will remind you on ${day(eidPlan.warnDay, true)}`}</p>
            <p className="note">{bn ? `এখন থেকে সপ্তাহে প্রায় ${taka(perWeek, lang)} রাখলে ${digits(weeks, lang)} সপ্তাহে জমে যাবে` : `About ${taka(perWeek, lang)} a week for ${weeks} weeks gets you there`}</p>
            <div className="act-row"><Action tone="quiet" icon="coins" onClick={() => toast(bn ? 'শুধু নমুনা: সাপ্তাহিক সঞ্চয় চালু হয়নি' : 'Sample only: no weekly set-aside was started')}>
              {bn ? 'সাপ্তাহিক সঞ্চয় শুরু করুন' : 'Start a weekly set-aside'}
            </Action></div>
          </div>
        </div>
      )}
    </div>
  );
}
