import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon, Logo } from '../components/Icon';
import { loadApp } from '../App';
import { bootDrawn, bootReady } from '../boot';
import { GetAppButton } from '../components/GetApp';
import { LangSwitch, Listen } from '../components/Memo';
import { LandingMore } from './LandingMore';
import { RESERVE, dayDate, planA, project, realistic } from '../data';
import { fmtDate, taka, useLang } from '../i18n';
import type { World } from '../world/world';
import '../journey.css';

const values = project(realistic);
const rescued = project(planA);
const breach = values.findIndex((v) => v < RESERVE);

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

export function LandingHead() {
  const bn = useLang().lang === 'bn';
  return (
    <header className="land-head over">
      <div className="wrap memohead">
        <a className="brand" href="#/"><Logo size={34} /> Forecash</a>
        <nav aria-label={bn ? 'অংশ' : 'Sections'}>
          <a href="#how">{bn ? '৩০ দিনের যাত্রা' : 'The 30-day journey'}</a>
          <a href="#inside">{bn ? 'চালিয়ে দেখুন' : 'Try it'}</a>
          <a href="#truth">{bn ? 'ঋণের আসল খরচ' : 'True loan cost'}</a>
          <a href="#trust">{bn ? 'প্রশ্ন' : 'Questions'}</a>
        </nav>
        <div className="tools">
          <LangSwitch />
          <a className="btn primary sm head-cta" href="#/app/today">{bn ? 'অ্যাপ খুলুন' : 'Open the app'}</a>
        </div>
      </div>
    </header>
  );
}

/** A picture of the 3D world's first moment. It is what you see while the world loads, and all you see on devices that cannot draw it. */
export function Poster() {
  const { lang } = useLang();
  return (
    <picture className="poster" key={lang}>
      <source media="(max-aspect-ratio: 95/100)" srcSet={`/poster/${lang}-tall.webp`} />
      <img src={`/poster/${lang}-wide.webp`} alt="" fetchPriority="high" decoding="sync" />
    </picture>
  );
}

export function Hero() {
  const bn = useLang().lang === 'bn';
  const say = {
    en: 'Forecash sees your cash weeks ahead. Speak your sales and costs in Bangla. It warns you weeks before cash runs short, shows the true cost of any loan, and builds a record that helps you get a fair loan. It never moves your money.',
    bn: 'ফোরক্যাশ কয়েক সপ্তাহ আগেই আপনার ক্যাশ দেখতে পায়। বাংলায় আপনার বিক্রি ও খরচ বলুন। ক্যাশ কমে যাওয়ার কয়েক সপ্তাহ আগেই সতর্ক করে, যেকোনো ঋণের আসল খরচ দেখায়, আর ন্যায্য ঋণ পেতে সাহায্য করে। এটি কখনো আপনার টাকা নাড়াচাড়া করে না।',
  };
  return (
    <Chapter side="hero">
      <h1>{bn ? <>আগামীকালের ক্যাশ <span>আজই দেখুন।</span></> : <>See tomorrow’s cash <span>today.</span></>}</h1>
      <p>{bn
        ? <>বাংলায় বিক্রি আর খরচ বলুন। Forecash <b>ক্যাশ কমার কয়েক সপ্তাহ আগেই সতর্ক করে</b>।</>
        : <>Say your sales and costs out loud. Forecash <b>warns you weeks before cash runs short</b>.</>}</p>
      <div className="lt-cta">
        <a className="btn primary" href="#/app/today">{bn ? 'অ্যাপ খুলুন' : 'Open the app'} <Icon name="arrow" size={18} /></a>
        <GetAppButton />
        <Listen text={say} />
      </div>
      <a className="walk" href="#how"><i aria-hidden="true" /> {bn ? 'স্ক্রল করুন: রহিমের আগামী ৩০ দিনে হাঁটুন' : 'Scroll to walk through Rahim’s next 30 days'}</a>
    </Chapter>
  );
}

export function Landing() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const root = useRef<HTMLDivElement>(null);
  const journey = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'loading' | 'on' | 'off'>('loading');
  useReveal(root);
  useEffect(() => { if (mode !== 'loading') bootReady(2); }, [mode]);

  useEffect(() => {
    document.title = bn ? 'Forecash · আগামীকালের ক্যাশ আজই দেখুন' : 'Forecash · See tomorrow’s cash today';
  }, [bn]);

  // The 3D world loads after the words are on screen, and only on devices that can draw it.
  useEffect(() => {
    if (!canRun3D()) { setMode('off'); return; }
    setMode('loading');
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
      if (!world) return;
      // Each chapter holds the view still while it is read, then the camera travels to the next.
      const vh = window.innerHeight, y = window.scrollY - el.offsetTop, chaps = [...el.querySelectorAll<HTMLElement>('.chap')];
      let t = 0;
      for (let i = 0; i < chaps.length; i++) {
        const top = chaps[i].offsetTop, dwell = Math.max(1, chaps[i].offsetHeight - vh);
        if (y < top) break;
        const k = (y - top) / dwell;
        t = k <= 1 ? i - (i ? 0.14 : 0) + k * (i ? 0.28 : 0.14) : i + 0.14 + Math.min(1, (y - top - dwell) / vh) * (i === chaps.length - 1 ? 0.16 : 0.72);
      }
      world.setT(t);
      // Words stay in their own place and fade, so they never slide across the menu, the date bar or the next words.
      for (const c of chaps) {
        if (c.classList.contains('scene')) break;
        const d = y - c.offsetTop, over = d < 0 ? d : Math.max(0, d - (c.offsetHeight - vh)), k = Math.min(1, Math.abs(over) / vh / 0.42), box = c.firstElementChild as HTMLElement, o = String(Math.round(Math.max(0, 1 - k * 1.15) * 100) / 100);
        if (o === box.dataset.o) continue;
        box.dataset.o = o; box.style.opacity = o; box.style.translate = `0 ${Math.sign(over) * k * 0.36 * vh}px`; box.style.pointerEvents = k > 0.5 ? 'none' : '';
      }
    };
    // how far down the last screen its closing words begin; the 3D fits itself above them
    const measure = () => { let y = 0; for (let n = el.querySelector<HTMLElement>('.scene-end h2'); n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop; world?.setEnd((y - (document.documentElement.scrollHeight - window.innerHeight)) / window.innerHeight); };
    const onSize = () => { world?.resize(); measure(); onScroll(); };
    const io = new IntersectionObserver(([e]) => world?.setVisible(e.isIntersecting));
    void (async () => {
      try {
        const [{ createWorld }] = await Promise.all([import('../world/world'), document.fonts.load('600 60px "Anek Bangla"', bn ? 'রহিম ১৭.৫%' : 'Rahim 17.5%').catch(() => []), document.fonts.load('700 60px "Anek Mini"', '৳').catch(() => [])]);
        await bootDrawn;
        if (gone) return;
        world = await createWorld(cv, {
          cash: values, plan: rescued, reserve: RESERVE, reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches, onFrame,
          text: bn
            ? { shop: 'রহিম গার্মেন্টস', flat: '৯%', flatSub: 'ফ্ল্যাট', real: '১৭.৫%', realSub: 'আসল বার্ষিক খরচ', steps: ['১ · আগে আদায়', '২ · বিল দুই ভাগ', '৩ · সস্তা ঋণ'], before: 'কিছু না করলে', after: 'পরিকল্পনা নিলে', sms: '+ ৳১২,০০০', smsSub: 'পেমেন্ট SMS', bill: '৳৪,২০,০০০', billSub: 'কাপড়ের বিল', voice: 'ভয়েস নোট', khata: 'খাতার পাতা' }
            : { shop: 'RAHIM GARMENTS', flat: '9%', flatSub: 'flat', real: '17.5%', realSub: 'true yearly cost', steps: ['1 · Collect early', '2 · Split the bill', '3 · Fair loan'], before: 'If he does nothing', after: 'With the plan', sms: '+ Tk 12,000', smsSub: 'Payment SMS', bill: 'Tk 4,20,000', billSub: 'Fabric bill', voice: 'Voice note', khata: 'Khata page' },
        }, () => gone);
        if (!world) return;
        if (gone) { world.dispose(); return; }
        measure(); onScroll(); io.observe(el); setMode('on');
        (window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1500)))(() => void loadApp()); // the app is ready before you ask for it
      } catch { if (!gone) setMode('off'); }
    })();
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onSize);
    return () => { gone = true; io.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onSize); world?.dispose(); };
  }, [lang]);

  return (
    <div className="land dark-band" ref={root}>
      <LandingHead />

      <section className={`journey is-${mode}`} ref={journey} aria-label={bn ? 'একটি দোকানের আগামী ৩০ দিন' : 'One shop’s next 30 days'}>
        <div className="stage" aria-hidden="true">
          <Poster />
          {mode !== 'off' && <canvas ref={canvas} className="world" key={lang} />}
          <div className="veil" />
          <div className="hud" ref={hud}>
            <b className="hud-day">{bn ? 'আজ' : 'Today'}</b>
            <span className="hud-track"><i /><em style={{ left: `${(breach / 30) * 100}%` }} /></span>
            <b className="hud-val">{taka(values[0], lang)}</b>
          </div>
        </div>

        <div className="chaps">
          <Hero />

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
          </Chapter>
          <LandingMore />
        </div>
      </section>
    </div>
  );
}
