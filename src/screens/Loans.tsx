import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '../components/Icon';
import { Stamp } from '../components/Memo';
import { Action, Figure, Row, SectionHead, Seg } from '../components/Kit';
import { latin } from '../components/FxBits';
import { RESERVE, loans, planA, project, realistic, type Movement } from '../data';
import { digits, taka, useLang } from '../i18n';
import { toast } from '../components/Toast';

/* ---------- Loan maths (estimates): monthly instalments, true yearly cost from the cash actually received ---------- */
function monthlyRate(net: number, pay: number, n: number) {
  let lo = 0, hi = 0.25;
  for (let k = 0; k < 90; k++) {
    const mid = (lo + hi) / 2;
    const pv = pay * (1 - Math.pow(1 + mid, -n)) / mid;
    if (pv > net) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
type Terms = { amount: number; rate: number; type: 'flat' | 'reducing'; fee: number; months: number };
function trueCost(t: Terms) {
  const r = t.rate / 100;
  const n = Math.max(1, t.months);
  const pay = t.type === 'flat' || r === 0
    ? (t.amount + t.amount * r * n / 12) / n
    : t.amount * (r / 12) / (1 - Math.pow(1 + r / 12, -n));
  const net = t.amount - t.fee;
  if (net <= 0) return { pay, total: pay * n - net, yearly: null };
  if (pay * n <= net) return { pay, total: Math.max(0, pay * n - net), yearly: 0 };
  const i = monthlyRate(net, pay, n);
  return { pay, total: pay * n - net, yearly: (Math.pow(1 + i, 12) - 1) * 100 };
}

const OFFER_SAMPLE = 'Nobo Finance PLC · SME Easy Loan\nLoan amount: Tk 1,50,000\nInterest: 11% flat per year\nProcessing fee: 2% of the loan\nTenure: 12 months, equal monthly instalments';

function readOffer(text: string): Terms | null {
  const t = latin(text);
  const num = (x: string) => Number(x.replace(/,/g, '').replace(/\.$/, '')) || 0;
  const amount = t.match(/(?:Tk\.?|BDT|৳)\s*(\d[\d,]*(?:\.\d+)?)\s*(lakh|lac|লাখ)?/i) ?? t.match(/(\d[\d,]*(?:\.\d+)?)\s*(lakh|lac|লাখ)/i);
  const none = /(?:no|zero|without)\s+(?:\w+\s+)?fee/i.test(t);
  // "Fee: 2%", "fee Tk 1,500" or "2% processing fee", but never the number of months that follows.
  const fee = none ? null : t.match(/(\d[\d,.]*)\s*(%)\s*(?:of [\w\s]{0,12})?(?:processing|service|bank)?\s*(?:fee|ফি)/i) ?? t.match(/(?:fee|ফি)[^\d%\n;]*(?!\d[\d,.]*[\s-]*(?:month|year|মাস|বছর))(\d[\d,.]*)\s*(%)?/i);
  const rate = (fee ? t.replace(fee[0], ' ') : t).match(/(\d+(?:\.\d+)?)\s*%\s*(flat|reducing|declining|ফ্ল্যাট|ক্রমহ্রাসমান)?/i);
  const months = t.match(/(\d+)[\s-]*(?:months?|মাস)/i), years = t.match(/(\d+(?:\.\d+)?)[\s-]*(?:years?|yrs?|বছর)/i);
  if (!amount || !rate) return null;
  const a = Math.round(num(amount[1]) * (amount[2] ? 100_000 : 1));
  const down = /reducing|declining|ক্রমহ্রাসমান/i, kind = rate[2] ?? (/flat|ফ্ল্যাট/i.test(t) ? 'flat' : t);
  return { amount: a, rate: Number(rate[1]), type: down.test(kind) ? 'reducing' : 'flat', fee: fee ? (fee[2] ? Math.round(a * num(fee[1]) / 100) : num(fee[1])) : 0,
    months: Math.max(1, Math.min(120, months ? Number(months[1]) : years ? Math.round(Number(years[1]) * 12) : 12)) };
}

/* ---------- Financing match: each offer against the 30-day forecast ---------- */
const withPlanB = planA.filter((m) => !m.label.startsWith('Bank SME')); // collect early + split the bill, no loan
const collectOnly = realistic.map((m) => (m.label.startsWith('Dhaka Fashion') ? { ...m, day: 5 } : m)); // supplier finance replaces the split
function lowestWith(l: (typeof loans)[number]) {
  const base = l.verdict === 'small' ? collectOnly : withPlanB;
  const moves: Movement[] = [...base, { day: 6, amount: l.amount - l.fee, label: l.lender, kind: 'in' }];
  return Math.min(...project(moves));
}

// What the lender says a year costs. Supplier finance quotes 60 days, so it has no yearly figure to compare.
const TOLD: Record<string, number | undefined> = { 'Bank SME loan': 13.5, 'Quick NBFI loan': 9 };

/** A loan as a block: its height is the true yearly cost. The red part is what the lender's own rate leaves out. */
function Weight({ real, told, tone, children, i = 0 }: { real: number; told?: number; tone: string; children?: ReactNode; i?: number }) {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const t = told !== undefined && told < real ? told : undefined;
  return (
    <span className={`weight is-${tone}`} style={{ '--real': real, '--told': t ?? real, '--i': i } as CSSProperties}>
      <b className="weight-real">{digits(`${real}%`, lang)}</b>
      <span className="weight-block" aria-hidden="true">
        {t !== undefined && <i className="hidden-part" />}
        <i className="told-part" />
        {t !== undefined && <em>{bn ? `বলে ${digits(t, lang)}%` : `says ${t}%`}</em>}
      </span>
      {children}
    </span>
  );
}

export function Loans() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [tab, setTab] = useState<'reader' | 'murabaha' | 'match'>('reader');
  const facts: { k: string; v: (l: (typeof loans)[number]) => ReactNode; strong?: boolean }[] = [
    { k: bn ? 'তারা যা বলে' : 'What they say', v: (l) => (bn ? l.typeBn : l.type) },
    { k: bn ? 'পরিমাণ' : 'Amount', v: (l) => taka(l.amount, lang), strong: true },
    { k: bn ? 'ফি' : 'Fee', v: (l) => taka(l.fee, lang), strong: true },
    { k: bn ? 'মোট খরচ' : 'Total cost', v: (l) => taka(l.total, lang), strong: true },
    { k: bn ? 'আমাদের মত' : 'Our view', v: (l) => (bn ? l.noteBn : l.note) },
  ];
  return (
    <div className="page loans">
      <Figure label={bn ? '“৯% ফ্ল্যাট” ঋণের আসল বার্ষিক খরচ' : 'What a “9% flat” loan really costs a year'} value={digits('17.5%', lang)} tone="bad"
        say={{ en: 'A nine percent flat loan really costs seventeen and a half percent a year. The bank SME loan is the best fit, at sixteen point six percent.', bn: 'নয় শতাংশ ফ্ল্যাট ঋণের আসল বার্ষিক খরচ সাড়ে সতেরো শতাংশ। ব্যাংকের এসএমই ঋণ সবচেয়ে উপযুক্ত।' }} />

      <section className="sec">
        <SectionHead title={bn ? 'তিনটি অফার, আসল ওজনে' : 'Three offers at their real weight'} note={bn ? 'ব্লক যত উঁচু, বছরে খরচ তত বেশি। লাল অংশ লুকানো খরচ।' : 'The taller the block, the more a year costs. Red is the part they leave out.'}>
          <Action tone="quiet" size="sm" icon="receipt" onClick={() => { setTab('reader'); document.getElementById('offer-check')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }}>{bn ? 'অফার যাচাই করুন' : 'Check an offer'}</Action>
        </SectionHead>
        <div className="plate weigh" data-tour="loans">
          <table>
            <thead>
              <tr>
                <th className="k"><span className="sr">{bn ? 'বিষয়' : 'Detail'}</span></th>
                {loans.map((l, i) => (
                  <th key={l.lender} scope="col" className={l.verdict}>
                    <Weight real={l.effective} told={TOLD[l.lender]} tone={l.verdict} i={i}>
                      <span className="weight-name">{bn ? l.lenderBn : l.lender}</span>
                      {l.verdict === 'best' ? <Stamp kind="best" /> : l.verdict === 'trap' ? <Stamp kind="trap" /> : <Stamp kind="watch" label={bn ? 'খুব ছোট' : 'Too small'} />}
                    </Weight>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {facts.map((f) => (
                <tr key={f.k}><th scope="row" className="k">{f.k}</th>{loans.map((l) => <td key={l.lender} className={`${l.verdict}${f.strong ? ' strong' : ''}`}>{f.v(l)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">{bn ? 'বার্ষিক হারে ফি ও সুদ হিসাবের ধরন যোগ করা হয়। Forecash কখনো ঋণের আবেদন করে না। (প্রোটোটাইপ: নমুনা অফার।)' : 'The yearly rate includes fees and how interest is charged. Forecash never applies for a loan for you. (Prototype: sample offers.)'}</p>
      </section>

      <section className="sec" id="offer-check">
        <SectionHead title={bn ? 'অফার যাচাই' : 'Check an offer'}>
          <Seg label={bn ? 'যাচাইয়ের ধরন' : 'Check'} value={tab} onChange={setTab}
            options={[{ id: 'reader', label: bn ? 'অফার পড়ুন' : 'Read an offer' }, { id: 'murabaha', label: bn ? 'মুরাবাহা' : 'Murabaha' }, { id: 'match', label: bn ? 'ঘাটতি মেটে?' : 'Covers the gap?' }]} />
        </SectionHead>
        <div className="plate tool">
          {tab === 'reader' && <OfferReader />}
          {tab === 'murabaha' && <Murabaha />}
          {tab === 'match' && <Match />}
        </div>
      </section>
    </div>
  );
}

function NumField({ label, value, onChange, suffix }: { label: string; value: number; onChange: (n: number) => void; suffix?: string }) {
  const { lang } = useLang();
  // What is being typed stays as typed ("13." on the way to "13.5"); only the sums use the number.
  const [raw, setRaw] = useState(() => digits(value, lang));
  const typing = useRef(false);
  useEffect(() => { if (!typing.current) setRaw(digits(value, lang)); }, [value, lang]);
  return (
    <label className="field"><span>{label}{suffix ? ` (${lang === 'bn' && suffix === 'Tk' ? '৳' : suffix})` : ''}</span>
      <input className="input" inputMode="decimal" value={raw} onFocus={() => { typing.current = true; }} onBlur={() => { typing.current = false; setRaw(digits(value, lang)); }}
        onChange={(e) => { const t = latin(e.target.value).replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').slice(0, 9); setRaw(digits(t, lang)); onChange(Number(t) || 0); }} />
    </label>
  );
}

function OfferReader() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [text, setText] = useState(OFFER_SAMPLE);
  const [terms, setTerms] = useState<Terms | null>(null);
  const [miss, setMiss] = useState(false);
  const read = () => { const t = readOffer(text); setTerms(t); setMiss(!t); };
  const set = (k: keyof Terms) => (v: number | string) => setTerms((t) => (t ? { ...t, [k]: v } : t));
  const c = terms ? trueCost(terms) : null;
  const trap = !!c && !!terms && c.yearly !== null && c.yearly > terms.rate * 1.4;
  return (
    <div className="capture even">
      <div className="stack">
        <label className="field"><span>{bn ? 'অফারের লেখা পেস্ট করুন' : 'Paste the offer text'}</span>
          <textarea className="input raw" rows={6} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </label>
        <div className="act-row">
          <Action icon="receipt" onClick={read}>{bn ? 'অফার পড়ুন' : 'Read offer'}</Action>
          <Action tone="quiet" icon="camera" onClick={() => toast(bn ? 'শুধু নমুনা: ক্যামেরা খোলা হয় না' : 'Sample only: the camera is not opened')}>{bn ? 'ছবি তুলুন' : 'Photograph'}</Action>
        </div>
        {miss && <p className="note"><Icon name="alert" size={16} /> {bn ? 'টাকার পরিমাণ বা হার পাওয়া যায়নি।' : 'No amount or rate found in the text.'}</p>}
      </div>
      <div className="stack" aria-live="polite">
        {!terms || !c
          ? <p className="note">{bn ? '“অফার পড়ুন” চাপলে শর্তগুলো এখানে বসবে; চাইলে বদলাতে পারবেন।' : 'Press “Read offer” and the terms land here; you can correct any of them.'}</p>
          : (
            <>
              {c.yearly === null ? <p className="note" role="alert"><Icon name="alert" size={16} /> {bn ? 'ফি ঋণের টাকার সমান বা বেশি। হাতে কিছুই আসবে না; সংখ্যাগুলো আবার দেখুন।' : 'The fee is as big as the loan, so nothing would reach you. Please check the numbers.'}</p> : <div className="verdict">
                <Weight real={Number(c.yearly.toFixed(1))} told={terms.rate} tone={trap ? 'trap' : 'best'} />
                <dl className="pair up">
                  <div><dt>{bn ? 'আসল বার্ষিক খরচ (আনুমানিক)' : 'True yearly cost (estimate)'}</dt><dd className={trap ? 'neg' : 'pos'}>{digits(`${c.yearly.toFixed(1)}%`, lang)}</dd></div>
                  <div><dt>{bn ? 'মাসিক কিস্তি' : 'Monthly instalment'}</dt><dd>{taka(c.pay, lang)}</dd></div>
                  <div><dt>{bn ? 'মোট খরচ' : 'Total cost'}</dt><dd>{taka(c.total, lang)}</dd></div>
                  {trap && <div><Stamp kind="trap" land label={bn ? 'যা দেখায় তার চেয়ে বেশি' : 'Costs more than it looks'} /></div>}
                </dl>
              </div>}
              <div className="form four">
                <NumField label={bn ? 'ঋণ' : 'Amount'} suffix="Tk" value={terms.amount} onChange={set('amount')} />
                <NumField label={bn ? 'হার' : 'Rate'} suffix="%" value={terms.rate} onChange={set('rate')} />
                <NumField label={bn ? 'ফি' : 'Fee'} suffix="Tk" value={terms.fee} onChange={set('fee')} />
                <NumField label={bn ? 'মাস' : 'Months'} value={terms.months} onChange={set('months')} />
              </div>
              <Seg label={bn ? 'সুদের ধরন' : 'Rate type'} value={terms.type} onChange={(v) => set('type')(v)} options={[{ id: 'flat', label: bn ? 'ফ্ল্যাট' : 'Flat' }, { id: 'reducing', label: bn ? 'ক্রমহ্রাসমান' : 'Reducing' }]} />
            </>
          )}
      </div>
    </div>
  );
}

function Murabaha() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [price, setPrice] = useState(200_000);
  const [markup, setMarkup] = useState(12);
  const [months, setMonths] = useState(12);
  const c = trueCost({ amount: price, rate: markup * 12 / Math.max(1, months), type: 'flat', fee: 0, months });
  const markupTk = price * markup / 100;
  return (
    <div className="capture even">
      <div className="stack">
        <div className="form four">
          <NumField label={bn ? 'মালের দাম' : 'Cost of goods'} suffix="Tk" value={price} onChange={setPrice} />
          <NumField label={bn ? 'মাস' : 'Months'} value={months} onChange={(n) => setMonths(Math.max(1, Math.min(60, Math.round(n))))} />
        </div>
        <div>
          <div className="slide-top"><label htmlFor="markup">{bn ? 'মোট মার্কআপ' : 'Total markup'}</label><output htmlFor="markup">{digits(`${markup}%`, lang)}</output></div>
          <input id="markup" className="slider" type="range" min={2} max={30} value={markup} style={{ '--v': (markup - 2) / 28 } as CSSProperties} onChange={(e) => setMarkup(Number(e.target.value))} aria-valuetext={`${markup}%`} />
        </div>
      </div>
      <div className="stack" aria-live="polite">
        <dl className="pair up">
          <div><dt>{bn ? 'সমতুল্য বার্ষিক খরচ (আনুমানিক)' : 'Equivalent yearly cost (estimate)'}</dt><dd className="pos">{digits(`${(c.yearly ?? 0).toFixed(1)}%`, lang)}</dd></div>
          <div><dt>{bn ? 'মার্কআপ' : 'Markup'}</dt><dd>{taka(markupTk, lang)}</dd></div>
          <div><dt>{bn ? 'মাসিক কিস্তি' : 'Monthly'}</dt><dd>{taka(c.pay, lang)}</dd></div>
        </dl>
        <p className="note">{bn ? 'মুরাবাহা হলো নির্দিষ্ট মার্কআপে বিক্রি, সুদ নয়। শুধু খরচ তুলনার জন্য এখানে বার্ষিক হারে দেখানো হলো।' : 'Murabaha is a sale at a fixed markup, not interest. It is shown as a yearly cost only so you can compare fairly.'}</p>
      </div>
    </div>
  );
}

function Match() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  return (
    <div className="stack">
      <ul className="rows">
        {loans.map((l) => {
          const low = lowestWith(l);
          const ok = low >= RESERVE;
          return <Row key={l.lender} icon={ok ? 'check' : 'x'} tone={ok ? 'good' : 'bad'} title={bn ? l.lenderBn : l.lender} sub={bn ? 'ঋণ চলাকালে সবচেয়ে কম ব্যালেন্স' : 'Lowest balance during the loan'}
            value={<>{taka(low, lang)}<small>{ok ? (bn ? 'ঘাটতি মেটে' : 'Covers the gap') : (bn ? 'মেটে না' : 'Does not cover')}</small></>} valueTone={ok ? 'good' : 'bad'} />;
        })}
      </ul>
      <p className="note">{bn ? 'আগে আদায় ও করিমের বিল ভাগ (পরিকল্পনা B) ধরে হিসাব। সরবরাহকারীর বাকি সুবিধা বিল ভাগের বদলে আসে, তাই সেটি ভাগ ছাড়া ধরা হয়েছে। প্রথম কিস্তি ৩০ দিনের পরে।' : 'Tested with collecting early and splitting the Karim bill (plan B). Supplier finance replaces the split, so it is tested without it. First instalments fall after the 30 days shown.'}</p>
    </div>
  );
}
