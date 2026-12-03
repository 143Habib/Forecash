// The rest of the landing page. Each section floats over the same 3D world; `data-scene` tells the world which shape to take.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon, Logo } from '../components/Icon';
import { GetAppButton } from '../components/GetApp';
import { DayStrip } from '../components/Memo';
import { RESERVE, START_CASH, project, realistic } from '../data';
import { digits, taka, useLang } from '../i18n';
import { flatLoan, payments } from '../payments';
import { speak } from '../speak';

const values = project(realistic);
const breach = values.findIndex((v) => v < RESERVE);

function Scene({ id, side = 'left', children }: { id: string; side?: 'left' | 'right' | 'centre' | 'wide'; children: ReactNode }) {
  return <section id={id} className={`chap scene scene-${side}`}><div className="scene-in rv">{children}</div></section>;
}

/** Starts something when it scrolls into view, stops it when it leaves. */
function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

/* ---------- The phone: five things you can try without leaving the page ---------- */

const DEMOS = [
  { id: 'pay', en: 'It says who paid', bn: 'কে টাকা দিল, বলে দেয়', subEn: 'No need to check your phone in the middle of a sale.', subBn: 'বেচাকেনার মাঝে ফোন দেখতে হয় না।' },
  { id: 'say', en: 'It writes what you say', bn: 'মুখে বলুন, লিখে নেবে', subEn: 'Bangla, Banglish or English. You check before it is kept.', subBn: 'বাংলা, বাংলিশ বা ইংরেজি। রাখার আগে আপনি দেখে নেন।' },
  { id: 'goal', en: 'It fills a box for Eid', bn: 'ঈদের বাক্স ভরে দেয়', subEn: 'Set money aside in taka notes, a little each week.', subBn: 'প্রতি সপ্তাহে একটু করে, নোট ধরে ধরে।' },
  { id: 'stock', en: 'It sees the shelf emptying', bn: 'তাক খালি হচ্ছে, আগেই দেখে', subEn: 'And whether you can afford to refill it.', subBn: 'আর নতুন মাল কিনলে ক্যাশে কুলাবে কি না।' },
  { id: 'ask', en: 'It answers from your own books', bn: 'আপনার হিসাব থেকেই উত্তর দেয়', subEn: 'With the records it used, so you can check.', subBn: 'কোন হিসাব থেকে বলছে, সেটাও দেখায়।' },
] as const;
type Demo = (typeof DEMOS)[number]['id'];

function PayDemo() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const [n, setN] = useState(0);
  const last = n ? payments[(n - 1) % payments.length] : null;
  const total = Array.from({ length: n }, (_, i) => payments[i % payments.length].amount).reduce((a, b) => a + b, 0);
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);
  const take = () => { const p = payments[n % payments.length]; setN(n + 1); stop.current(); stop.current = speak(p.say, lang, () => {}); };
  return (
    <div className="dm dm-pay">
      <span className="dm-top">{bn ? 'আজকের বিক্রি' : 'Sales today'}</span>
      <b className="dm-big" aria-live="polite">{taka(total, lang)}</b>
      <div className="dm-orb" key={n} data-on={n > 0}><i /><i /><i /><Icon name="speaker" size={34} /></div>
      <p className="dm-line">{last ? <><b>{bn ? last.whoBn : last.who}</b> +{taka(last.amount, lang)} <small>{bn ? ({ bKash: 'বিকাশ', Nagad: 'নগদ', Cash: 'হাতে হাতে' } as Record<string, string>)[last.via] ?? last.via : last.via}</small></> : (bn ? 'টাকার অপেক্ষায়…' : 'Waiting for a payment…')}</p>
      <button className="dm-btn" onClick={take}>{bn ? 'নমুনা পেমেন্ট আনুন' : 'Send a sample payment'}</button>
    </div>
  );
}

const SAID = { en: 'Aj cha nasta 250, dokan bhara 5000 dilam', bn: 'আজ চা-নাস্তা ২৫০, দোকান ভাড়া ৫০০০ দিলাম' };
function SayDemo() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const words = SAID[lang].split(' ');
  const [k, setK] = useState(-1);
  const [kept, setKept] = useState(false);
  useEffect(() => { if (k < 0 || k >= words.length + 1) return; const id = setTimeout(() => setK(k + 1), k === words.length ? 500 : 260); return () => clearTimeout(id); }, [k, words.length]);
  const done = k > words.length;
  return (
    <div className="dm dm-say">
      <button className={`dm-mic${k >= 0 && !done ? ' on' : ''}`} onClick={() => { setKept(false); setK(0); }} aria-label={bn ? 'নমুনা কথা চালান' : 'Play the sample sentence'}><Icon name="mic" size={34} /></button>
      <p className="dm-said" aria-live="polite">{k < 0 ? (bn ? 'মাইকে চাপ দিন' : 'Tap the microphone') : <>“{words.slice(0, k).join(' ')}{!done && <i className="caret" />}”</>}</p>
      <ul className={`dm-rows${done ? ' in' : ''}`} aria-hidden={!done}>
        <li><span>{bn ? 'চা-নাস্তা' : 'Tea & snacks'}</span><b>−{taka(250, lang)}</b></li>
        <li><span>{bn ? 'দোকান ভাড়া' : 'Shop rent'}</span><b>−{taka(5000, lang)}</b></li>
      </ul>
      <button className="dm-btn" disabled={!done || kept} onClick={() => setKept(true)}>{kept ? (bn ? 'খাতায় উঠেছে ✓' : 'In your books ✓') : (bn ? 'ঠিক আছে, রাখুন' : 'Looks right, keep it')}</button>
    </div>
  );
}

function GoalDemo() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const goal = 30000;
  const [have, setHave] = useState(12500);
  const left = Math.max(0, goal - have), weeks = Math.ceil(left / 2500);
  return (
    <div className="dm dm-goal">
      <span className="dm-top">{bn ? 'ঈদের বাজার' : 'Eid stock'}</span>
      <b className="dm-big" aria-live="polite">{taka(have, lang)}</b>
      <div className="dm-vessel" style={{ '--f': have / goal } as CSSProperties}><i /><span>{digits(Math.round((have / goal) * 100), lang)}%</span></div>
      <p className="dm-line">{left ? (bn ? `সপ্তাহে ৳২,৫০০ রাখলে আর ${digits(weeks, lang)} সপ্তাহ` : `${weeks} more week${weeks > 1 ? 's' : ''} at Tk 2,500 a week`) : (bn ? 'লক্ষ্য পূরণ!' : 'You made it.')}</p>
      <div className="dm-two">{[500, 1000].map((v) => <button key={v} className="dm-btn" disabled={!left} onClick={() => setHave((h) => Math.min(goal, h + v))}>+{taka(v, lang)}</button>)}</div>
    </div>
  );
}

function StockDemo() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const [left, setLeft] = useState(24);
  const low = left <= 12, after = START_CASH - 36000;
  return (
    <div className="dm dm-stock">
      <span className="dm-top">{bn ? 'সুতি কাপড়' : 'Cotton fabric'}</span>
      <b className={`dm-big${low ? ' low' : ''}`} aria-live="polite">{bn ? `${digits(left, lang)} থান` : `${left} rolls`}</b>
      <div className="dm-shelf" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} className={i < left ? '' : 'out'} />)}</div>
      <p className="dm-line">{low
        ? (bn ? `আর ${digits(Math.max(1, Math.round(left / 4)), lang)} দিন চলবে। নতুন মাল ৳৩৬,০০০, হাতে থাকবে ${taka(after, lang)}` : `${Math.max(1, Math.round(left / 4))} day${Math.round(left / 4) > 1 ? 's' : ''} left. A refill is Tk 36,000 and leaves ${taka(after, lang)}`)
        : (bn ? `আর ${digits(Math.round(left / 4), lang)} দিন চলবে` : `${Math.round(left / 4)} days left`)}</p>
      <button className="dm-btn" onClick={() => setLeft(low && left <= 4 ? 24 : Math.max(0, left - 4))}>{left <= 4 ? (bn ? 'তাক ভরুন' : 'Refill the shelf') : (bn ? '৪ থান বিক্রি করুন' : 'Sell 4 rolls')}</button>
    </div>
  );
}

const QA = [
  { q: ['Hate koto ache?', 'হাতে কত আছে?'], a: [`${taka(START_CASH)}. That is ${taka(START_CASH - RESERVE)} above your safe limit.`, `${taka(START_CASH, 'bn')}। নিরাপদ সীমার চেয়ে ${taka(START_CASH - RESERVE, 'bn')} বেশি।`], s: ['From 5 records up to today', 'আজ পর্যন্ত ৫টি হিসাব থেকে'] },
  { q: ['Ke ke baki?', 'কে কে বাকি রেখেছে?'], a: ['Four customers owe Tk 8,35,000. Nupur Boutique is 12 days late.', '৪ জনের কাছে ৳৮,৩৫,০০০ বাকি। নুপুর বুটিক ১২ দিন দেরি করছে।'], s: ['From the dues book', 'বাকির খাতা থেকে'] },
  { q: ['Karim er bill dite parbo?', 'করিমের বিল দিতে পারব?'], a: ['Not in full on 4 December. Pay it in two halves, collect one due early and take the bank loan, and it works.', '৪ ডিসেম্বর পুরোটা পারবেন না। দুই ভাগে দিন, একটা বাকি আগে তুলুন আর ব্যাংকের ঋণটা নিন, তাহলে হবে।'], s: ['From the 30-day forecast', '৩০ দিনের পূর্বাভাস থেকে'] },
];
function AskDemo() {
  const { lang } = useLang(); const k = lang === 'bn' ? 1 : 0;
  const [i, setI] = useState(0);
  return (
    <div className="dm dm-ask">
      <div className="dm-chat" key={i} aria-live="polite"><p className="me">{QA[i].q[k]}</p><p className="it">{QA[i].a[k]}<small>{QA[i].s[k]}</small></p></div>
      <div className="dm-qs">{QA.map((x, n) => <button key={n} aria-pressed={n === i} onClick={() => setI(n)}>{x.q[k]}</button>)}</div>
    </div>
  );
}

const DEMO_UI: Record<Demo, () => React.JSX.Element> = { pay: PayDemo, say: SayDemo, goal: GoalDemo, stock: StockDemo, ask: AskDemo };

function Inside() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const [d, setD] = useState<Demo>('pay');
  const Ui = DEMO_UI[d];
  return (
    <Scene id="inside" side="wide">
      <div className="ins">
        <div className="ins-l">
          <h2>{bn ? 'পড়ে বুঝতে হয় না। করেই দেখুন।' : 'Nothing to read up on. Just try it.'}</h2>
          <div className="ins-list" role="tablist" aria-label={bn ? 'কী কী করতে পারে' : 'What it can do'}>
            {DEMOS.map((x) => (
              <button key={x.id} role="tab" id={`dt-${x.id}`} aria-controls="dm-panel" aria-selected={d === x.id} onClick={() => setD(x.id)}>
                <b>{bn ? x.bn : x.en}</b><span><small>{bn ? x.subBn : x.subEn}</small></span>
              </button>
            ))}
          </div>
        </div>
        <div className="phone" role="tabpanel" id="dm-panel" aria-labelledby={`dt-${d}`}>
          <div className="phone-face"><span className="phone-cam" aria-hidden="true" /><Ui key={d} /></div>
        </div>
      </div>
    </Scene>
  );
}

/* ---------- The loan sum, done in front of you ---------- */

function LoanTruth() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const [amt, setAmt] = useState(200000);
  const [flat, setFlat] = useState(9);
  const [mon, setMon] = useState(12);
  const r = flatLoan(amt, flat, mon), real = r.yearly.toFixed(1);
  const rows: [string, string, number, number, number, number, (n: number) => void][] = [
    [bn ? 'কত টাকা' : 'Amount', taka(amt, lang), 20000, 500000, 10000, amt, setAmt],
    [bn ? 'বলা সুদ (ফ্ল্যাট)' : 'Rate they say (flat)', `${digits(flat, lang)}%`, 4, 20, 0.5, flat, setFlat],
    [bn ? 'কত মাস' : 'Months', digits(mon, lang), 3, 24, 1, mon, setMon],
  ];
  return (
    <Scene id="truth" side="left">
      <h2>{bn ? 'আপনার ঋণের আসল সুদ কত?' : 'What does your loan really cost?'}</h2>
      <div className="glass truth">
        {rows.map(([label, show, min, max, step, v, set]) => (
          <label key={label}><span>{label}<b>{show}</b></span>
            <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(Number(e.target.value))} style={{ '--p': `${((v - min) / (max - min)) * 100}%` } as CSSProperties} /></label>
        ))}
        <div className="truth-out" aria-live="polite">
          <div className="said"><small>{bn ? 'ওরা বলে' : 'They say'}</small><b>{digits(flat, lang)}%</b></div>
          <div className="real"><small>{bn ? 'আসলে বছরে' : 'Really, per year'}</small><b>{digits(real, lang)}%</b></div>
        </div>
        <p>{bn ? `মাসে ${taka(r.pay, lang)} করে দেবেন। মোট সুদ ${taka(r.interest, lang)}।` : `You pay ${taka(r.pay, lang)} a month, ${taka(r.interest, lang)} in interest.`}</p>
      </div>
    </Scene>
  );
}

/* ---------- What happens behind one spoken sentence ---------- */

const STEPS = [
  { en: 'You speak', bn: 'আপনি বলেন', dEn: '“Paid 5,000 for the shop.” Any mix of Bangla and English. If the line is down, the phone holds it and sends it later.', dBn: '“দোকান ভাড়া ৫০০০ দিলাম।” বাংলা-ইংরেজি মিশিয়েও চলে। নেট না থাকলে ফোনে জমা থাকে, পরে যায়।' },
  { en: 'It drafts', bn: 'খসড়া হয়', dEn: 'The sentence becomes a draft: rent, Tk 5,000, today. Every amount is checked against the words you said.', dBn: 'কথাটা হয়ে যায় খসড়া: ভাড়া, ৳৫,০০০, আজ। প্রতিটি অঙ্ক আপনার বলা কথার সঙ্গে মেলানো হয়।' },
  { en: 'You say yes', bn: 'আপনি হ্যাঁ বলেন', dEn: 'Nothing enters the books until you tap. Corrections keep the old value visible.', dBn: 'আপনি না চাপলে খাতায় কিছু ওঠে না। পরে বদলালেও আগেরটা দেখা যায়।' },
  { en: 'The month redraws', bn: 'মাসটা নতুন করে আঁকা হয়', dEn: 'Plain arithmetic, not a guess by a chatbot, replays your next 30 days with bills, dues and habits.', dBn: 'চ্যাটবটের আন্দাজ নয়, সোজা হিসাব। বিল, বাকি আর অভ্যাস ধরে আগামী ৩০ দিন আবার গোনা হয়।' },
  { en: 'It warns, with a plan', bn: 'সতর্ক করে, সঙ্গে সমাধান', dEn: 'If a day falls below your safe limit you hear about it, with steps you can take. You take them, not the app.', dBn: 'কোনো দিন নিরাপদ সীমার নিচে নামলে জানায়, সঙ্গে কী করা যায়। কাজটা করেন আপনি, অ্যাপ নয়।' },
];

function Behind() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const [ref, seen] = useSeen<HTMLDivElement>();
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!seen || held || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setTimeout(() => setI((x) => (x + 1) % STEPS.length), 4200);
    return () => clearTimeout(id);
  }, [seen, held, i]);
  return (
    <Scene id="behind" side="centre">
      <h2>{bn ? 'একটা কথার পেছনে কী কী ঘটে।' : 'What happens behind one sentence.'}</h2>
      <div className="flow" ref={ref} style={{ '--i': i } as CSSProperties}>
        <div className="flow-rail" role="tablist" aria-label={bn ? 'ধাপ' : 'Steps'}>
          {STEPS.map((s, n) => <button key={s.en} role="tab" aria-selected={n === i} className={n < i ? 'done' : ''} onClick={() => { setHeld(true); setI(n); }}><i />{bn ? s.bn : s.en}</button>)}
        </div>
        <p className="flow-txt" key={i} role="tabpanel">{bn ? STEPS[i].dBn : STEPS[i].dEn}</p>
      </div>
      <small className="flow-note">{bn ? 'এই প্রোটোটাইপ নমুনা তথ্যে ধাপগুলো দেখায়। সার্ভারের অংশ এরপর তৈরি হবে।' : 'This prototype acts the steps out with sample data. The server side comes next.'}</small>
    </Scene>
  );
}

/* ---------- Promises and questions ---------- */

const FAQ = [
  { q: ['Can it take money from my account?', 'এটা কি আমার টাকা তুলতে পারে?'], a: ['No. Nothing in it can send money. When you mark a bill or a salary as paid, it only writes that down; you pay the way you already do.', 'না। এটা দিয়ে টাকা পাঠানোই যায় না। বিল বা বেতন “দেওয়া হয়েছে” চাপলে শুধু লিখে রাখে; টাকা আপনি আগের মতোই দেন।'] },
  { q: ['I cannot read well. Can I use it?', 'আমি ভালো পড়তে পারি না। চালাতে পারব?'], a: ['Yes. Pictures, colours and taka notes do the work, and every screen can be read aloud in Bangla.', 'পারবেন। ছবি, রং আর টাকার নোট দিয়েই কাজ চলে। প্রতিটি পাতা বাংলায় পড়ে শোনায়।'] },
  { q: ['Who sees my numbers?', 'আমার হিসাব কে দেখে?'], a: ['You, and the people you add. A lender sees only the passport you choose to share, until it expires or you cancel it.', 'আপনি, আর যাদের আপনি যোগ করেন। ব্যাংক দেখে শুধু আপনার দেওয়া পাসপোর্টটুকু, মেয়াদ শেষ হওয়া বা বাতিল করা পর্যন্ত।'] },
  { q: ['Is this the finished app?', 'এটাই কি পুরো অ্যাপ?'], a: ['It is a working prototype with a made-up shop. You can try every screen; nothing you tap is sent or stored.', 'এটা একটা বানানো দোকানের নমুনা হিসাব দিয়ে চলা প্রোটোটাইপ। সব পাতা চালিয়ে দেখতে পারেন; কিছুই কোথাও যায় না, জমাও হয় না।'] },
];

export function LandingMore() {
  const { lang } = useLang(); const bn = lang === 'bn', k = bn ? 1 : 0;
  return (
    <>
      <Scene id="impact" side="left">
        <p className="huge">{bn ? '৭১.৬ লাখ' : '7.16 million'}</p>
        <h2>{bn ? 'ছোট ব্যবসা জ্বালিয়ে রাখে এই দেশের আলো।' : 'small businesses keep these lights on.'}</h2>
        <p>{bn ? 'মুদি, চায়ের দোকান, দর্জি, ফেরিওয়ালা, মেরামতের দোকান। বেশিরভাগের হিসাব খাতায় আর মাথায়। সামনের মাসটা আগে দেখা গেলে অনেক ধার আর নিতে হয় না।' : 'Grocers, tea stalls, tailors, vendors, repair shops. Most keep their books on paper and in their heads. See next month early, and many loans never need to happen.'}</p>
        <p className="sdg">{bn ? 'জাতিসংঘের টেকসই উন্নয়ন লক্ষ্য ৮.৩: ছোট ব্যবসার বৃদ্ধি আর ন্যায্য আর্থিক সেবা।' : 'UN Sustainable Development Goal 8.3: growth of small businesses, with fair access to finance.'}</p>
      </Scene>

      <Scene id="try" side="wide">
        <div className="try-h"><h2>{bn ? 'যেকোনো দিনে আঙুল রাখুন।' : 'Put a finger on any day.'}</h2><p>{bn ? 'ওই দিন রহিমের হাতে কত থাকবে, দেখা যাবে।' : 'See how much cash Rahim will have.'}</p></div>
        <div className="glass try"><DayStrip values={values} start={breach} label={bn ? 'আগামী ৩০ দিনের ক্যাশ' : 'Next 30 days of cash, sample business'} /></div>
      </Scene>

      <Inside />
      <LoanTruth />
      <Behind />

      <Scene id="trust" side="right">
        <h2>{bn ? 'টাকা আপনার। সিদ্ধান্তও আপনার।' : 'Your money. Your decision.'}</h2>
        <div className="faq">
          {FAQ.map((f, n) => <details key={n} name="faq" open={n === 0}><summary>{f.q[k]}<i aria-hidden="true" /></summary><p>{f.a[k]}</p></details>)}
        </div>
      </Scene>

      <section id="start" className="chap scene scene-centre scene-end">
        <div className="scene-in rv">
          <h2>{bn ? <>রহিম আগেই দেখেছিল। <span>এবার আপনার পালা।</span></> : <>Rahim saw it coming. <span>Now it’s your turn.</span></>}</h2>
          <p>{bn ? 'আজকের ক্যাশ থেকেই শুরু। আগামীকালের পথটা Forecash এঁকে দেয়।' : 'Start with the cash you have today. Forecash draws the road to tomorrow.'}</p>
          <div className="lt-cta">
            <a className="btn primary" href="#/app/today">{bn ? 'অ্যাপ খুলুন' : 'Open the app'} <Icon name="arrow" size={18} /></a>
            <a className="btn ghost" href="#/app/today/tour">{bn ? '১ মিনিটের ট্যুর' : '1-minute tour'}</a>
            <GetAppButton />
          </div>
        </div>
        <footer className="end-foot">
          <span><Logo size={22} /> © {digits(2026, lang)} Forecash · {bn ? 'ওপেন সোর্স (MIT)' : 'Open source (MIT)'}</span>
          <span>{bn ? 'নমুনা তথ্য · প্রোটোটাইপ' : 'Sample data · prototype'}</span>
        </footer>
      </section>
    </>
  );
}
