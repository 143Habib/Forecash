import { useEffect, useState } from 'react';
import { Icon, Logo } from '../components/Icon';
import { Ico } from '../components/FxBits';
import { Sheet } from '../components/Kit';
import { openPalette } from '../components/CommandPalette';
import { LangSwitch, ThemeSwitch } from '../components/Memo';
import { digits, useLang } from '../i18n';
import { useLive } from '../live';
import { Today } from './Today';
import { AddRecords } from './AddRecords';
import { Radar } from './Radar';
import { Customers } from './Customers';
import { Loans } from './Loans';
import { Insights } from './Insights';
import { Passport } from './Passport';
import { Alerts } from './Alerts';
import { Assistant } from './Assistant';
import { Bills } from './Bills';
import { Payroll } from './Payroll';
import { Activity } from './Activity';
import { Settings } from './Settings';
import { Setup } from './Setup';
import { Counter } from './Counter';
import { Goals } from './Goals';
import { Stock } from './Stock';
import { Story } from './Story';
import { Research } from './Research';
import { canGetApp, openGetApp } from '../components/GetApp';
import { Tour, startTour } from '../components/Tour';

export type Tab = 'today' | 'add' | 'assistant' | 'radar' | 'customers' | 'counter' | 'goals' | 'stock' | 'story' | 'bills' | 'payroll' | 'loans' | 'insights' | 'research' | 'passport' | 'alerts' | 'activity' | 'settings' | 'setup';

// The six things people came for; everything else waits under More.
const FIRST: Tab[] = ['today', 'add', 'radar', 'customers', 'research', 'assistant'];

const NAV: { tab: Tab; label: string; labelBn?: string; icon: string; sub: string; subBn: string }[] = [
  { tab: 'today', label: 'Today', icon: 'today', sub: 'Your cash this morning', subBn: 'আজ সকালের ক্যাশ' },
  { tab: 'add', label: 'Add records', icon: 'add', sub: 'Speak, snap or forward an SMS', subBn: 'বলুন, ছবি তুলুন বা SMS দিন' },
  { tab: 'assistant', label: 'Ask your books', labelBn: 'হিসাবকে জিজ্ঞেস করুন', icon: 'chat', sub: 'Ask in Bangla, Banglish or English', subBn: 'বাংলা, বাংলিশ বা ইংরেজিতে জিজ্ঞেস করুন' },
  { tab: 'radar', label: 'Look ahead', icon: 'radar', sub: 'The next 30 days, and how to fix a gap', subBn: 'আগামী ৩০ দিন ও ঘাটতির সমাধান' },
  { tab: 'customers', label: 'Customers', icon: 'users', sub: 'Who owes you, and when they really pay', subBn: 'কার কাছে কত বাকি' },
  { tab: 'research', label: 'Research', labelBn: 'ব্যবসার গবেষণা', icon: 'globe', sub: 'Shops near you, and how to earn more', subBn: 'আশপাশের দোকান, আর আয় বাড়ানোর পথ' },
  { tab: 'counter', label: 'Shop counter', labelBn: 'দোকানের কাউন্টার', icon: 'phone', sub: 'The phone says who paid', subBn: 'কে টাকা দিল, ফোন বলে দেয়' },
  { tab: 'goals', label: 'Goal boxes', labelBn: 'লক্ষ্যের বাক্স', icon: 'star', sub: 'Save a few notes at a time', subBn: 'একটু একটু করে জমান' },
  { tab: 'stock', label: 'Stock', labelBn: 'মালের তাক', icon: 'shop', sub: 'What runs out first, and can you refill it', subBn: 'কী আগে ফুরাবে, কিনতে পারবেন কি না' },
  { tab: 'story', label: 'Your month', labelBn: 'মাসের গল্প', icon: 'eye', sub: 'November in six cards', subBn: 'ছয়টি কার্ডে নভেম্বর' },
  { tab: 'bills', label: 'Bills to pay', labelBn: 'দেওয়ার বিল', icon: 'receipt', sub: 'Supplier bills and approvals', subBn: 'সরবরাহকারীর বিল ও অনুমোদন' },
  { tab: 'payroll', label: 'Salaries', labelBn: 'বেতন', icon: 'wage', sub: 'Staff pay, bonuses and payslips', subBn: 'কর্মীদের বেতন, বোনাস ও পে-স্লিপ' },
  { tab: 'loans', label: 'Loans', icon: 'bank', sub: 'Every offer at its true yearly cost', subBn: 'প্রতিটি ঋণের আসল খরচ' },
  { tab: 'insights', label: 'Insights', icon: 'chart', sub: 'Margins and prices from your own numbers', subBn: 'নিজের হিসাব থেকে লাভ-ক্ষতি' },
  { tab: 'passport', label: 'Passport', icon: 'shield', sub: 'Turn honest books into fairer credit', subBn: 'সৎ হিসাব থেকে ন্যায্য ঋণ' },
  { tab: 'alerts', label: 'Alerts', icon: 'bell', sub: 'What Forecash tells you, and when', subBn: 'কখন কী সতর্কতা' },
  { tab: 'activity', label: 'Activity history', labelBn: 'কাজের ইতিহাস', icon: 'history', sub: 'A signed record of every change', subBn: 'প্রতিটি পরিবর্তনের স্বাক্ষরিত হিসাব' },
  { tab: 'settings', label: 'Settings', labelBn: 'সেটিংস', icon: 'sliders', sub: 'Team, privacy, data and connections', subBn: 'টিম, গোপনীয়তা, ডেটা ও সংযোগ' },
  { tab: 'setup', label: 'Business setup', labelBn: 'ব্যবসা সেটআপ', icon: 'flag', sub: 'Five quick steps about your business', subBn: 'আপনার ব্যবসা নিয়ে পাঁচটি ধাপ' },
];

const SCREENS: Record<Tab, () => React.JSX.Element> = {
  today: Today, add: AddRecords, assistant: Assistant, radar: Radar, customers: Customers, counter: Counter, goals: Goals, stock: Stock, story: Story, bills: Bills, payroll: Payroll,
  loans: Loans, insights: Insights, research: Research, passport: Passport, alerts: Alerts, activity: Activity, settings: Settings, setup: Setup,
};

// On phones: two on each side of the one thing people do most.
const DOCK: Tab[] = ['today', 'radar', 'add', 'customers'];

export function Shell({ tab }: { tab: Tab }) {
  const { t: tr, lang } = useLang();
  const bn = lang === 'bn';
  const name = (n: (typeof NAV)[number]) => (bn && n.labelBn ? n.labelBn : tr(n.label));
  const Screen = SCREENS[tab];
  const here = NAV.find((n) => n.tab === tab)!;
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [tab]);
  useEffect(() => { document.title = `${name(here)} · Forecash`; });
  const n = useLive().unread.length, num = digits(n, lang);
  const fresh = n > 0 && <i className="count" aria-label={bn ? `${num}টি নতুন` : `${num} new`}>{num}</i>;
  const item = (n: (typeof NAV)[number]) => (
    <a key={n.tab} className="tab" title={name(n)} href={`#/app/${n.tab}`} aria-current={n.tab === tab ? 'page' : undefined}>
      <Ico name={n.icon} /> <span>{name(n)}</span>{n.tab === 'alerts' && fresh}
    </a>
  );
  const inMore = !DOCK.includes(tab);
  return (
    <div className="shell app">
      <aside className="rail" aria-label="Forecash">
        <a className="brand" href="#/"><Logo size={30} /> Forecash</a>
        <button className="search-btn" onClick={() => openPalette()}><Ico name="search" size={18} /> <span>{bn ? 'খুঁজুন' : 'Search'}</span> <kbd>Ctrl K</kbd></button>
        <nav aria-label={bn ? 'পাতা' : 'Screens'} className="rail-nav">
          {NAV.filter((n) => FIRST.includes(n.tab)).map(item)}
          <details className="tab-more" open={!FIRST.includes(tab) || undefined}>
            <summary className="tab"><Ico name="grid" /> <span>{bn ? 'আরও' : 'More'}</span><span className="chev"><Ico name="chevron" size={16} /></span></summary>
            {NAV.filter((n) => !FIRST.includes(n.tab)).map(item)}
          </details>
        </nav>
        <div className="rail-foot">
          <button className="rail-tour" onClick={startTour}><Ico name="spark" size={18} /> <span>{bn ? '১ মিনিটের ট্যুর' : 'One-minute tour'}</span></button>
          <a className="owner" href="#/app/settings"><span className="av" aria-hidden="true">{bn ? 'র' : 'R'}</span><span><b>{bn ? 'রহিম গার্মেন্টস' : 'Rahim Garments'}</b><small>{bn ? 'মালিক · কুমিল্লা' : 'Owner · Cumilla'}</small></span></a>
        </div>
      </aside>

      <main className="main">
        <header className="top">
          <a className="top-logo" href="#/" aria-label={bn ? 'Forecash হোম' : 'Forecash home'}><Logo size={30} /></a>
          <div className="top-title">
            <h1 className={name(here).length > 14 ? 'long' : undefined}>{name(here)}</h1>
            <span className="top-sub">{bn ? here.subBn : here.sub}</span>
          </div>
          <span className="top-note"><Icon name="lock" size={13} /> <span><span className="pn-long">{tr('Prototype · sample data · no backend')}</span><span className="pn-short">{bn ? 'নমুনা' : 'Sample'}</span></span></span>
          <div className="top-tools"><LangSwitch /><ThemeSwitch /></div>
        </header>
        <Screen key={tab} />
      </main>

      <nav className="dock" aria-label={bn ? 'পাতা' : 'Screens'}>
        {DOCK.map((d) => NAV.find((n) => n.tab === d)!).map((n) => (
          <a key={n.tab} className={n.tab === 'add' ? 'dock-add' : undefined} href={`#/app/${n.tab}`} aria-current={n.tab === tab ? 'page' : undefined}>
            <span className="dock-ic"><Ico name={n.icon} size={n.tab === 'add' ? 26 : 23} strokeWidth={n.tab === 'add' ? 2.4 : 1.9} /></span><span>{name(n)}</span>
          </a>
        ))}
        <button aria-haspopup="dialog" aria-expanded={more} aria-current={inMore ? 'page' : undefined} onClick={() => setMore(true)}>
          <span className="dock-ic"><Icon name="grid" size={23} />{n > 0 && <i className="dot" aria-hidden="true" />}</span><span>{bn ? 'আরও' : 'More'}</span>
        </button>
      </nav>

      <Sheet open={more} onClose={() => setMore(false)} title={bn ? 'আরও' : 'More'}>
        <div className="apps">
          {NAV.filter((n) => !DOCK.includes(n.tab)).map((n) => (
            <a key={n.tab} href={`#/app/${n.tab}`} aria-current={n.tab === tab ? 'page' : undefined} onClick={() => setMore(false)}>
              <span className="apps-ic"><Ico name={n.icon} size={26} strokeWidth={1.8} />{n.tab === 'alerts' && fresh}</span>{name(n)}
            </a>
          ))}
          <button onClick={() => { setMore(false); startTour(); }}><span className="apps-ic"><Ico name="spark" size={26} strokeWidth={1.8} /></span>{bn ? 'ট্যুর' : 'Tour'}</button>
          <button onClick={() => { setMore(false); openPalette(); }}><span className="apps-ic"><Ico name="search" size={26} strokeWidth={1.8} /></span>{bn ? 'খুঁজুন' : 'Search'}</button>
          {canGetApp() && <button onClick={() => { setMore(false); openGetApp(); }}><span className="apps-ic"><Ico name="download" size={26} strokeWidth={1.8} /></span>{bn ? 'অ্যাপ নামান' : 'Get the app'}</button>}
          <a href="#/"><span className="apps-ic"><Ico name="globe" size={26} strokeWidth={1.8} /></span>{tr('Back to site')}</a>
        </div>
      </Sheet>
      <Tour />
    </div>
  );
}
