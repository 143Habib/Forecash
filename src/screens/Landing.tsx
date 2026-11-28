import { useEffect, useRef } from 'react';
import { Icon, Logo } from '../components/Icon';
import { CashTerrain } from '../components/CashTerrain';
import { CountUp, DayStrip, LangSwitch, Listen, Perf, Serial, Stamp, ThemeSwitch } from '../components/Memo';
import { RESERVE, START_CASH, project, realistic } from '../data';
import { taka, useLang } from '../i18n';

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

  const say = {
    en: 'Forecash is a cash memo book that sees tomorrow. Speak your sales and costs in Bangla. It warns you weeks before cash runs short, shows the true cost of any loan, and builds a record that helps you get a fair loan. It never moves your money.',
    bn: 'ফোরক্যাশ এমন একটি ক্যাশ মেমো খাতা যা আগামীকাল দেখতে পায়। বাংলায় আপনার বিক্রি ও খরচ বলুন। ক্যাশ কমে যাওয়ার কয়েক সপ্তাহ আগেই সতর্ক করে, যেকোনো ঋণের আসল খরচ দেখায়, আর ন্যায্য ঋণ পেতে সাহায্য করে। এটি কখনো আপনার টাকা নাড়াচাড়া করে না।',
  };

  return (
    <div className="land" ref={root}>
      <div className="land-pad sheet">
        <header className="memohead">
          <a className="brand" href="#/"><Logo size={32} /> Forecash <span className="brand-sub">{bn ? 'ক্যাশ মেমো' : 'Cash memo'}</span></a>
          <nav aria-label="Sections">
            <a href="#how">{bn ? 'কীভাবে কাজ করে' : 'How it works'}</a>
            <a href="#fair">{bn ? 'ন্যায্য ঋণ' : 'Fair credit'}</a>
            <a href="#impact">{bn ? 'প্রভাব' : 'Impact'}</a>
          </nav>
          <div className="tools">
            <Serial n={28} />
            <span className="datefield">28 · 11 · 2026</span>
            <LangSwitch /><ThemeSwitch />
            <a className="btn primary sm" href="#/app/today">{bn ? 'মেমো খাতা খুলুন' : 'Open the memo book'}</a>
          </div>
        </header>

        <div className="land-top">
          <CashTerrain />
          <h1 className="lt-h">{bn ? <>আগামীকালের ক্যাশ <span>আজই দেখুন।</span></> : <>See tomorrow’s cash <span>today.</span></>}</h1>

          <div className="lt-cash" aria-label={bn ? 'আজকের ক্যাশ, নমুনা ব্যবসা' : 'Cash today, sample business'}>
            <span className="lt-cash-k"><Serial n={28} /> {bn ? 'রহিম গার্মেন্টস · আজ হাতে' : 'Rahim Garments · cash in hand today'}</span>
            <CountUp className="impress" value={START_CASH} />
            <Stamp kind="short" big land delay={700} tilt={-8} label={bn ? 'ঘাটতি · ৪ ডিসে' : 'Short · Fri 4 Dec'} />
          </div>

          <p className="land-lead lt-lead">{bn
            ? <>বাংলায় বিক্রি আর খরচ বলুন। Forecash <b>ক্যাশ কমার কয়েক সপ্তাহ আগেই সতর্ক করে</b><span className="lead-more">, প্রতিটি কথাকে মেমো বানায়, আর এমন হিসাব তৈরি করে যা দেখিয়ে ন্যায্য ঋণ পাওয়া যায়। টাকা কখনো নাড়াচাড়া করে না</span>।</>
            : <>Say your sales and costs out loud. Forecash <b>warns you weeks before cash runs short</b><span className="lead-more">, turns every word into a memo, and builds a record a lender can trust. It never moves your money</span>.</>}</p>

          <ul className="memo-lines lt-lines" aria-label={bn ? 'আজকের মেমো' : 'Today’s memos'}>
            <li><Icon name="shop" size={18} /><span>{bn ? 'দোকান ভাড়া' : 'Shop rent'}</span><Stamp kind="paid" tilt={-3} /><span className="num">−5,000</span></li>
            <li><Icon name="sms" size={18} /><span>{bn ? 'রহিম · বিকাশ' : 'Rahim · bKash'}</span><Stamp kind="paid" tilt={2} label={bn ? 'জমা' : 'In'} /><span className="num pos">+12,000</span></li>
            <li><Icon name="bolt" size={18} /><span>{bn ? 'বিদ্যুৎ বিল' : 'Electricity'}</span><Stamp kind="due" tilt={-2} /><span className="num">−1,850</span></li>
          </ul>

          <div className="land-cta lt-cta">
            <a className="btn primary" href="#/app/add"><Icon name="mic" size={20} /> {bn ? 'হিসাব বলুন' : 'Speak a record'}</a>
            <a className="btn ghost" href="#/app/today">{bn ? 'মেমো খাতা খুলুন' : 'Open the memo book'} <Icon name="arrow" size={18} /></a>
            <Listen text={say} />
          </div>
        </div>

        <Perf />
        <div className="land-carbon">
          <div className="block-h"><h2><Icon name="radar" /> {bn ? 'আগামী ৩০ দিন, কার্বনে আগেই ছাপা' : 'The next 30 days, already pressed through'}</h2><span className="muted small">{bn ? 'দিনগুলোর ওপর আঙুল টানুন' : 'Drag across the days'}</span></div>
          <DayStrip values={values} start={breach} label={bn ? 'আগামী ৩০ দিনের ক্যাশ' : 'Next 30 days of cash, sample business'} />
        </div>
      </div>

      <section id="how" className="pad-sheet sheet rv">
        <Serial n={29} />
        <h2>{bn ? 'একটি ভয়েস নোট থেকে একটি সিদ্ধান্ত।' : 'From one voice note to one clear decision.'}</h2>
        <p className="sub">{bn ? 'পড়তে বা টাইপ করতে হয় না। ছবি, রং আর বড় সংখ্যায় সব বোঝা যায়, আর সবকিছু পড়ে শোনানো যায়।' : 'No reading or typing needed. Every answer comes as a picture, a colour, a big number and a voice.'}</p>
        <ol className="howto">
          <li><span className="hi"><Icon name="mic" size={26} /></span><h3>{bn ? 'বলুন' : 'Speak'}</h3><p>{bn ? 'পুরো সপ্তাহের বিক্রি-খরচ একবারে বলুন, বা বিলের ছবি তুলুন, বা বিকাশ-নগদের SMS দিন।' : 'Say a week of sales and costs in one go, snap a paper bill, or let bKash and Nagad SMS come in.'}</p><Stamp kind="info" label={bn ? 'ভয়েস' : 'Voice'} /></li>
          <li><span className="hi"><Icon name="check" size={26} /></span><h3>{bn ? 'মিলিয়ে নিন' : 'Check'}</h3><p>{bn ? 'প্রতিটি টাকা আলাদা মেমো হয়। আপনি দেখে নিয়ে রাখেন।' : 'Each amount becomes its own memo. You check it before it is kept.'}</p><Stamp kind="saved" /></li>
          <li><span className="hi"><Icon name="radar" size={26} /></span><h3>{bn ? 'আগামীকাল দেখুন' : 'See ahead'}</h3><p>{bn ? 'কোন গ্রাহক সত্যিই কবে টাকা দেন তা শিখে ৩০ দিনের ক্যাশ দেখায়।' : 'It learns when each customer really pays and shows your cash for the next 30 days.'}</p><Stamp kind="short" /></li>
          <li><span className="hi"><Icon name="spark" size={26} /></span><h3>{bn ? 'সিদ্ধান্ত নিন' : 'Decide'}</h3><p>{bn ? 'ঘাটতি মেটানোর পরিকল্পনা, পুরো হিসাবসহ। আপনার হ্যাঁ ছাড়া কিছুই হয় না।' : 'Plans to close the gap, with the maths shown. Nothing happens without your yes.'}</p><Stamp kind="best" /></li>
        </ol>
      </section>

      <section id="fair" className="pad-sheet sheet pink rv">
        <Serial n={30} />
        <h2>{bn ? 'যাদের ব্যাংক দেখতে পায় না, তাদের জন্য ন্যায্য ঋণ।' : 'Fair credit for people banks cannot see.'}</h2>
        <div className="math">
          <div>
            <p className="sub" style={{ marginTop: 0 }}>{bn ? '“৯% ফ্ল্যাট” শুনতে সস্তা। কিন্তু মাসে মাসে শোধ করলেও সুদ ধরা হয় পুরো টাকার ওপর।' : '“9% flat” sounds cheap. But you pay interest on the full amount all year, even while you repay it month by month.'}</p>
            <div className="calc" style={{ marginTop: 20 }}>
              <div><span>{bn ? 'ঋণ' : 'Loan'}</span><span>{taka(200_000, lang)}</span></div>
              <div><span>{bn ? 'বলা হার' : 'Rate quoted'}</span><s>9% flat</s></div>
              <div><span>{bn ? '১২ মাসে সুদ' : 'Interest over 12 months'}</span><span>{taka(18_000, lang)}</span></div>
              <div className="tot"><span>{bn ? 'আসল বার্ষিক খরচ' : 'True yearly cost'}</span><span className="neg">17.7%</span></div>
            </div>
          </div>
          <div>
            <div className="bigrate"><b>17.7%</b><Stamp kind="trap" big /></div>
            <p className="sub">{bn ? 'প্রতিটি মেমো একটি ক্যাশ-ফ্লো পাসপোর্ট গড়ে তোলে: স্বাক্ষরিত হিসাব যা ব্যাংক বা এনজিও QR দিয়ে যাচাই করতে পারে। বেতনের কাগজ ছাড়াই ঋণের ইতিহাস।' : 'Every memo also builds a cash-flow passport: a signed summary a bank or NGO can check by QR. A credit history from the records you already make, no salary papers needed.'}</p>
            <div className="land-cta"><a className="btn ghost" href="#/app/loans">{bn ? 'ঋণ তুলনা দেখুন' : 'Compare loans'}</a><a className="btn ghost" href="#/app/passport">{bn ? 'পাসপোর্ট দেখুন' : 'See the passport'}</a></div>
          </div>
        </div>
      </section>

      <section id="impact" className="pad-sheet sheet yellow rv">
        <Serial n={31} />
        <h2>{bn ? 'যে দোকানগুলো বাংলাদেশ চালায়, তাদের জন্য তৈরি।' : 'Made for the shops that keep Bangladesh running.'}</h2>
        <ul className="sectors">{SECTORS.map(([ic, en, b]) => <li key={en}><Icon name={ic} size={18} /> {bn ? b : en}</li>)}</ul>
        <div className="math">
          <div className="calc">
            <div><span>{bn ? 'বাংলাদেশে কুটির, ক্ষুদ্র ও মাঝারি প্রতিষ্ঠান' : 'Cottage, micro, small and medium businesses in Bangladesh'}</span><b>7.8M+</b></div>
            <div><span>{bn ? '“৯% ফ্ল্যাট” ঋণের আসল খরচ' : 'Real yearly cost of a “9% flat” loan'}</span><b>17.7%</b></div>
            <div className="tot"><span>{bn ? 'Forecash কতবার আপনার টাকা নাড়ায়' : 'Times Forecash moves your money'}</span><b>0</b></div>
          </div>
          <p className="sub" style={{ marginTop: 0 }}>{bn ? 'জাতিসংঘের টেকসই উন্নয়ন লক্ষ্য ৮.৩: ক্ষুদ্র ও মাঝারি ব্যবসার বৃদ্ধি ও আর্থিক সেবায় প্রবেশ। আমরা মাপি: আগে ধরা পড়া ঘাটতি, কম খরচের ঋণ, আর পাসপোর্ট দিয়ে পাওয়া ঋণ।' : 'UN SDG target 8.3: growth of micro, small and medium businesses and their access to financial services. We count cash gaps caught early, cheaper credit taken, and loans won with a passport.'}</p>
        </div>
        <div className="closing">
          <Stamp kind="signed" big label={bn ? 'এসডিজি ৮.৩' : 'SDG 8.3'} tilt={-5} />
          <a className="btn primary" href="#/app/today">{bn ? 'মেমো খাতা খুলুন' : 'Open the memo book'} <Icon name="arrow" size={18} /></a>
        </div>
      </section>

      <footer className="pad-back">
        <span><Logo size={22} /> Forecash · Team Kemon Dilam Bondhura · BRAC Aethermind 2026</span>
        <span>{bn ? 'ওপেন সোর্স (MIT) · রাউন্ড ১ প্রোটোটাইপ · শুধু নমুনা তথ্য' : 'Open source (MIT) · Round 1 prototype · sample data only'}</span>
      </footer>
    </div>
  );
}
