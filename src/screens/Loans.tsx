import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Listen, Stamp } from '../components/Memo';
import { Ico, latin } from '../components/FxBits';
import { RESERVE, loans, planA, project, realistic, type Movement } from '../data';
import { digits, taka, useLang } from '../i18n';
import { toast } from '../components/Toast';
import '../extend.css';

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
  if (net <= 0 || pay * n <= net) return { pay, total: Math.max(0, pay * n - net), yearly: 0 };
  const i = monthlyRate(net, pay, n);
  return { pay, total: pay * n - net, yearly: (Math.pow(1 + i, 12) - 1) * 100 };
}

const OFFER_SAMPLE = 'Nobo Finance PLC · SME Easy Loan\nLoan amount: Tk 1,50,000\nInterest: 11% flat per year\nProcessing fee: 2% of the loan\nTenure: 12 months, equal monthly instalments';

function readOffer(text: string): Terms | null {
  const t = latin(text);
  const amount = t.match(/(?:Tk|BDT|৳)\s*([\d,]+)/i);
  const rate = t.match(/([\d.]+)\s*%\s*(flat|reducing|declining)?/i);
  const fee = t.match(/fee[^\d%]*([\d.]+)\s*(%)?/i);
  const months = t.match(/(\d+)\s*(?:months|month|মাস)/i);
  if (!amount || !rate) return null;
  const a = Number(amount[1].replace(/,/g, ''));
  const feeV = fee ? (fee[2] ? Math.round(a * Number(fee[1]) / 100) : Number(fee[1])) : 0;
  return { amount: a, rate: Number(rate[1]), type: /reducing|declining/i.test(rate[2] ?? '') ? 'reducing' : 'flat', fee: feeV, months: months ? Number(months[1]) : 12 };
}

/* ---------- Financing match: each offer against the 30-day forecast ---------- */
const withPlanB = planA.filter((m) => !m.label.startsWith('Bank SME')); // collect early + split the bill, no loan
const collectOnly = realistic.map((m) => (m.label.startsWith('Dhaka Fashion') ? { ...m, day: 5 } : m)); // supplier finance replaces the split
function lowestWith(l: (typeof loans)[number]) {
  const base = l.verdict === 'small' ? collectOnly : withPlanB;
  const moves: Movement[] = [...base, { day: 6, amount: l.amount - l.fee, label: l.lender, kind: 'in' }];
  return Math.min(...project(moves));
}

export function Loans() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [tab, setTab] = useState<'reader' | 'murabaha' | 'match'>('reader');
  return (
    <div className="page">
      <section className="fig">
        <div>
          <span className="fig-label"><Icon name="bank" size={20} /> {bn ? '“৯% ফ্ল্যাট” ঋণের আসল বার্ষিক খরচ' : 'What a “9% flat” loan really costs a year'}</span>
          <b className="fig-num neg">{digits('17.5%', lang)}</b>
        </div>
        <div className="fig-side">
          <Listen text={{ en: 'A nine percent flat loan really costs seventeen and a half percent a year. The bank SME loan is the best fit, at sixteen point six percent.', bn: 'নয় শতাংশ ফ্ল্যাট ঋণের আসল বার্ষিক খরচ সাড়ে সতেরো শতাংশ। ব্যাংকের এসএমই ঋণ সবচেয়ে উপযুক্ত।' }} />
          <button className="btn ghost" onClick={() => { setTab('reader'); document.getElementById('offer-check')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}><Icon name="camera" size={18} /> {bn ? 'অফার যাচাই করুন' : 'Check an offer'}</button>
        </div>
      </section>

      <div className="plans">
        {loans.map((l) => (
          <article key={l.lender} className={`quote-slip ${l.verdict}`}>
            {l.verdict === 'best' ? <Stamp kind="best" land delay={200} />
              : l.verdict === 'trap' ? <Stamp kind="trap" land delay={420} />
              : <Stamp kind="watch" label={bn ? 'খুব ছোট' : 'Too small'} land delay={640} />}
            <h3>{bn ? l.lenderBn : l.lender}</h3>
            <div className="rate">
              <b>{digits(`${l.effective}%`, lang)}</b>
              <span className="muted">{bn ? 'আসল বার্ষিক খরচ' : 'true yearly cost'}</span>
            </div>
            <p className="muted">{l.verdict === 'trap' ? <><s>{bn ? l.typeBn : l.type}</s> · {bn ? 'দেখতে কম, আসলে বেশি' : 'looks cheap, costs more'}</> : (bn ? l.typeBn : l.type)}</p>
            <dl className="fields">
              <dt>{bn ? 'পরিমাণ' : 'Amount'}</dt><dd className="num">{taka(l.amount, lang)}</dd>
              <dt>{bn ? 'ফি' : 'Fee'}</dt><dd className="num">{taka(l.fee, lang)}</dd>
              <dt>{bn ? 'মোট খরচ' : 'Total cost'}</dt><dd className="num">{taka(l.total, lang)}</dd>
            </dl>
            <p><b>{bn ? l.noteBn : l.note}</b></p>
          </article>
        ))}
      </div>

      <section className="block" id="offer-check">
        <div className="block-h">
          <h2><Icon name="spark" /> {bn ? 'অফার যাচাই' : 'Check an offer'}</h2>
          <div className="seg xt-scroll" role="group" aria-label={bn ? 'যাচাইয়ের ধরন' : 'Check'}>
            <button aria-pressed={tab === 'reader'} onClick={() => setTab('reader')}><Ico name="receipt" size={17} /> {bn ? 'অফার পড়ুন' : 'Read an offer'}</button>
            <button aria-pressed={tab === 'murabaha'} onClick={() => setTab('murabaha')}><Icon name="star" size={17} /> {bn ? 'মুরাবাহা' : 'Murabaha'}</button>
            <button aria-pressed={tab === 'match'} onClick={() => setTab('match')}><Icon name="radar" size={17} /> {bn ? 'ঘাটতি মেটে?' : 'Covers the gap?'}</button>
          </div>
        </div>
        {tab === 'reader' && <OfferReader />}
        {tab === 'murabaha' && <Murabaha />}
        {tab === 'match' && <Match />}
      </section>

      <p className="muted small">{bn ? 'বার্ষিক হারে ফি ও সুদ হিসাবের ধরন যোগ করা হয়। Forecash কখনো ঋণের আবেদন করে না। (প্রোটোটাইপ: নমুনা অফার।)' : 'The yearly rate includes fees and how interest is charged. Forecash never applies for a loan for you. (Prototype: sample offers.)'}</p>
    </div>
  );
}

function NumField({ label, value, onChange, suffix }: { label: string; value: number; onChange: (n: number) => void; suffix?: string }) {
  const { lang } = useLang();
  return (
    <label className="xt-field"><span>{label}{suffix ? ` (${suffix})` : ''}</span>
      <input className="xt-in" inputMode="decimal" value={digits(value, lang)} onChange={(e) => { const n = Number(latin(e.target.value).replace(/[^\d.]/g, '')); onChange(Number.isFinite(n) ? n : 0); }} />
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
  return (
    <div className="xt-grid2">
      <div className="xt-stack">
        <label className="xt-field"><span>{bn ? 'অফারের লেখা পেস্ট করুন' : 'Paste the offer text'}</span>
          <textarea className="xt-in" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </label>
        <div className="row">
          <button className="btn primary sm" onClick={read}><Icon name="spark" size={15} /> {bn ? 'অফার পড়ুন' : 'Read offer'}</button>
          <button className="btn ghost sm" onClick={() => toast(bn ? 'শুধু নমুনা: ক্যামেরা খোলা হয় না' : 'Sample only: the camera is not opened')}><Icon name="camera" size={15} /> {bn ? 'ছবি তুলুন' : 'Photograph'}</button>
        </div>
        {miss && <p className="xt-note"><Icon name="alert" size={16} /> {bn ? 'টাকার পরিমাণ বা হার পাওয়া যায়নি।' : 'No amount or rate found in the text.'}</p>}
      </div>
      <div className="xt-stack" aria-live="polite">
        {!terms
          ? <p className="xt-note"><Icon name="spark" size={16} /> {bn ? '“অফার পড়ুন” চাপলে শর্তগুলো এখানে বসবে; চাইলে বদলাতে পারবেন।' : 'Press “Read offer” and the terms land here; you can correct any of them.'}</p>
          : (
            <>
              <div className="xt-form">
                <NumField label={bn ? 'ঋণ' : 'Amount'} suffix="Tk" value={terms.amount} onChange={set('amount')} />
                <NumField label={bn ? 'হার' : 'Rate'} suffix="%" value={terms.rate} onChange={set('rate')} />
                <NumField label={bn ? 'ফি' : 'Fee'} suffix="Tk" value={terms.fee} onChange={set('fee')} />
                <NumField label={bn ? 'মাস' : 'Months'} value={terms.months} onChange={set('months')} />
              </div>
              <div className="seg" role="group" aria-label={bn ? 'সুদের ধরন' : 'Rate type'}>
                <button aria-pressed={terms.type === 'flat'} onClick={() => set('type')('flat')}>{bn ? 'ফ্ল্যাট' : 'Flat'}</button>
                <button aria-pressed={terms.type === 'reducing'} onClick={() => set('type')('reducing')}>{bn ? 'ক্রমহ্রাসমান' : 'Reducing'}</button>
              </div>
              {c && (
                <div className="xt-result">
                  <div>
                    <small>{bn ? 'আসল বার্ষিক খরচ (আনুমানিক)' : 'True yearly cost (estimate)'}</small>
                    <div className={`rate-v${c.yearly > terms.rate * 1.4 ? ' neg' : ''}`}>{digits(`${c.yearly.toFixed(1)}%`, lang)}</div>
                  </div>
                  <div><small>{bn ? 'মাসিক কিস্তি' : 'Monthly instalment'}</small><div className="mono">{taka(c.pay, lang)}</div></div>
                  <div><small>{bn ? 'মোট খরচ' : 'Total cost'}</small><div className="mono">{taka(c.total, lang)}</div></div>
                  {c.yearly > terms.rate * 1.4 && <Stamp kind="trap" land label={bn ? 'যা দেখায় তার চেয়ে বেশি' : 'Costs more than it looks'} />}
                </div>
              )}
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
    <div className="xt-grid2">
      <div className="xt-stack">
        <div className="xt-form">
          <NumField label={bn ? 'মালের দাম' : 'Cost of goods'} suffix="Tk" value={price} onChange={setPrice} />
          <NumField label={bn ? 'মাস' : 'Months'} value={months} onChange={(n) => setMonths(Math.max(1, Math.min(60, Math.round(n))))} />
        </div>
        <label className="xt-field">
          <span>{bn ? 'মোট মার্কআপ' : 'Total markup'}: <b className="mono">{digits(`${markup}%`, lang)}</b></span>
          <input className="xt-range" type="range" min={2} max={30} value={markup} onChange={(e) => setMarkup(Number(e.target.value))} aria-valuetext={`${markup}%`} />
        </label>
      </div>
      <div className="xt-stack" aria-live="polite">
        <div className="xt-result">
          <div><small>{bn ? 'সমতুল্য বার্ষিক খরচ (আনুমানিক)' : 'Equivalent yearly cost (estimate)'}</small><div className="rate-v">{digits(`${c.yearly.toFixed(1)}%`, lang)}</div></div>
          <div><small>{bn ? 'মার্কআপ' : 'Markup'}</small><div className="mono">{taka(markupTk, lang)}</div></div>
          <div><small>{bn ? 'মাসিক কিস্তি' : 'Monthly'}</small><div className="mono">{taka(c.pay, lang)}</div></div>
        </div>
        <p className="xt-note"><Icon name="spark" size={16} /> {bn ? 'মুরাবাহা হলো নির্দিষ্ট মার্কআপে বিক্রি, সুদ নয়। শুধু খরচ তুলনার জন্য এখানে বার্ষিক হারে দেখানো হলো।' : 'Murabaha is a sale at a fixed markup, not interest. It is shown as a yearly cost only so you can compare fairly.'}</p>
      </div>
    </div>
  );
}

function Match() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  return (
    <div className="xt-stack">
      <ul className="xt-list">
        {loans.map((l) => {
          const low = lowestWith(l);
          const ok = low >= RESERVE;
          return (
            <li key={l.lender}>
              <span className={`xt-ic${ok ? '' : ' short'}`}><Icon name={ok ? 'check' : 'x'} size={20} strokeWidth={2.4} /></span>
              <span className="xt-txt"><b>{bn ? l.lenderBn : l.lender}</b><small>{bn ? 'ঋণ চলাকালে সবচেয়ে কম ব্যালেন্স' : 'Lowest balance during the loan'}: <span className={`mono ${ok ? 'pos' : 'neg'}`}>{taka(low, lang)}</span></small></span>
              <span className="xt-act">{ok ? <Stamp kind="ok" label={bn ? 'ঘাটতি মেটে' : 'Covers the gap'} /> : <Stamp kind="short" label={bn ? 'মেটে না' : 'Does not cover'} />}</span>
            </li>
          );
        })}
      </ul>
      <p className="xt-note"><Icon name="radar" size={16} /> {bn ? 'আগে আদায় ও করিমের বিল ভাগ (পরিকল্পনা B) ধরে হিসাব। সরবরাহকারীর বাকি সুবিধা বিল ভাগের বদলে আসে, তাই সেটি ভাগ ছাড়া ধরা হয়েছে। প্রথম কিস্তি ৩০ দিনের পরে।' : 'Tested with collecting early and splitting the Karim bill (plan B). Supplier finance replaces the split, so it is tested without it. First instalments fall after the 30 days shown.'}</p>
    </div>
  );
}
