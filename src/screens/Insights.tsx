import { useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { Listen, Stamp } from '../components/Memo';
import { Fold } from '../components/Simple';
import { toast } from '../components/Toast';
import { competitors, market, marketFresh, monthlyIn, passport, products } from '../data';
import { digits, taka, useLang } from '../i18n';
import '../extend.css';

const HANDLING = 1.04; // about 4% for transport and handling (sample assumption)
const ELASTIC = 1.2;   // sales move 1.2% the other way for each 1% of price (sample assumption)
const SHORT: Record<string, { en: string; bn: string }> = {
  'Cotton twill (per metre)': { en: 'Twill', bn: 'টুইল' },
  'Denim (per metre)': { en: 'Denim', bn: 'ডেনিম' },
  'Knit fabric (per kg)': { en: 'Knit', bn: 'নিট' },
};

// Business capability score: three factors from the owner's own books.
const FACTORS = [
  { en: 'Keeps records', bn: 'হিসাব রাখা', v: 90, w: 0.35, why: `${passport.records} records in 90 days, none edited`, whyBn: '৯০ দিনে ২১৪টি হিসাব, কোনোটি বদলানো হয়নি' },
  { en: 'Pays on time', bn: 'সময়মতো পরিশোধ', v: passport.onTime, w: 0.35, why: `${passport.onTime}% of bills paid on time`, whyBn: '৯২% বিল সময়মতো দেওয়া' },
  { en: 'Cash cushion', bn: 'ক্যাশের মজুত', v: 30, w: 0.3, why: 'Forecast dips below your safe limit for 20 days', whyBn: 'পূর্বাভাসে ২০ দিন নিরাপদ সীমার নিচে' },
];
const SCORE = Math.round(FACTORS.reduce((s, f) => s + f.v * f.w, 0));

const OPTIONS = [
  { kind: 'ok' as const, en: 'A · Safe', bn: 'A · নিরাপদ', text: 'Raise twill by Tk 15 for new orders to absorb the yarn increase. Margin stays at 21%.', textBn: 'নতুন অর্ডারে টুইলের দাম ১৫ টাকা বাড়ান। লাভ ২১%-এ থাকবে।',
    cost: 'None', costBn: 'নেই', gain: '+Tk 17,000 a month', gainBn: 'মাসে +৳১৭,০০০', effort: 1, risk: 1 },
  { kind: 'watch' as const, en: 'B · Balanced', bn: 'B · মাঝামাঝি', text: 'Keep prices; ask Karim Textile for 30-day terms on the next two bills.', textBn: 'দাম একই রাখুন; করিম টেক্সটাইলকে পরের দুটি বিলে ৩০ দিন সময় চান।',
    cost: 'None', costBn: 'নেই', gain: 'Tk 2,10,000 stays 30 days longer', gainBn: '৳২,১০,০০০ ৩০ দিন বেশি হাতে থাকে', effort: 2, risk: 2 },
  { kind: 'info' as const, en: 'C · Growth', bn: 'C · বৃদ্ধি', text: 'Take the Lotus Apparel repeat order only with a 30% advance payment.', textBn: 'লোটাস অ্যাপারেলের নতুন অর্ডার নিন শুধু ৩০% অগ্রিম পেলে।',
    cost: 'Tk 1,20,000 stock first', costBn: 'আগে ৳১,২০,০০০ মাল', gain: '+Tk 72,000 profit', gainBn: '+৳৭২,০০০ লাভ', effort: 3, risk: 2 },
];
const LEVEL = [{ en: 'Low', bn: 'কম' }, { en: 'Medium', bn: 'মাঝারি' }, { en: 'High', bn: 'বেশি' }];

function Dots({ n, bn }: { n: number; bn: boolean }) {
  return (
    <span className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
      <span className="xt-dots" aria-hidden="true">{[1, 2, 3].map((k) => <span key={k} className={k <= n ? 'on' : ''} />)}</span>
      {bn ? LEVEL[n - 1].bn : LEVEL[n - 1].en}
    </span>
  );
}

function Fresh({ days, bn }: { days: number; bn: boolean }) {
  const old = days >= 5;
  const label = days === 0 ? (bn ? 'আজ হালনাগাদ' : 'updated today')
    : bn ? `${digits(days, 'bn')} দিন আগে হালনাগাদ` : `updated ${days} day${days > 1 ? 's' : ''} ago`;
  return <span className={`xt-fresh${old ? ' old' : ''}`}><i aria-hidden="true" />{label}{old ? (bn ? ' · পুরোনো' : ' · old') : ''}</span>;
}

export function Insights() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [tab, setTab] = useState<'price' | 'growth' | 'score'>('price');
  const [pi, setPi] = useState(0);
  const [move, setMove] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const best = products.reduce((a, p) => ((p.price - p.cost) / p.price > (a.price - a.cost) / a.price ? p : a));

  const p = products[pi];
  const be = p.cost * HANDLING;
  const newPrice = p.price * (1 + move / 100);
  const units = p.sold * (1 - (ELASTIC * move) / 100);
  const profit = (newPrice - be) * units;
  const baseProfit = (p.price - be) * p.sold;
  const margin = ((newPrice - p.cost) / newPrice) * 100;
  const below = newPrice < be;

  const peak = Math.max(...monthlyIn.map((m) => m.v));
  const mom = Math.round(((monthlyIn[5].v - monthlyIn[4].v) / monthlyIn[4].v) * 100);
  const since = Math.round(((monthlyIn[5].v - monthlyIn[0].v) / monthlyIn[0].v) * 100);

  return (
    <div className="page">
      <section className="fig">
        <div>
          <span className="fig-label"><Icon name="chart" size={20} /> {bn ? 'সবচেয়ে লাভজনক: কটন টুইল' : 'Best margin: cotton twill'}</span>
          <b className="fig-num">{digits(`${Math.round(((best.price - best.cost) / best.price) * 100)}%`, lang)}</b>
        </div>
        <div className="fig-side">
          <Listen text={{ en: 'Cotton twill earns you twenty one percent. Cotton yarn is up six percent this month, so raise the twill price by fifteen taka for new orders.', bn: 'কটন টুইলে আপনার লাভ একুশ শতাংশ। এ মাসে সুতার দাম ছয় শতাংশ বেড়েছে, তাই নতুন অর্ডারে টুইলের দাম পনেরো টাকা বাড়ান।' }} />
          <Stamp kind="watch" land label={bn ? 'সুতা +৬%' : 'Yarn +6%'} />
        </div>
      </section>

      <p className="xt-acted"><Stamp kind="ok" label={bn ? 'কাজে লেগেছে' : 'It worked'} tilt={-2} />
        <span>{bn ? <>আপনি ২ নভে ডেনিমের দাম ১০ টাকা বাড়ানোর পর: লাভ <b>১৩% → ১৫%</b>, বিক্রি একই (৬৪০ মিটার)।</> : <>Since you raised denim by Tk 10 on 2 Nov: margin <b>13% → 15%</b>, sales held at 640 m.</>}</span>
      </p>

      <div className="split">
        <section className="block">
          <div className="block-h"><h2><Icon name="coins" /> {bn ? 'পণ্য ও লাভ' : 'Products & margins'}</h2></div>
          <div className="tbl-wrap">
            <table className="tbl margins">
              <thead><tr><th>{bn ? 'পণ্য' : 'Product'}</th><th className="num">{bn ? 'খরচ' : 'Cost'}</th><th className="num">{bn ? 'ব্রেক-ইভেন' : 'Break-even'}</th><th className="num">{bn ? 'দাম' : 'Price'}</th><th className="num">{bn ? 'লাভ' : 'Margin'}</th></tr></thead>
              <tbody>
                {products.map((x) => (
                  <tr key={x.name}><td><b>{bn ? SHORT[x.name].bn : SHORT[x.name].en}</b> <small className="muted">{bn ? x.nameBn.replace(/^[^(]*/, '') : x.name.replace(/^[^(]*/, '')}</small></td>
                    <td className="num mono">{taka(x.cost, lang)}</td>
                    <td className="num mono">{taka(x.cost * HANDLING, lang)}</td>
                    <td className="num mono">{taka(x.price, lang)}</td>
                    <td className="num mono">{digits(`${Math.round(((x.price - x.cost) / x.price) * 100)}%`, lang)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted small">{bn ? 'ব্রেক-ইভেন: এর নিচে বেচলে লোকসান। পরিবহন ও হ্যান্ডলিংয়ের জন্য প্রায় ৪% ধরা হয়েছে (নমুনা অনুমান)।' : 'Break-even: sell below it and you lose money. Allows about 4% for transport and handling (sample assumption).'}</p>
        </section>
        <Fold icon="globe" title={bn ? 'বাজারের খবর' : 'Market news'}>
        <section className="block in-fold">
          <div className="block-h"><h2><Icon name="globe" /> {bn ? 'বাজারের খবর' : 'Market watch'}</h2><span className="muted small">{bn ? 'সূত্রসহ' : 'With sources'}</span></div>
          <ul className="mlist">
            {market.map((m) => (
              <li key={m.item}><b>{bn ? m.itemBn : m.item}</b><span className={`move ${m.tone === 'warn' ? 'warn' : m.tone === 'good' ? 'pos' : ''}`}>{digits(m.move, lang)}</span><p>{bn ? m.noteBn : m.note} <Fresh days={marketFresh[m.item] ?? 0} bn={bn} /></p></li>
            ))}
          </ul>
          <details className="xt-panel">
            <summary><h2><Icon name="shop" size={18} /> {bn ? 'আশপাশে টুইলের দাম' : 'Nearby twill prices'}</h2><span className="xt-meta">{bn ? `আপনার ${taka(products[0].price, lang)}` : `Yours ${taka(products[0].price, lang)}`}</span><span className="xt-chev"><Icon name="arrow" size={16} /></span></summary>
            <div className="xt-body">
              <ul className="mlist" style={{ marginTop: -8 }}>
                {competitors.map((c) => (
                  <li key={c.name}><b>{bn ? c.nameBn : c.name}</b><span className={`move ${c.price > products[0].price ? 'pos' : 'warn'}`}>{taka(c.price, lang)}</span><p><Fresh days={c.fresh} bn={bn} /></p></li>
                ))}
              </ul>
            </div>
          </details>
        </section>
        </Fold>
      </div>

      <Fold icon="chart" title={bn ? 'দাম বদলে দেখুন, বৃদ্ধি ও স্কোর' : 'Try a price, see your growth and score'}>
      <section className="block in-fold">
        <div className="block-h">
          <h2><Icon name="chart" /> {bn ? 'হিসাব করে দেখুন' : 'Work it out'}</h2>
          <div className="seg xt-scroll" role="group" aria-label={bn ? 'কোন হিসাব' : 'Which view'}>
            <button aria-pressed={tab === 'price'} onClick={() => setTab('price')}><Icon name="coins" size={17} /> {bn ? 'দাম বদলালে' : 'Price test'}</button>
            <button aria-pressed={tab === 'growth'} onClick={() => setTab('growth')}><Icon name="chart" size={17} /> {bn ? 'মাসে মাসে' : 'Growth'}</button>
            <button aria-pressed={tab === 'score'} onClick={() => setTab('score')}><Icon name="shield" size={17} /> {bn ? 'ব্যবসার স্কোর' : 'Business score'}</button>
          </div>
        </div>

        {tab === 'price' && (
          <div className="whatif">
            <div className="seg" role="group" aria-label={bn ? 'পণ্য' : 'Product'} style={{ gridColumn: '1 / -1', justifySelf: 'start' }}>
              {products.map((x, i) => <button key={x.name} aria-pressed={pi === i} onClick={() => setPi(i)}>{bn ? SHORT[x.name].bn : SHORT[x.name].en}</button>)}
            </div>
            <label htmlFor="pmove"><Icon name="coins" /> {bn ? 'দাম কত বদলাবেন?' : 'Move the price by'}</label>
            <output htmlFor="pmove">{move > 0 ? '+' : ''}{digits(`${move}%`, lang)}</output>
            <input id="pmove" type="range" min={-20} max={10} value={move} onChange={(e) => setMove(Number(e.target.value))} aria-valuetext={`${move}%`} />
            <dl className="readout" aria-live="polite">
              <div><dt>{bn ? 'নতুন দাম' : 'New price'}</dt><dd>{taka(newPrice, lang)}</dd></div>
              <div><dt>{bn ? 'লাভের হার' : 'Margin'}</dt><dd className={below ? 'neg' : ''}>{digits(`${margin.toFixed(0)}%`, lang)}</dd></div>
              <div><dt>{bn ? 'মাসিক লাভ' : 'Monthly profit'}</dt><dd className={profit < baseProfit ? 'neg' : 'pos'}>{taka(profit, lang)} <small>({profit >= baseProfit ? '+' : '−'}{taka(Math.abs(profit - baseProfit), lang).replace('−', '')})</small></dd></div>
            </dl>
            <p>{below
              ? <><Stamp kind="short" label={bn ? 'ব্রেক-ইভেনের নিচে' : 'Below break-even'} /> {bn ? `${taka(be, lang)}-এর নিচে বেচলে প্রতিটিতে লোকসান।` : `Below ${taka(be, lang)} every sale loses money.`}</>
              : (bn ? 'ধরা হয়েছে: দাম ১% বাড়লে বিক্রি প্রায় ১.২% কমে (নমুনা অনুমান)।' : 'Assumes sales move about 1.2% the other way for each 1% of price (sample assumption).')}</p>
          </div>
        )}

        {tab === 'growth' && (
          <div className="xt-grid2">
            <div className="xt-bars" role="img" aria-label={bn ? `৬ মাসের আয়; নভেম্বরে অক্টোবরের চেয়ে ${digits(mom, lang)}% বেশি` : `Money in over 6 months; November is ${mom}% up on October`}>
              {monthlyIn.map((m, i) => {
                const g = i ? Math.round(((m.v - monthlyIn[i - 1].v) / monthlyIn[i - 1].v) * 100) : null;
                return (
                  <div key={m.m} className={i === monthlyIn.length - 1 ? 'now' : ''} style={{ '--h': Math.round((m.v / peak) * 100), '--i': i } as CSSProperties}>
                    {g !== null && <em className={g >= 0 ? 'up' : 'down'}>{g >= 0 ? '+' : '−'}{digits(Math.abs(g), lang)}%</em>}
                    <i />
                    <small>{bn ? m.bn : m.m}</small>
                  </div>
                );
              })}
            </div>
            <dl className="xt-kv">
              <dt>{bn ? 'এ মাসে আয়' : 'Money in this month'}</dt><dd>{taka(monthlyIn[5].v, lang)}</dd>
              <dt>{bn ? 'গত মাসের তুলনায়' : 'On last month'}</dt><dd className="pos">+{digits(mom, lang)}%</dd>
              <dt>{bn ? 'জুন থেকে' : 'Since June'}</dt><dd className="pos">+{digits(since, lang)}%</dd>
              <dt>{bn ? 'সবচেয়ে দুর্বল মাস' : 'Weakest month'}</dt><dd>{bn ? 'আগস্ট' : 'Aug'} (−{digits(7, lang)}%)</dd>
            </dl>
          </div>
        )}

        {tab === 'score' && (
          <div className="xt-grid2">
            <div className="xt-stack">
              <div className="xt-score"><b>{digits(SCORE, lang)}</b><span className="muted">/ {digits(100, lang)} · {bn ? 'ব্যবসার সক্ষমতা' : 'business capability'}</span></div>
              <div className={`xt-meter${SCORE < 60 ? ' warn' : ''}`} style={{ '--v': SCORE } as CSSProperties} aria-hidden="true"><i /></div>
              <p className="xt-note"><Icon name="spark" size={16} /> {bn ? 'সবচেয়ে বেশি বাড়াবে: নিরাপদ সীমা ৳৫০,০০০ ধরে রাখা (প্রায় +৯)। স্কোরটি পাসপোর্টে যায়।' : 'Biggest lift: keep your Tk 50,000 safe limit (about +9). The score goes on your passport.'}</p>
            </div>
            <ul className="xt-factors">
              {FACTORS.map((f) => (
                <li key={f.en}>
                  <span>{bn ? f.bn : f.en}</span><b>{digits(f.v, lang)}</b>
                  <span className={`xt-meter${f.v < 50 ? ' bad' : f.v < 75 ? ' warn' : ''}`} style={{ '--v': f.v } as CSSProperties} aria-hidden="true"><i /></span>
                  <small>{bn ? f.whyBn : f.why}</small>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
      </Fold>

      <section className="block">
        <div className="block-h"><h2><Icon name="spark" /> {bn ? 'তিনটি পথ' : 'Three ways forward'}</h2><span className="muted small">{bn ? 'শুধু আপনার নিজের হিসাব থেকে · সিদ্ধান্ত আপনার' : 'From your own figures only · you decide'}</span></div>
        <div className="xt-opts">
          {OPTIONS.map((o) => (
            <div key={o.en} className="xt-opt">
              <div className="xt-head"><Stamp kind={o.kind} label={bn ? o.bn : o.en} />{chosen === o.en && <Stamp kind="saved" land label={bn ? 'বাছাই' : 'Chosen'} />}</div>
              <p>{bn ? o.textBn : o.text}</p>
              <dl className="xt-kv">
                <dt>{bn ? 'খরচ' : 'Cost'}</dt><dd>{bn ? o.costBn : o.cost}</dd>
                <dt>{bn ? 'লাভ' : 'Benefit'}</dt><dd className="pos">{bn ? o.gainBn : o.gain}</dd>
                <dt>{bn ? 'পরিশ্রম' : 'Effort'}</dt><dd><Dots n={o.effort} bn={bn} /></dd>
                <dt>{bn ? 'ঝুঁকি' : 'Risk'}</dt><dd><Dots n={o.risk} bn={bn} /></dd>
              </dl>
              {chosen !== o.en && <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => { setChosen(o.en); toast(bn ? 'বাছাই হয়েছে · শুধু নমুনা: কিছুই পাঠানো হয়নি' : 'Chosen · sample only: nothing was sent'); }}>{bn ? 'এটি বাছুন' : 'Choose this'}</button>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
