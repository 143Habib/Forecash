import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon, Logo } from '../components/Icon';
import { CashTerrain } from '../components/CashTerrain';
import { DayStrip, LangSwitch, Listen, ThemeSwitch } from '../components/Memo';
import { RESERVE, dayDate, planA, project, realistic } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';
import type { World } from '../world/world';
import '../journey.css';

const values = project(realistic);
const rescued = project(planA);
const breach = values.findIndex((v) => v < RESERVE);

const SECTORS = [
  ['shop', 'Small shops', 'মুদি দোকান'], ['truck', 'Street vendors', 'ফেরিওয়ালা'], ['coins', 'Garments & fabric', 'গার্মেন্টস ও কাপড়'],
  ['cup', 'Tea stalls & food', 'চায়ের দোকান'], ['bolt', 'Repair & electrics', 'মেরামত'], ['wage', 'Rural workers', 'গ্রামের শ্রমিক'],
] as const;

function canRun3D(): boolean {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; }
}

/** Sections slide up as they enter; without JS or with reduced motion they are simply there. */
function useReveal(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    el.classList.add('js-motion');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    el.querySelectorAll('.rv').forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [root]);
}

function Chapter({ id, side = 'left', children }: { id?: string; side?: 'left' | 'right' | 'centre' | 'hero'; children: ReactNode }) {
  return <article id={id} className={`chap chap-${side}`}><div className="chap-in"><div className="chap-txt">{children}</div></div></article>;
}

export function Landing() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const root = useRef<HTMLDivElement>(null);
  const journey = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'loading' | 'on' | 'off'>('loading');
  const [past, setPast] = useState(false); // scrolled out of the 3D world: the header takes the page's own colours
  useReveal(root);

  useEffect(() => {
    document.title = bn ? 'Forecash · আগামীকালের ক্যাশ আজই দেখুন' : 'Forecash · See tomorrow’s cash today';
  }, [bn]);

  // The 3D world loads after the words are on screen, and only on devices that can draw it.
  useEffect(() => {
    if (!canRun3D()) { setMode('off'); return; }
    let world: World | null = null, gone = false;
    const el = journey.current!, cv = canvas.current!, h = hud.current!;
    const out = { day: h.querySelector<HTMLElement>('.hud-day')!, val: h.querySelector<HTMLElement>('.hud-val')! };
    let shown = '';
    const onFrame = (t: number, day: number, v: number) => {
      const d = Math.round(day), key = `${d}|${v}`;
      h.style.setProperty('--p', String(Math.min(1, day / 30)));
      if (key !== shown) { shown = key; out.day.textContent = d === 0 ? (bn ? 'আজ' : 'Today') : fmtDate(dayDate(d), lang); out.val.textContent = taka(v, lang); h.classList.toggle('neg', v < RESERVE); }
      h.classList.toggle('end', t > 6.2);
    };
    const onScroll = () => {
      setPast(window.scrollY > el.offsetTop + el.offsetHeight - 60);
      if (!world) return;
      // Each chapter holds the view still while it is read, then the camera travels to the next.
      const vh = window.innerHeight, y = window.scrollY - el.offsetTop, chaps = [...el.querySelectorAll<HTMLElement>('.chap')];
      let t = 0;
      for (let i = 0; i < chaps.length; i++) {
        const top = chaps[i].offsetTop, dwell = Math.max(1, chaps[i].offsetHeight - vh);
        if (y < top) break;
        const k = (y - top) / dwell;
        t = k <= 1 ? i - (i ? 0.12 : 0) + k * (i ? 0.24 : 0.12) : i + 0.12 + Math.min(1, (y - top - dwell) / vh) * (i === chaps.length - 1 ? 0.4 : 0.76);
      }
      world.setT(t);
    };
    const onSize = () => { world?.resize(); onScroll(); };
    const io = new IntersectionObserver(([e]) => world?.setVisible(e.isIntersecting));
    void (async () => {
      try {
        const [{ createWorld }] = await Promise.all([import('../world/world'),
          document.fonts.load('800 60px "Anek Bangla"', 'রহিম Rahim ৳').catch(() => [])]);
        if (gone) return;
        world = createWorld(cv, {
          cash: values, plan: rescued, reserve: RESERVE, reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches, onFrame,
          text: bn
            ? { shop: 'রহিম গার্মেন্টস', flat: '৯%', flatSub: 'ফ্ল্যাট', real: '১৭.৫%', realSub: 'আসল বার্ষিক খরচ', steps: ['১ · আগে আদায়', '২ · বিল দুই ভাগ', '৩ · সস্তা ঋণ'], sms: '+ ৳১২,০০০', bill: '৳৪,২০,০০০' }
            : { shop: 'RAHIM GARMENTS', flat: '9%', flatSub: 'flat', real: '17.5%', realSub: 'true yearly cost', steps: ['1 · Collect early', '2 · Split the bill', '3 · Fair loan'], sms: '+ Tk 12,000', bill: 'Tk 4,20,000' },
        });
        onScroll(); io.observe(el); setMode('on');
      } catch { if (!gone) setMode('off'); }
    })();
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onSize);
    return () => { gone = true; io.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onSize); world?.dispose(); };
  }, [lang]);

  const say = {
    en: 'Forecash sees your cash weeks ahead. Speak your sales and costs in Bangla. It warns you weeks before cash runs short, shows the true cost of any loan, and builds a record that helps you get a fair loan. It never moves your money.',
    bn: 'ফোরক্যাশ কয়েক সপ্তাহ আগেই আপনার ক্যাশ দেখতে পায়। বাংলায় আপনার বিক্রি ও খরচ বলুন। ক্যাশ কমে যাওয়ার কয়েক সপ্তাহ আগেই সতর্ক করে, যেকোনো ঋণের আসল খরচ দেখায়, আর ন্যায্য ঋণ পেতে সাহায্য করে। এটি কখনো আপনার টাকা নাড়াচাড়া করে না।',
  };

  return (
    <div className="land" ref={root}>
      <header className={`land-head over ${past ? 'past' : 'dark-band'}`}>
        <div className="wrap memohead">
          <a className="brand" href="#/"><Logo size={34} /> Forecash</a>
          <nav aria-label={bn ? 'অংশ' : 'Sections'}>
            <a href="#how">{bn ? '৩০ দিনের যাত্রা' : 'The 30-day journey'}</a>
            <a href="#fair">{bn ? 'ন্যায্য ঋণ' : 'Fair credit'}</a>
            <a href="#try">{bn ? 'নিজে দেখুন' : 'Try it'}</a>
          </nav>
          <div className="tools">
            <LangSwitch /><ThemeSwitch />
            <a className="btn primary sm head-cta" href="#/app/today">{bn ? 'অ্যাপ খুলুন' : 'Open the app'}</a>
          </div>
        </div>
      </header>

      <section className={`journey dark-band is-${mode}`} ref={journey} aria-label={bn ? 'একটি দোকানের আগামী ৩০ দিন' : 'One shop’s next 30 days'}>
        <div className="stage" aria-hidden="true">
          {mode !== 'on' && <CashTerrain />}
          {mode !== 'off' && <canvas ref={canvas} className="world" key={lang} />}
          <div className="veil" />
          <div className="hud" ref={hud}>
            <b className="hud-day">{bn ? 'আজ' : 'Today'}</b>
            <span className="hud-track"><i /><em style={{ left: `${(breach / 30) * 100}%` }} /></span>
            <b className="hud-val">{taka(values[0], lang)}</b>
          </div>
        </div>

        <div className="chaps">
          <Chapter side="hero">
            <h1>{bn ? <>আগামীকালের ক্যাশ <span>আজই দেখুন।</span></> : <>See tomorrow’s cash <span>today.</span></>}</h1>
            <p>{bn
              ? <>বাংলায় বিক্রি আর খরচ বলুন। Forecash <b>ক্যাশ কমার কয়েক সপ্তাহ আগেই সতর্ক করে</b>।</>
              : <>Say your sales and costs out loud. Forecash <b>warns you weeks before cash runs short</b>.</>}</p>
            <div className="lt-cta">
              <a className="btn primary" href="#/app/today">{bn ? 'অ্যাপ খুলুন' : 'Open the app'} <Icon name="arrow" size={18} /></a>
              <Listen text={say} />
            </div>
            <a className="walk" href="#how"><i aria-hidden="true" /> {bn ? 'স্ক্রল করুন: রহিমের আগামী ৩০ দিনে হাঁটুন' : 'Scroll to walk through Rahim’s next 30 days'}</a>
          </Chapter>

          <Chapter id="how">
            <h2>{bn ? 'আপনি বলেন, পথ তৈরি হয়।' : 'You speak. The road gets built.'}</h2>
            <p>{bn ? 'প্রতিটি বিক্রি, বিল আর বিকাশ SMS সামনের রাস্তার একটি টুকরো। রাস্তা যত উঁচু, হাতে তত টাকা।' : 'Every sale, bill and bKash SMS becomes a piece of the road ahead. The higher the road, the more cash you have.'}</p>
            <a className="btn ghost" href="#/app/add"><Icon name="mic" size={18} /> {bn ? 'একটি হিসাব বলুন' : 'Speak a record'}</a>
          </Chapter>

          <Chapter side="right">
            <h2 className="bad">{bn ? '৪ ডিসেম্বর রাস্তা শেষ।' : 'On Friday 4 December, the road drops.'}</h2>
            <p>{bn ? 'কাপড়ের ৳৪,২০,০০০ বিল আসে গ্রাহকের টাকার আগে। বেশিরভাগ দোকান সেদিন সকালে টের পায়। রহিম জানে আজই।' : 'A Tk 4,20,000 fabric bill lands before the customers pay. Most shops find out that morning. Rahim knows today.'}</p>
          </Chapter>

          <Chapter>
            <h2>{bn ? 'তাই আগেই সেতু বানান।' : 'So he builds the bridge first.'}</h2>
            <ol className="steps3">
              <li><Icon name="users" size={20} /> {bn ? 'ঢাকা ফ্যাশনের ৳৮০,০০০ আগে আদায়' : 'Collect Tk 80,000 early'}</li>
              <li><Icon name="tear" size={20} /> {bn ? 'বড় বিলটি দুই ভাগে দেওয়া' : 'Split the big bill in two'}</li>
              <li><Icon name="bank" size={20} /> {bn ? 'সবচেয়ে সস্তা ঋণটি নেওয়া' : 'Borrow the cheapest fair loan'}</li>
            </ol>
            <p>{bn ? 'প্রতিটি ধাপে তাঁর হ্যাঁ লাগে। Forecash নিজে কখনো টাকা নাড়ায় না।' : 'Each step needs his yes. Forecash never moves money by itself.'}</p>
          </Chapter>

          <Chapter id="fair">
            <h2>{bn ? '“৯% ফ্ল্যাট” আসলে ১৭.৫%।' : '“9% flat” is really 17.5%.'}</h2>
            <p>{bn ? 'মাসে মাসে শোধ করলেও সুদ ধরা হয় পুরো টাকার ওপর। সই করার আগে Forecash সাইনটা ঘুরিয়ে দেখায়।' : 'You repay every month, but pay interest on the full amount all year. Forecash turns the sign around before you sign.'}</p>
            <a className="btn ghost" href="#/app/loans">{bn ? 'ঋণ তুলনা করুন' : 'Compare loans'}</a>
          </Chapter>

          <Chapter side="right">
            <h2>{bn ? 'আপনার হিসাবই দরজা খোলে।' : 'Your own records open the gate.'}</h2>
            <p>{bn ? 'বেতনের কাগজ নেই, ব্যাংকের ইতিহাস নেই? রোজকার হিসাব থেকে স্বাক্ষরিত পাসপোর্ট, যা ব্যাংক বা এনজিও QR দিয়ে যাচাই করতে পারে।' : 'No salary papers, no bank history? Your daily records become a signed passport that a bank or NGO can check by QR.'}</p>
            <a className="btn ghost" href="#/app/passport">{bn ? 'পাসপোর্ট দেখুন' : 'See the passport'}</a>
          </Chapter>

          <Chapter side="centre">
            <h2>{bn ? '২৩ ডিসেম্বর। দোকান খোলা, মাথা উঁচু।' : '23 December. Still open, still standing.'}</h2>
            <p>{bn ? 'রপ্তানির টাকা এল। মাঝখানের খাদটা রহিম পার হলো, কারণ সে আগেই দেখেছিল।' : 'The export order pays. Rahim crossed the gap because he saw it coming.'}</p>
            <div className="lt-cta"><a className="btn primary" href="#/app/today">{bn ? 'অ্যাপ খুলুন' : 'Open the app'} <Icon name="arrow" size={18} /></a></div>
          </Chapter>
        </div>
      </section>

      <section id="try" className="band band-strip rv" aria-labelledby="strip-h">
        <div className="wrap">
          <h2 className="band-h" id="strip-h">{bn ? 'এবার নিজে দেখুন।' : 'Now look for yourself.'}</h2>
          <p className="sub">{bn ? 'যেকোনো দিনে আঙুল রাখুন। ওই দিন রহিমের হাতে কত থাকবে, দেখা যাবে।' : 'Touch any day to see how much cash Rahim will have.'}</p>
          <DayStrip values={values} start={breach} label={bn ? 'আগামী ৩০ দিনের ক্যাশ' : 'Next 30 days of cash, sample business'} />
        </div>
      </section>

      <section id="impact" className="band rv">
        <div className="wrap">
          <h2 className="band-h">{bn ? 'যে দোকানগুলো বাংলাদেশ চালায়, তাদের জন্য তৈরি।' : 'Made for the shops that keep Bangladesh running.'}</h2>
          <ul className="sectors">{SECTORS.map(([ic, en, b]) => <li key={en}><Icon name={ic} size={18} /> {bn ? b : en}</li>)}</ul>
          <div className="math">
            <div className="calc">
              <div><span>{bn ? 'বাংলাদেশে কুটির, ক্ষুদ্র ও মাঝারি প্রতিষ্ঠান' : 'Cottage, micro, small and medium businesses in Bangladesh'}</span><b>{bn ? '৭৮ লাখ+' : '7.8M+'}</b></div>
              <div><span>{bn ? 'Forecash কত দিন আগে দেখে' : 'Days ahead Forecash looks'}</span><b>{digits(30, lang)}</b></div>
              <div><span>{bn ? 'Forecash কতবার আপনার টাকা নাড়ায়' : 'Times Forecash moves your money'}</span><b>{digits(0, lang)}</b></div>
            </div>
            <p className="sub">{bn ? 'জাতিসংঘের টেকসই উন্নয়ন লক্ষ্য ৮.৩: ক্ষুদ্র ও মাঝারি ব্যবসার বৃদ্ধি ও আর্থিক সেবায় প্রবেশ। আমরা মাপি: আগে ধরা পড়া ঘাটতি, কম খরচের ঋণ, আর পাসপোর্ট দিয়ে পাওয়া ঋণ।' : 'UN SDG target 8.3: growth of micro, small and medium businesses and their access to financial services. We count cash gaps caught early, cheaper credit taken, and loans won with a passport.'}</p>
          </div>
        </div>
      </section>

      <footer className="band land-foot">
        <div className="wrap">
          <span><Logo size={22} /> © 2026 Forecash · {bn ? 'ওপেন সোর্স (MIT)' : 'Open source (MIT)'}</span>
          <span className="muted">{bn ? 'নমুনা তথ্য · প্রোটোটাইপ' : 'Sample data · prototype'}</span>
        </div>
      </footer>
    </div>
  );
}
