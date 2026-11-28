import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { CashChart, type Series } from '../components/CashChart';
import { CountUp, Listen, Stamp } from '../components/Memo';
import { RESERVE, planA, plans, project, realistic } from '../data';
import { taka, useLang } from '../i18n';

const DUE_DAY = 4; // Dhaka Fashion's invoice is due on 2 Dec; cash lands on day 4 at the earliest

export function Radar() {
  const { t, lang } = useLang();
  const bn = lang === 'bn';
  const [view, setView] = useState<'cases' | 'plan'>('cases');
  const [late, setLate] = useState(8);
  const [accepted, setAccepted] = useState(false);

  const whatIf = useMemo(() => project(realistic.map((m) => (m.label.startsWith('Dhaka Fashion') ? { ...m, day: DUE_DAY + late } : m))), [late]);
  const shortDays = whatIf.filter((v) => v < RESERVE).length;
  const lowest = Math.min(...whatIf);

  const series: Series[] = view === 'cases'
    ? [{ name: bn ? `ঢাকা ফ্যাশন ${late} দিন দেরিতে` : `Dhaka Fashion pays ${late} days late`, values: whatIf, color: 'var(--carbon)' },
      { name: bn ? 'সময়মতো দিলে' : 'If they paid on time', values: project(realistic.map((m) => (m.label.startsWith('Dhaka Fashion') ? { ...m, day: DUE_DAY } : m))), color: 'var(--muted)', dashed: true }]
    : [{ name: bn ? 'পরিকল্পনা A সহ' : 'With plan A', values: project(planA), color: 'var(--ok)' },
      { name: bn ? 'পরিকল্পনা ছাড়া' : 'Without a plan', values: project(realistic), color: 'var(--short)', dashed: true }];

  const say = {
    en: `If Dhaka Fashion pays ${late} days late, your cash stays below the reserve for ${shortDays} days. The lowest point is ${Math.abs(lowest).toLocaleString('en-IN')} taka ${lowest < 0 ? 'in debt' : ''}. Plan A closes the whole gap.`,
    bn: `ঢাকা ফ্যাশন ${late} দিন দেরিতে দিলে ${shortDays} দিন ক্যাশ রিজার্ভের নিচে থাকবে। পরিকল্পনা A পুরো ঘাটতি মেটায়।`,
  };

  return (
    <div className="page">
      <section className="fig">
        <div>
          <span className="fig-label"><Icon name="alert" size={20} /> {bn ? 'সবচেয়ে কম ক্যাশ' : 'Lowest cash in the next 30 days'}</span>
          <CountUp className={`fig-num${lowest < RESERVE ? ' neg' : ''}`} value={lowest} ms={500} />
        </div>
        <div className="fig-side">
          <Listen text={say} />
          {shortDays > 0
            ? <Stamp kind="short" big label={bn ? `${shortDays} দিন ঘাটতি` : `${shortDays} days short`} tilt={-4} key={shortDays} land />
            : <Stamp kind="ok" big label={bn ? 'নিরাপদ' : 'Safe'} land />}
        </div>
      </section>

      <div className="whatif">
        <label htmlFor="late"><Icon name="clock" /> {bn ? 'ঢাকা ফ্যাশন কত দিন দেরিতে দেবে?' : 'What if Dhaka Fashion pays late?'}</label>
        <output htmlFor="late">{late} {bn ? 'দিন' : late === 1 ? 'day' : 'days'}</output>
        <input id="late" type="range" min={0} max={14} value={late} onChange={(e) => setLate(Number(e.target.value))} disabled={view === 'plan'} />
        <p>{bn ? 'তারা সাধারণত ৮ দিন দেরিতে দেয়। স্লাইড করে দেখুন ক্যাশ কীভাবে বদলায়।' : 'They usually pay 8 days late. Slide to see how their delay moves your cash.'}</p>
      </div>

      <section className="block">
        <div className="block-h">
          <h2><Icon name="radar" /> {view === 'cases' ? (bn ? 'আগামী ৩০ দিন' : 'Next 30 days') : (bn ? 'পরিকল্পনা A-এর পরে' : 'After rescue plan A')}</h2>
          <div className="seg" role="group" aria-label="Chart view">
            <button aria-pressed={view === 'cases'} onClick={() => setView('cases')}>{bn ? 'পূর্বাভাস' : 'Outlook'}</button>
            <button aria-pressed={view === 'plan'} onClick={() => setView('plan')}>{bn ? 'পরিকল্পনা A সহ' : 'With plan A'}</button>
          </div>
        </div>
        <CashChart key={view} series={series} markBreach={view === 'cases'} />
        <div className="legend">{series.map((s) => <span key={s.name}><i style={{ background: s.color }} /> {s.name}</span>)}</div>
      </section>

      <section className="block">
        <div className="block-h"><h2><Icon name="spark" /> {t('Rescue plans')}</h2><span className="muted small">{bn ? 'প্রতিটি সংখ্যা হিসাব করে বের করা' : 'Every number comes from the cash engine'}</span></div>
        <div className="plans">
          {plans.map((p, i) => (
            <article key={p.id} className={`quote-slip${i === 0 ? ' best' : ''}`}>
              {i === 0 ? <Stamp kind="best" tilt={6} /> : <Stamp kind="watch" label={bn ? `${p.closes}% মেটায়` : `Closes ${p.closes}%`} tilt={5} />}
              <span className="serial">{bn ? 'পরিকল্পনা' : 'Plan'} {p.id}</span>
              <h3>{bn ? p.titleBn : p.title}</h3>
              <ol>{p.steps.map((s) => <li key={s}>{s}</li>)}</ol>
              <div className="qs-foot">
                <div><small>{bn ? 'সর্বনিম্ন ব্যালেন্স' : 'Lowest balance'}</small><b className={p.lowest >= RESERVE ? 'pos' : 'neg'}>{taka(p.lowest, lang)}</b></div>
                <div><small>{bn ? 'খরচ' : 'Cost'}</small><b>{p.cost}</b></div>
              </div>
              {i === 0 && (accepted
                ? <p className="okline"><Stamp kind="saved" land label={bn ? 'গৃহীত' : 'Accepted'} /> {bn ? '৩টি কাজ যোগ হয়েছে। আপনার অনুমতি ছাড়া কিছু পাঠানো হবে না।' : '3 tasks added. Nothing is sent without your tap.'}</p>
                : <button className="btn primary" onClick={() => { setAccepted(true); setView('plan'); }}><Icon name="check" size={18} /> {bn ? 'পরিকল্পনা A নিন' : 'Accept plan A'}</button>)}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
