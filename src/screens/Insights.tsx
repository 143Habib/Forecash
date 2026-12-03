import { useState, type CSSProperties } from 'react';
import { Stamp } from '../components/Memo';
import { Fold } from '../components/Simple';
import { Action, Figure, List, Row, SectionHead, Seg, useWide } from '../components/Kit';
import { toast } from '../components/Toast';
import { competitors, market, marketFresh, monthlyIn, passport, products } from '../data';
import { digits, taka, useLang } from '../i18n';

const HANDLING = 1.04; // about 4% for transport and handling (sample assumption)
const ELASTIC = 1.2;   // sales move 1.2% the other way for each 1% of price (sample assumption)
const SHORT: Record<string, { en: string; bn: string }> = {
  'Cotton twill (per metre)': { en: 'Twill', bn: 'টুইল' },
  'Denim (per metre)': { en: 'Denim', bn: 'ডেনিম' },
  'Knit fabric (per kg)': { en: 'Knit', bn: 'নিট' },
};

// Business capability score: three factors from the owner's own books.
const FACTORS = [
  { en: 'Keeps records', bn: 'হিসাব রাখা', v: 90, w: 0.35, why: `${passport.records} records in 90 days, ${passport.edited} corrected openly`, whyBn: '৯০ দিনে ২১৪টি হিসাব, ১টি খোলাখুলি সংশোধন' },
  { en: 'Pays on time', bn: 'সময়মতো পরিশোধ', v: passport.onTime, w: 0.35, why: `${passport.onTime}% of bills paid on time`, whyBn: '৯২% বিল সময়মতো দেওয়া' },
  { en: 'Cash cushion', bn: 'ক্যাশের মজুত', v: 30, w: 0.3, why: 'Forecast dips below your safe limit for 19 days', whyBn: 'পূর্বাভাসে ১৯ দিন নিরাপদ সীমার নিচে' },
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
    <span className="level">
      <span className="dots" aria-hidden="true">{[1, 2, 3].map((k) => <span key={k} className={k <= n ? 'on' : ''} />)}</span>
      {bn ? LEVEL[n - 1].bn : LEVEL[n - 1].en}
    </span>
  );
}

function Fresh({ days, bn }: { days: number; bn: boolean }) {
  const old = days >= 5;
  const label = days === 0 ? (bn ? 'আজ হালনাগাদ' : 'updated today')
    : bn ? `${digits(days, 'bn')} দিন আগে হালনাগাদ` : `updated ${days} day${days > 1 ? 's' : ''} ago`;
  return <span className={old ? 'warn' : undefined}>{label}{old ? (bn ? ' · পুরোনো' : ' · old') : ''}</span>;
}

export function Insights() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [tab, setTab] = useState<'growth' | 'score'>('growth');
  const [pi, setPi] = useState(0);
  const [move, setMove] = useState(0);
  const wide = useWide();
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

  const pctOf = (x: (typeof products)[number], price = x.price) => Math.round(((price - x.cost) / price) * 100);

  return (
    <div className="page insights">
      <div className="cols flip">
        <div className="col-b">
          <Figure label={bn ? 'সবচেয়ে লাভজনক: কটন টুইল' : 'Best margin: cotton twill'} value={digits(`${pctOf(best)}%`, lang)}
            say={{ en: 'Cotton twill earns you twenty one percent. Cotton yarn is up six percent this month, so raise the twill price by fifteen taka for new orders.', bn: 'কটন টুইলে আপনার লাভ একুশ শতাংশ। এ মাসে সুতার দাম ছয় শতাংশ বেড়েছে, তাই নতুন অর্ডারে টুইলের দাম পনেরো টাকা বাড়ান।' }}>
            <Stamp kind="watch" land label={bn ? 'সুতা +৬%' : 'Yarn +6%'} />
          </Figure>

          <section className="plate cuts">
            <SectionHead title={bn ? 'পণ্য ও লাভ' : 'Products & margins'} note={bn ? 'পণ্য চাপুন, দাম সরিয়ে দেখুন' : 'Tap a product, then move its price'} />
            <div role="group" aria-label={bn ? 'পণ্য' : 'Product'}>
              {products.map((x, i) => {
                const on = pi === i;
                const price = on ? newPrice : x.price;
                const b = x.cost * HANDLING;
                const full = x.price * 1.12;
                return (
                  <button key={x.name} className={`cut${on ? ' on' : ''}${on && below ? ' bad' : ''}`} aria-pressed={on} onClick={() => { setPi(i); if (!on) setMove(0); }}>
                    <span className="cut-top"><b>{bn ? SHORT[x.name].bn : SHORT[x.name].en}</b> <small>{bn ? x.nameBn.replace(/^[^(]*/, '') : x.name.replace(/^[^(]*/, '')}</small><span className="cut-pct">{digits(`${pctOf(x, price)}%`, lang)}</span></span>
                    <span className="cut-bar" aria-hidden="true" style={{ '--cost': x.cost / full, '--be': b / full, '--price': price / full } as CSSProperties}><i className="cost" /><i className="hand" /><i className="gain" /></span>
                    <span className="cut-key"><span>{bn ? 'খরচ' : 'Cost'} <b>{taka(x.cost, lang)}</b></span><span>{bn ? 'ব্রেক-ইভেন' : 'Break-even'} <b>{taka(b, lang)}</b></span><span>{bn ? 'দাম' : 'Price'} <b>{taka(price, lang)}</b></span></span>
                  </button>
                );
              })}
            </div>
            <div className="whatif">
              <div className="slide-top"><label htmlFor="pmove">{bn ? `${SHORT[p.name].bn}: দাম কত বদলাবেন?` : `${SHORT[p.name].en}: move the price by`}</label>
                <output htmlFor="pmove">{move > 0 ? '+' : ''}{digits(`${move}%`, lang)}</output></div>
              <input id="pmove" className="slider" type="range" min={-20} max={10} value={move} onChange={(e) => setMove(Number(e.target.value))} aria-valuetext={`${move}%`} style={{ '--v': (move + 20) / 30 } as CSSProperties} />
              <dl className="pair three" aria-live="polite">
                <div><dt>{bn ? 'নতুন দাম' : 'New price'}</dt><dd>{taka(newPrice, lang)}</dd></div>
                <div><dt>{bn ? 'লাভের হার' : 'Margin'}</dt><dd className={below ? 'neg' : ''}>{digits(`${margin.toFixed(0)}%`, lang)}</dd></div>
                <div><dt>{bn ? 'মাসিক লাভ' : 'Monthly profit'}</dt><dd className={profit < baseProfit ? 'neg' : 'pos'}>{taka(profit, lang)} <small>({profit >= baseProfit ? '+' : '−'}{taka(Math.abs(profit - baseProfit), lang).replace('−', '')})</small></dd></div>
              </dl>
              <p className="note">{below
                ? <><Stamp kind="short" label={bn ? 'ব্রেক-ইভেনের নিচে' : 'Below break-even'} /> {bn ? `${taka(be, lang)}-এর নিচে বেচলে প্রতিটিতে লোকসান।` : `Below ${taka(be, lang)} every sale loses money.`}</>
                : (bn ? 'ব্রেক-ইভেন: এর নিচে বেচলে লোকসান। পরিবহন ও হ্যান্ডলিংয়ে প্রায় ৪% ধরা হয়েছে; দাম ১% বাড়লে বিক্রি প্রায় ১.২% কমে (নমুনা অনুমান)।' : 'Break-even: sell below it and you lose money. Allows about 4% for transport and handling, and sales moving 1.2% the other way for each 1% of price (sample assumptions).')}</p>
            </div>
          </section>
        </div>

        <div className="col-a">
          <section className="plate worked">
            <Stamp kind="ok" label={bn ? 'কাজে লেগেছে' : 'It worked'} />
            <p>{bn ? <>আপনি ২ নভে ডেনিমের দাম ১০ টাকা বাড়ানোর পর: লাভ <b>১৩% → ১৫%</b>, বিক্রি একই (৬৪০ মিটার)।</> : <>Since you raised denim by Tk 10 on 2 Nov: margin <b>13% → 15%</b>, sales held at 640 m.</>}</p>
          </section>

          <div className="folds">
            <Fold key={`g${wide}`} open={wide} icon="chart" title={bn ? 'আপনার বৃদ্ধি ও স্কোর' : 'Your growth and score'}>
              <Seg label={bn ? 'কোন হিসাব' : 'Which view'} value={tab} onChange={setTab} options={[{ id: 'growth', label: bn ? 'মাসে মাসে' : 'Growth' }, { id: 'score', label: bn ? 'ব্যবসার স্কোর' : 'Business score' }]} />
              {tab === 'growth' && (
                <>
                  <div className="bars" role="img" aria-label={bn ? `৬ মাসের আয়; নভেম্বরে অক্টোবরের চেয়ে ${digits(mom, lang)}% বেশি` : `Money in over 6 months; November is ${mom}% up on October`}>
                    {monthlyIn.map((m, i) => {
                      const g = i ? Math.round(((m.v - monthlyIn[i - 1].v) / monthlyIn[i - 1].v) * 100) : null;
                      return (
                        <div key={m.m} className={i === monthlyIn.length - 1 ? 'now' : ''} style={{ '--h': m.v / peak, '--i': i } as CSSProperties}>
                          <em className={g !== null && g < 0 ? 'neg' : ''}>{g !== null && <>{g >= 0 ? '+' : '−'}{digits(Math.abs(g), lang)}%</>}</em>
                          <i />
                          <small>{bn ? m.bn : m.m}</small>
                        </div>
                      );
                    })}
                  </div>
                  <dl className="facts">
                    <dt>{bn ? 'এ মাসে আয়' : 'Money in this month'}</dt><dd>{taka(monthlyIn[5].v, lang)}</dd>
                    <dt>{bn ? 'গত মাসের তুলনায়' : 'On last month'}</dt><dd className="pos">+{digits(mom, lang)}%</dd>
                    <dt>{bn ? 'জুন থেকে' : 'Since June'}</dt><dd className="pos">+{digits(since, lang)}%</dd>
                    <dt>{bn ? 'সবচেয়ে দুর্বল মাস' : 'Weakest month'}</dt><dd>{bn ? 'আগস্ট' : 'Aug'} (−{digits(7, lang)}%)</dd>
                  </dl>
                </>
              )}
              {tab === 'score' && (
                <>
                  <div className="score"><b>{digits(SCORE, lang)}</b><span>/ {digits(100, lang)} · {bn ? 'ব্যবসার সক্ষমতা' : 'business capability'}</span></div>
                  <ul className="factors">
                    {FACTORS.map((f) => (
                      <li key={f.en}>
                        <span>{bn ? f.bn : f.en}</span><b className={f.v < 50 ? 'neg' : ''}>{digits(f.v, lang)}</b>
                        <span className={`meter${f.v < 50 ? ' bad' : f.v < 75 ? ' warn' : ''}`} style={{ '--v': f.v } as CSSProperties} aria-hidden="true"><i /></span>
                        <small>{bn ? f.whyBn : f.why}</small>
                      </li>
                    ))}
                  </ul>
                  <p className="note">{bn ? 'সবচেয়ে বেশি বাড়াবে: নিরাপদ সীমা ৳৫০,০০০ ধরে রাখা (প্রায় +৯)। স্কোরটি পাসপোর্টে যায়।' : 'Biggest lift: keep your Tk 50,000 safe limit (about +9). The score goes on your passport.'}</p>
                </>
              )}
            </Fold>
            <Fold icon="globe" title={bn ? 'বাজারের খবর' : 'Market news'}>
              <List plate={false}>
                {market.map((m) => <Row key={m.item} title={bn ? m.itemBn : m.item} sub={<>{bn ? m.noteBn : m.note} · <Fresh days={marketFresh[m.item] ?? 0} bn={bn} /></>} value={digits(m.move, lang)} valueTone={m.tone === 'warn' ? 'warn' : m.tone === 'good' ? 'good' : 'plain'} />)}
              </List>
              <h3>{bn ? 'আশপাশে টুইলের দাম' : 'Nearby twill prices'} <small>{bn ? 'আপনার' : 'yours'} {taka(products[0].price, lang)}</small></h3>
              <List plate={false}>
                {competitors.map((c) => <Row key={c.name} title={bn ? c.nameBn : c.name} sub={<Fresh days={c.fresh} bn={bn} />} value={taka(c.price, lang)} valueTone={c.price > products[0].price ? 'good' : 'warn'} />)}
              </List>
              <Action tone="quiet" size="sm" icon="search" href="#/app/research">{bn ? 'ম্যাপে দেখুন ও তুলনা করুন' : 'See them on the map and compare'}</Action>
            </Fold>
          </div>
        </div>
      </div>

      <section className="sec">
        <SectionHead title={bn ? 'তিনটি পথ' : 'Three ways forward'} note={bn ? 'শুধু আপনার নিজের হিসাব থেকে · সিদ্ধান্ত আপনার' : 'From your own figures only · you decide'} />
        <div className="paths plate">
          {OPTIONS.map((o) => {
            const on = chosen === o.en;
            return (
              <article key={o.en} className={`path${on ? ' on' : chosen ? ' off' : ''}`}>
                <h3>{bn ? o.bn : o.en}</h3>
                <p>{bn ? o.textBn : o.text}</p>
                <dl className="facts">
                  <dt>{bn ? 'লাভ' : 'Benefit'}</dt><dd className="pos">{bn ? o.gainBn : o.gain}</dd>
                  <dt>{bn ? 'খরচ' : 'Cost'}</dt><dd>{bn ? o.costBn : o.cost}</dd>
                  <dt>{bn ? 'পরিশ্রম' : 'Effort'}</dt><dd><Dots n={o.effort} bn={bn} /></dd>
                  <dt>{bn ? 'ঝুঁকি' : 'Risk'}</dt><dd><Dots n={o.risk} bn={bn} /></dd>
                </dl>
                {on ? <Stamp kind="saved" land label={bn ? 'বাছাই' : 'Chosen'} />
                  : <Action tone="quiet" size="sm" onClick={() => { setChosen(o.en); toast(bn ? 'বাছাই হয়েছে · শুধু নমুনা: কিছুই পাঠানো হয়নি' : 'Chosen · sample only: nothing was sent'); }}>{bn ? 'এটি বাছুন' : 'Choose this'}</Action>}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
