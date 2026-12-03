// Research: the owner answers three questions, then sees who sells the same things nearby, where the shop is ahead or behind,
// and which moves earn money or lose it. Every taka figure is worked out here from the sample books and the sample shops; nothing is fetched.
import { useEffect, useState, type ReactNode } from 'react';
import { Ico } from '../components/FxBits';
import { HowItWorks } from '../components/HowItWorks';
import { Action, List, Row, SectionHead } from '../components/Kit';
import { Listen, Stamp } from '../components/Memo';
import { Fold } from '../components/Simple';
import { toast } from '../components/Toast';
import { RESERVE, dayDate, products, rivals, type Has } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';
import { live, useLive } from '../live';

const HANDLING = 1.04, ELASTIC = 1.2; // the same sample assumptions as the Insights screen
const [twill, denim] = products;
/** What a month's profit on one product changes by if its price moves from today's to `to`. */
const moved = (p: (typeof products)[number], to: number) => {
  const be = p.cost * HANDLING, units = p.sold * (1 - ELASTIC * (to / p.price - 1));
  return (to - be) * units - (p.price - be) * p.sold;
};
const SETS = 60, SET_COST = 480, SET_PRICE = 650, STOCK = SETS * SET_COST, LABEL = 'School uniforms';
const cheapest = rivals.reduce((a, r) => (r.twill < a.twill ? r : a));
const denimTo = denim.price + 10;
const UNIFORM = SETS * (SET_PRICE - SET_COST), DENIM = moved(denim, denimTo), CUT = moved(twill, cheapest.twill);
const near = (n: number) => Math.round(n / 100) * 100;

const ASK: { id: 'credit' | 'delivery' | 'late'; en: string; bn: string }[] = [
  { id: 'credit', en: 'Do you sell on credit?', bn: 'বাকিতে বিক্রি করেন?' },
  { id: 'delivery', en: 'Do you deliver?', bn: 'মাল পৌঁছে দেন?' },
  { id: 'late', en: 'Open after 8 pm?', bn: 'রাত ৮টার পর খোলা?' },
];
const ROWS: { id: Has; en: string; bn: string }[] = [
  { id: 'denim', en: 'Denim', bn: 'ডেনিম' }, { id: 'credit', en: 'Credit', bn: 'বাকি' }, { id: 'delivery', en: 'Delivery', bn: 'ডেলিভারি' },
  { id: 'late', en: 'Open late', bn: 'রাতে খোলা' }, { id: 'uniform', en: 'School uniforms', bn: 'স্কুলের পোশাক' },
];
const STEPS = [
  { en: 'Reading your books', bn: 'আপনার খাতা পড়া হচ্ছে' },
  { en: 'Finding shops like yours', bn: 'আপনার মতো দোকান খোঁজা হচ্ছে' },
  { en: 'Comparing prices', bn: 'দাম মেলানো হচ্ছে' },
  { en: 'Testing each idea on your cash', bn: 'প্রতিটি বুদ্ধি আপনার ক্যাশে মেলানো হচ্ছে' },
];
const SOURCES = [
  { en: 'Bismillah Fabrics', bn: 'বিসমিল্লাহ ফেব্রিক্স', how: 'Price on its own page, 25 Nov', howBn: 'নিজের পাতার দাম, ২৫ নভে', sure: true },
  { en: 'Nur Textiles', bn: 'নূর টেক্সটাইলস', how: 'Map listing and price board, 27 Nov', howBn: 'ম্যাপের তথ্য ও দামের বোর্ড, ২৭ নভে', sure: true },
  { en: 'Online wholesale', bn: 'অনলাইন পাইকারি', how: 'Price list, 20 Nov, getting old', howBn: 'দামের তালিকা, ২০ নভে, পুরোনো হচ্ছে', sure: false },
  { en: 'Maa Cloth Store', bn: 'মা বস্ত্রালয়', how: 'You told it the price today', howBn: 'দামটা আজ আপনি বলেছেন', sure: true },
];

/* ---------- The neighbourhood, drawn from above: one block per cell, shops raised and lit ---------- */
const CELL = 66, at = (gx: number, gy: number) => ({ x: (gx - gy) * CELL * 0.707, y: (gx + gy) * CELL * 0.3535 });
function Block({ gx, gy, h, w = 17, kind }: { gx: number; gy: number; h: number; w?: number; kind: string }) {
  const c = at(gx, gy), dx = w * 1.414, dy = w * 0.707;
  return (
    <g className={`rs-b ${kind}`} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`}>
      <path className="l" d={`M${-dx} 0 0 ${dy} 0 ${dy - h} ${-dx} ${-h}z`} /><path className="r" d={`M${dx} 0 0 ${dy} 0 ${dy - h} ${dx} ${-h}z`} />
      <path className="t" d={`M0 ${-dy - h} ${dx} ${-h} 0 ${dy - h} ${-dx} ${-h}z`} />
    </g>
  );
}
const HOUSES = Array.from({ length: 121 }, (_, i) => ({ gx: (i % 11) - 5, gy: Math.floor(i / 11) - 5, h: 5 + ((i * 37) % 11) }))
  .filter((b) => Math.hypot(b.gx, b.gy) < 5.2 && !(b.gx === 0 && b.gy === 0) && !rivals.some((r) => r.gx === b.gx && r.gy === b.gy) && (b.gx * 7 + b.gy * 3 + 40) % 6 !== 0);
const pin = (gx: number, gy: number, h: number) => { const p = at(gx, gy); return { left: `${((p.x + 360) / 720) * 100}%`, top: `${((p.y - h + 200) / 372) * 100}%` }; };

function Near({ found, busy, pick, onPick }: { found: number; busy: boolean; pick: string | null; onPick: (id: string) => void }) {
  const { lang } = useLang(); const bn = lang === 'bn';
  const all = [...HOUSES.map((b) => ({ ...b, w: 17, kind: 'home' })), { gx: 0, gy: 0, h: 46, w: 21, kind: 'you' }, ...rivals.map((r, i) => ({ gx: r.gx, gy: r.gy, h: 30, w: 19, kind: i < found ? `rival${pick === r.id ? ' on' : ''}` : 'home' }))].sort((a, b) => a.gx + a.gy - b.gx - b.gy);
  return (
    <div className={`rs-map${busy ? ' busy' : ''}`}>
      <svg viewBox="-360 -200 720 372" aria-hidden="true">
        {[0.5, 1, 1.5].map((km) => <ellipse key={km} className="rs-ring" rx={km * 207} ry={km * 103.500} />)}
        <ellipse className="rs-wave" rx="310" ry="155" />
        {all.map((b) => <Block key={`${b.gx},${b.gy}`} {...b} />)}
      </svg>
      {[0.5, 1, 1.5].map((km) => <span key={km} className="rs-km" style={{ left: '50%', top: `${((km * 103.5 + 200) / 372) * 100}%` }} aria-hidden="true">{km < 1 ? (bn ? '৫০০ মি' : '500 m') : `${digits(km, lang)} ${bn ? 'কিমি' : 'km'}`}</span>)}
      <span className="rs-pin you" style={pin(0, 0, 64)}><b>{bn ? 'আপনি' : 'You'}</b>{taka(twill.price, lang)}</span>
      {rivals.map((r, i) => i < found && (
        <button key={r.id} type="button" className="rs-pin" aria-pressed={pick === r.id} style={pin(r.gx, r.gy, 46)} onClick={() => onPick(r.id)} aria-label={`${bn ? r.nameBn : r.name}, ${bn ? r.farBn : r.far}, ${taka(r.twill, lang)}`}><b>{bn ? r.shortBn : r.short}</b>{taka(r.twill, lang)}</button>
      ))}
    </div>
  );
}

let done = false; // the report stays while the page is open, like everything else in the prototype

export function Research() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const s = useLive();
  const [step, setStep] = useState(done ? STEPS.length : -1);
  const [me, setMe] = useState<Record<'credit' | 'delivery' | 'late', boolean>>({ credit: true, delivery: false, late: false });
  const [pick, setPick] = useState<string | null>(null);
  const busy = step >= 0 && step < STEPS.length, ready = step >= STEPS.length;
  const run = () => { setPick(null); setStep(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? STEPS.length : 0); };
  useEffect(() => {
    if (ready) done = true;
    if (!busy) return;
    const t = window.setTimeout(() => setStep((n) => n + 1), step === 1 ? 1700 : 1100);
    return () => window.clearTimeout(t);
  }, [step, busy, ready]);
  const [seen, setSeen] = useState(0); // shops appear one by one
  useEffect(() => {
    if (step < 1) { setSeen(0); return; }
    if (step > 1) { setSeen(rivals.length); return; }
    const t = window.setInterval(() => setSeen((n) => Math.min(rivals.length, n + 1)), 360);
    return () => window.clearInterval(t);
  }, [step]);

  const mine = (k: Has) => (k === 'denim' ? true : k === 'uniform' ? false : me[k]);
  const have = (k: Has) => rivals.filter((r) => r.has.includes(k)).length;
  const names = (rows: typeof ROWS) => rows.map((r) => (bn ? r.bn : r.en.toLowerCase())).join(bn ? ', ' : ', ');
  const ahead = ROWS.filter((r) => mine(r.id) && have(r.id) < 3), behind = ROWS.filter((r) => !mine(r.id) && have(r.id) > 1);
  // The first day from which the whole forecast can carry the new stock.
  const planned = s.extra.some((m) => m.label === LABEL);
  const safe = s.values.findIndex((_, d) => d > 0 && s.values.slice(d).every((v) => v - STOCK >= RESERVE));
  const day = planned ? s.extra.find((m) => m.label === LABEL)!.day : safe;
  const when = day > 0 ? fmtDate(dayDate(day), lang, { day: 'numeric', month: 'short' }) : '';
  const shop = rivals.find((r) => r.id === pick);

  const ideas: { key: string; icon: string; title: string; why: string; gain: number; act?: ReactNode }[] = [
    { key: 'uniform', icon: 'spark', title: bn ? 'স্কুলের পোশাক তুলুন' : 'Sell school uniforms', gain: UNIFORM,
      why: bn ? `আশপাশে কেউ বেচে না, জানুয়ারিতে ভর্তি। মাল ${taka(STOCK, lang)}।` : `Nobody nearby sells them, and schools open in January. Stock costs ${taka(STOCK, lang)}.`,
      act: day > 0 ? (planned ? <Stamp kind="saved" label={bn ? `${when}-এর হিসাবে আছে` : `In your forecast for ${when}`} />
        : <><span className="rs-when"><Ico name="clock" size={16} /> {bn ? `${when} থেকে টাকা থাকবে` : `Your cash can carry it from ${when}`}</span><Action tone="quiet" size="sm" onClick={() => { live.ahead({ day, amount: -STOCK, label: LABEL, kind: 'out' }); toast(bn ? 'পূর্বাভাসে যোগ হয়েছে' : 'Added to your forecast', () => live.unahead(LABEL)); }}>{bn ? 'হিসাবে ধরুন' : 'Plan it'}</Action></>)
        : <span className="rs-when bad"><Ico name="clock" size={16} /> {bn ? 'আগে ক্যাশের ঘাটতি মেটান' : 'Close the cash gap first'}</span> },
    { key: 'denim', icon: 'chart', title: bn ? `ডেনিমের দাম ${taka(denimTo, lang)} করুন` : `Raise denim to ${taka(denimTo, lang)}`, gain: DENIM,
      why: bn ? `নূরের ${taka(515, lang)}, অনলাইনে ${taka(520, lang)}। তবু আপনারটাই সস্তা।` : `Nur asks ${taka(515, lang)} and online asks ${taka(520, lang)}. You are still the cheapest.` },
    { key: 'cut', icon: 'alert', title: bn ? `টুইলের দাম ${taka(cheapest.twill, lang)}-এ নামাবেন না` : `Do not cut twill to ${taka(cheapest.twill, lang)}`, gain: CUT,
      why: bn ? 'বিসমিল্লাহর দাম ধরতে গেলে লোকসান। ওরা বাকি দেয় না, আপনি দেন।' : me.credit ? 'Matching Bismillah loses money. They give no credit; you do.' : 'Matching Bismillah loses money, even with more sales.' },
  ];
  if (bn && !me.credit) ideas[2].why = 'বিসমিল্লাহর দাম ধরতে গেলে বিক্রি বাড়লেও লোকসান।';

  return (
    <div className="page lv rs">
      <div className="lv-bar">
        {ready
          ? <div><span className="muted">{bn ? 'মাসে আরও আয় হতে পারে' : 'You could earn more each month'}</span><b className="lv-sum pos">{bn ? `প্রায় ${taka(near(UNIFORM + DENIM), lang)}` : `About ${taka(near(UNIFORM + DENIM), lang)}`}</b><span className="muted">{bn ? 'নিচের প্রথম দুটি কাজ থেকে' : 'From the first two moves below'}</span></div>
          : <div><span className="muted">{bn ? 'রহিম গার্মেন্টস · কাপড়ের দোকান · কুমিল্লা' : 'Rahim Garments · cloth shop · Cumilla'}</span><b className="lv-sum">{bn ? 'আশপাশে কারা বেচে?' : 'Who sells near you?'}</b></div>}
        <div className="lv-bar-act">
          <Listen key={String(ready)} text={ready
            ? { en: 'Sell school uniforms, and raise denim by ten taka. That could earn you about fifteen thousand five hundred taka more a month. Do not cut the price of twill.', bn: 'স্কুলের পোশাক তুলুন, আর ডেনিমের দাম দশ টাকা বাড়ান। মাসে প্রায় সাড়ে পনেরো হাজার টাকা বেশি আয় হতে পারে। টুইলের দাম কমাবেন না।' }
            : { en: 'Answer three questions. Forecash then looks at the shops near you and shows how you can earn more.', bn: 'তিনটি প্রশ্নের উত্তর দিন। এরপর আশপাশের দোকান দেখে জানাবে, কীভাবে আপনার আয় বাড়তে পারে।' }} />
        </div>
      </div>

      <div className="rs-top" data-tour="research">
        <section className="plate rs-near" aria-label={bn ? 'আশপাশের দোকান' : 'Shops near you'}>
          <Near found={seen} busy={busy} pick={pick} onPick={(id) => setPick((p) => (p === id ? null : id))} />
          <p className="rs-cap" aria-live="polite">{shop
            ? <><b>{bn ? shop.nameBn : shop.name}</b> · {bn ? shop.farBn : shop.far} · {bn ? shop.noteBn : shop.note}</>
            : ready ? (bn ? 'এক মিটার টুইলের দাম। কোনো দোকানে চাপুন।' : 'Price of one metre of twill. Tap a shop.') : (bn ? 'মাঝখানে আপনার দোকান।' : 'Your shop is in the middle.')}</p>
        </section>

        <section className="plate rs-side">
          {step < 0 && (
            <>
              <SectionHead title={bn ? 'তিনটি প্রশ্ন' : 'Three questions'} note={bn ? 'পণ্য, দাম ও বিক্রি খাতা থেকেই জানা' : 'Products, prices and sales come from your books'} />
              <ul className="rs-ask">
                {ASK.map((q) => (
                  <li key={q.id}><span id={`q-${q.id}`}>{bn ? q.bn : q.en}</span>
                    <span className="rs-yn" role="group" aria-labelledby={`q-${q.id}`}>{[true, false].map((v) => <button key={String(v)} type="button" aria-pressed={me[q.id] === v} onClick={() => setMe({ ...me, [q.id]: v })}>{v ? (bn ? 'হ্যাঁ' : 'Yes') : (bn ? 'না' : 'No')}</button>)}</span></li>
                ))}
              </ul>
              <Action size="lg" block icon="search" onClick={run}>{bn ? 'আমার ব্যবসা গবেষণা করো' : 'Research my business'}</Action>
            </>
          )}
          {busy && (
            <ol className="rs-steps" aria-live="polite">
              {STEPS.map((x, i) => <li key={x.en} className={i < step ? 'ok' : i === step ? 'now' : ''}><span>{i < step && <Ico name="check" size={18} strokeWidth={2.4} />}</span>{bn ? x.bn : x.en}</li>)}
            </ol>
          )}
          {ready && (
            <>
              <SectionHead title={bn ? 'কী করবেন, কী করবেন না' : 'What to do, and what not to'} />
              <ul className="rs-ideas">
                {ideas.map((x) => (
                  <li key={x.key} className={x.gain < 0 ? 'no' : ''}>
                    <span className="rs-ic"><Ico name={x.gain < 0 ? 'x' : 'check'} size={18} strokeWidth={2.6} /></span>
                    <div><b>{x.title}</b><p>{x.why}</p>{x.act && <div className="rs-act">{x.act}</div>}</div>
                    <strong>{x.gain < 0 ? '−' : '+'}{taka(near(Math.abs(x.gain)), lang)}<small>{bn ? 'মাসে' : 'a month'}</small></strong>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      {ready && (
        <div className="rs-low">
          <section className="plate rs-vs">
            <SectionHead title={bn ? 'আপনি আর ওরা' : 'You and them'} />
            <table>
              <thead><tr><td />{<th scope="col" className="me">{bn ? 'আপনি' : 'You'}</th>}{rivals.map((r) => <th key={r.id} scope="col" className={pick === r.id ? 'on' : ''}>{bn ? r.shortBn : r.short}</th>)}</tr></thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.id}><th scope="row">{bn ? r.bn : r.en}</th>
                    {[mine(r.id), ...rivals.map((x) => x.has.includes(r.id))].map((v, i) => <td key={i} className={i ? (pick === rivals[i - 1].id ? 'on' : '') : 'me'}><span className={v ? 'y' : 'n'} role="img" aria-label={v ? (bn ? 'আছে' : 'Yes') : (bn ? 'নেই' : 'No')}>{v && <Ico name="check" size={18} strokeWidth={2.6} />}</span></td>)}</tr>
                ))}
              </tbody>
            </table>
            <p className="rs-sum">{ahead.length > 0 && <><b className="pos">{bn ? 'এগিয়ে:' : 'Ahead:'}</b> {names(ahead)}. </>}{behind.length > 0 && <><b className="bad">{bn ? 'পিছিয়ে:' : 'Behind:'}</b> {names(behind)}. </>}<b>{bn ? 'কারও নেই:' : 'Nobody has:'}</b> {names(ROWS.filter((r) => !have(r.id)))}.</p>
          </section>
          <section className="plate rs-src">
            <SectionHead title={bn ? 'তথ্য কোথা থেকে' : 'Where the facts came from'} />
            <List plate={false}>
              {SOURCES.map((x) => <Row key={x.en} title={bn ? x.bn : x.en} sub={bn ? x.howBn : x.how} action={<Stamp kind={x.sure ? 'ok' : 'watch'} label={x.sure ? (bn ? 'নিশ্চিত' : 'Checked') : (bn ? 'যাচাই করুন' : 'Check it')} />} />)}
            </List>
            <Fold icon="eye" title={bn ? 'যা পাওয়া যায়নি' : 'What it could not find'}><p className="note">{bn ? 'কোন দোকানের মাসে কত বিক্রি, তা জানা যায়নি। তাই ঘরটা ফাঁকা, আন্দাজে ভরা হয়নি।' : 'How much each shop sells in a month. It is left out, not guessed.'}</p></Fold>
            <Action tone="text" icon="history" onClick={run}>{bn ? 'আবার গবেষণা করো' : 'Research again'}</Action>
          </section>
        </div>
      )}
      <div className="rs-foot"><HowItWorks flow="research" /><p className="note">{bn ? 'দোকান, দাম ও পোশাকের হিসাব (৬০ সেট, কেনা ৳৪৮০, বেচা ৳৬৫০) বানানো নমুনা। দাম ১% বাড়লে বিক্রি ১.২% কমে ধরা হয়েছে। আসল খোঁজ এরপর তৈরি হবে।' : 'The shops, prices and the uniform figures (60 sets, bought at Tk 480, sold at Tk 650) are made-up samples. Sales are assumed to fall 1.2% for each 1% of price. The real search is built next.'}</p></div>
    </div>
  );
}
