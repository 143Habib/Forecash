import { useEffect, useRef } from 'react';
import { Icon, Logo } from '../components/Icon';
import { CashTerrain } from '../components/CashTerrain';
import { CountUp, DayStrip, LangSwitch, Listen, Stamp, ThemeSwitch } from '../components/Memo';
import { RESERVE, START_CASH, project, realistic } from '../data';
import { digits, taka, useLang } from '../i18n';

const values = project(realistic);
const breach = values.findIndex((v) => v < RESERVE);

const SECTORS = [
  ['shop', 'Small shops', 'মুদি দোকান'], ['truck', 'Street vendors', 'ফেরিওয়ালা'], ['coins', 'Garments & fabric', 'গার্মেন্টস ও কাপড়'],
  ['cup', 'Tea stalls & food', 'চায়ের দোকান'], ['bolt', 'Repair & electrics', 'মেরামত'], ['wage', 'Rural workers', 'গ্রামের শ্রমিক'],
] as const;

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

export function Landing() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);

  useEffect(() => {
    document.title = bn ? 'Forecash · আগামীকালের ক্যাশ আজই দেখুন' : 'Forecash · See tomorrow’s cash today';
  }, [bn]);

  const say = {
    en: 'Forecash sees your cash weeks ahead. Speak your sales and costs in Bangla. It warns you weeks before cash runs short, shows the true cost of any loan, and builds a record that helps you get a fair loan. It never moves your money.',
    bn: 'ফোরক্যাশ কয়েক সপ্তাহ আগেই আপনার ক্যাশ দেখতে পায়। বাংলায় আপনার বিক্রি ও খরচ বলুন। ক্যাশ কমে যাওয়ার কয়েক সপ্তাহ আগেই সতর্ক করে, যেকোনো ঋণের আসল খরচ দেখায়, আর ন্যায্য ঋণ পেতে সাহায্য করে। এটি কখনো আপনার টাকা নাড়াচাড়া করে না।',
  };

  return (
    <div className="land" ref={root}>
      <header className="land-head">
        <div className="wrap memohead">
          <a className="brand" href="#/"><Logo size={34} /> Forecash</a>
          <nav aria-label={bn ? 'অংশ' : 'Sections'}>
            <a href="#how">{bn ? 'কীভাবে কাজ করে' : 'How it works'}</a>
            <a href="#fair">{bn ? 'ন্যায্য ঋণ' : 'Fair credit'}</a>
            <a href="#impact">{bn ? 'প্রভাব' : 'Impact'}</a>
          </nav>
          <div className="tools">
            <LangSwitch /><ThemeSwitch />
            <a className="btn primary sm head-cta" href="#/app/today">{bn ? 'অ্যাপ খুলুন' : 'Open the app'}</a>
          </div>
        </div>
      </header>

      <section className="hero dark-band" aria-labelledby="hero-h">
        <CashTerrain />
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1 id="hero-h" className="lt-h">{bn ? <>আগামীকালের ক্যাশ <span>আজই দেখুন।</span></> : <>See tomorrow’s cash <span>today.</span></>}</h1>
            <p className="lt-lead">{bn
              ? <>বাংলায় বিক্রি আর খরচ বলুন। Forecash <b>ক্যাশ কমার কয়েক সপ্তাহ আগেই সতর্ক করে</b>, আর কখনো আপনার টাকা নাড়াচাড়া করে না।</>
              : <>Say your sales and costs out loud. Forecash <b>warns you weeks before cash runs short</b>, and never moves your money.</>}</p>
            <div className="lt-cta">
              <a className="btn primary" href="#/app/add"><Icon name="mic" size={20} /> {bn ? 'হিসাব বলুন' : 'Speak a record'}</a>
              <a className="btn ghost" href="#/app/today">{bn ? 'অ্যাপ খুলুন' : 'Open the app'} <Icon name="arrow" size={18} /></a>
              <Listen text={say} />
            </div>
          </div>
          <div className="lt-cash" aria-label={bn ? 'আজকের ক্যাশ, নমুনা ব্যবসা' : 'Cash today, sample business'}>
            <span className="lt-cash-k">{bn ? 'রহিম গার্মেন্টস · আজ হাতে' : 'Rahim Garments · cash in hand today'}</span>
            <CountUp className="impress" value={START_CASH} />
            <Stamp kind="short" land delay={700} label={bn ? 'ঘাটতি · শুক্র, ৪ ডিসে' : 'Short · Fri 4 Dec'} />
          </div>
        </div>
      </section>

      <section className="band band-strip" aria-labelledby="strip-h">
        <div className="wrap">
          <div className="block-h"><h2 id="strip-h"><Icon name="radar" /> {bn ? 'একটি নমুনা দোকানের আগামী ৩০ দিন' : 'The next 30 days of a sample shop'}</h2><span className="muted small">{bn ? 'দিনগুলোর ওপর আঙুল টানুন' : 'Drag across the days'}</span></div>
          <DayStrip values={values} start={breach} label={bn ? 'আগামী ৩০ দিনের ক্যাশ' : 'Next 30 days of cash, sample business'} />
        </div>
      </section>

      <section id="how" className="band rv">
        <div className="wrap">
          <h2 className="band-h">{bn ? 'একটি ভয়েস নোট থেকে একটি সিদ্ধান্ত।' : 'From one voice note to one clear decision.'}</h2>
          <p className="sub">{bn ? 'পড়তে বা টাইপ করতে হয় না। ছবি, রং আর স্পষ্ট সংখ্যায় সব বোঝা যায়, আর সবকিছু পড়ে শোনানো যায়।' : 'No reading or typing needed. Every answer comes as a picture, a colour, a clear number and a voice.'}</p>
          <ol className="howto">
            <li><span className="hi"><Icon name="mic" size={24} /></span><h3>{bn ? 'বলুন' : 'Speak'}</h3><p>{bn ? 'পুরো সপ্তাহের বিক্রি-খরচ একবারে বলুন, বা বিলের ছবি তুলুন, বা বিকাশ-নগদের SMS দিন।' : 'Say a week of sales and costs in one go, snap a paper bill, or let bKash and Nagad SMS come in.'}</p></li>
            <li><span className="hi"><Icon name="check" size={24} /></span><h3>{bn ? 'মিলিয়ে নিন' : 'Check'}</h3><p>{bn ? 'প্রতিটি টাকা আলাদা হিসাব হয়। আপনি দেখে নিয়ে রাখেন।' : 'Each amount becomes its own record. You check it before it is kept.'}</p></li>
            <li><span className="hi"><Icon name="radar" size={24} /></span><h3>{bn ? 'আগামীকাল দেখুন' : 'See ahead'}</h3><p>{bn ? 'কোন গ্রাহক সত্যিই কবে টাকা দেন তা শিখে ৩০ দিনের ক্যাশ দেখায়।' : 'It learns when each customer really pays and shows your cash for the next 30 days.'}</p></li>
            <li><span className="hi"><Icon name="spark" size={24} /></span><h3>{bn ? 'সিদ্ধান্ত নিন' : 'Decide'}</h3><p>{bn ? 'ঘাটতি মেটানোর পরিকল্পনা, পুরো হিসাবসহ। আপনার হ্যাঁ ছাড়া কিছুই হয় না।' : 'Plans to close the gap, with the maths shown. Nothing happens without your yes.'}</p></li>
          </ol>
        </div>
      </section>

      <section id="fair" className="band rv">
        <div className="wrap">
          <h2 className="band-h">{bn ? 'যাদের ব্যাংক দেখতে পায় না, তাদের জন্য ন্যায্য ঋণ।' : 'Fair credit for people banks cannot see.'}</h2>
          <div className="math">
            <div>
              <p className="sub">{bn ? '“৯% ফ্ল্যাট” শুনতে সস্তা। কিন্তু মাসে মাসে শোধ করলেও সুদ ধরা হয় পুরো টাকার ওপর।' : '“9% flat” sounds cheap. But you pay interest on the full amount all year, even while you repay it month by month.'}</p>
              <div className="calc">
                <div><span>{bn ? 'ঋণ' : 'Loan'}</span><span>{taka(200_000, lang)}</span></div>
                <div><span>{bn ? 'বলা হার' : 'Rate quoted'}</span><s>{bn ? '৯% ফ্ল্যাট' : '9% flat'}</s></div>
                <div><span>{bn ? '১২ মাসে সুদ' : 'Interest over 12 months'}</span><span>{taka(18_000, lang)}</span></div>
              </div>
            </div>
            <div>
              <div className="bigrate"><b>{digits('17.5%', lang)}</b><span className="bigrate-k">{bn ? 'আসল বার্ষিক খরচ' : 'true yearly cost'} <Stamp kind="trap" /></span></div>
              <p className="sub">{bn ? 'প্রতিটি হিসাব একটি ক্যাশ-ফ্লো পাসপোর্ট গড়ে তোলে: স্বাক্ষরিত হিসাব যা ব্যাংক বা এনজিও QR দিয়ে যাচাই করতে পারে। বেতনের কাগজ ছাড়াই ঋণের ইতিহাস।' : 'Every record also builds a cash-flow passport: a signed summary a bank or NGO can check by QR. A credit history from the records you already make, no salary papers needed.'}</p>
              <div className="land-cta"><a className="btn ghost" href="#/app/loans">{bn ? 'ঋণ তুলনা দেখুন' : 'Compare loans'}</a><a className="btn ghost" href="#/app/passport">{bn ? 'পাসপোর্ট দেখুন' : 'See the passport'}</a></div>
            </div>
          </div>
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
