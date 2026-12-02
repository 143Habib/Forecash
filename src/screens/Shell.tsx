import { useEffect, useRef, useState } from 'react';
import { Icon, Logo } from '../components/Icon';
import { Ico } from '../components/FxBits';
import { openPalette } from '../components/CommandPalette';
import '../features.css';
import { LangSwitch, ThemeSwitch } from '../components/Memo';
import { useLang } from '../i18n';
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

export type Tab = 'today' | 'add' | 'assistant' | 'radar' | 'customers' | 'bills' | 'payroll' | 'loans' | 'insights' | 'passport' | 'alerts' | 'activity' | 'settings' | 'setup';

type Group = 'daily' | 'money' | 'grow' | 'manage';
const GROUPS: { id: Group; en: string; bn: string }[] = [
  { id: 'daily', en: 'Daily', bn: 'প্রতিদিন' }, { id: 'money', en: 'Money', bn: 'টাকা' },
  { id: 'grow', en: 'Grow', bn: 'বৃদ্ধি' }, { id: 'manage', en: 'Manage', bn: 'ব্যবস্থাপনা' },
];

const NAV: { tab: Tab; group: Group; label: string; labelBn?: string; icon: string; sub: string; subBn: string }[] = [
  { tab: 'today', group: 'daily', label: 'Today', icon: 'today', sub: 'Your cash this morning', subBn: 'আজ সকালের ক্যাশ' },
  { tab: 'add', group: 'daily', label: 'Add records', icon: 'add', sub: 'Speak, snap or forward an SMS', subBn: 'বলুন, ছবি তুলুন বা SMS দিন' },
  { tab: 'assistant', group: 'daily', label: 'Ask your books', labelBn: 'হিসাবকে জিজ্ঞেস করুন', icon: 'chat', sub: 'Ask in Bangla, Banglish or English', subBn: 'বাংলা, বাংলিশ বা ইংরেজিতে জিজ্ঞেস করুন' },
  { tab: 'radar', group: 'money', label: 'Cash radar', icon: 'radar', sub: 'The next 30 days, and how to fix a gap', subBn: 'আগামী ৩০ দিন ও ঘাটতির সমাধান' },
  { tab: 'customers', group: 'money', label: 'Customers', icon: 'users', sub: 'Who owes you, and when they really pay', subBn: 'কার কাছে কত বাকি' },
  { tab: 'bills', group: 'money', label: 'Bills to pay', labelBn: 'দেওয়ার বিল', icon: 'receipt', sub: 'Supplier bills and approvals', subBn: 'সরবরাহকারীর বিল ও অনুমোদন' },
  { tab: 'payroll', group: 'money', label: 'Salaries', labelBn: 'বেতন', icon: 'wage', sub: 'Staff pay, bonuses and payslips', subBn: 'কর্মীদের বেতন, বোনাস ও পে-স্লিপ' },
  { tab: 'loans', group: 'money', label: 'Loans', icon: 'bank', sub: 'Every offer at its true yearly cost', subBn: 'প্রতিটি ঋণের আসল খরচ' },
  { tab: 'insights', group: 'grow', label: 'Insights', icon: 'chart', sub: 'Margins and prices from your own numbers', subBn: 'নিজের হিসাব থেকে লাভ-ক্ষতি' },
  { tab: 'passport', group: 'grow', label: 'Passport', icon: 'shield', sub: 'Turn honest books into fairer credit', subBn: 'সৎ হিসাব থেকে ন্যায্য ঋণ' },
  { tab: 'alerts', group: 'manage', label: 'Alerts', icon: 'bell', sub: 'What Forecash tells you, and when', subBn: 'কখন কী সতর্কতা' },
  { tab: 'activity', group: 'manage', label: 'Activity history', labelBn: 'কাজের ইতিহাস', icon: 'history', sub: 'A signed record of every change', subBn: 'প্রতিটি পরিবর্তনের স্বাক্ষরিত হিসাব' },
  { tab: 'settings', group: 'manage', label: 'Settings', labelBn: 'সেটিংস', icon: 'sliders', sub: 'Team, privacy, data and connections', subBn: 'টিম, গোপনীয়তা, ডেটা ও সংযোগ' },
  { tab: 'setup', group: 'manage', label: 'Business setup', labelBn: 'ব্যবসা সেটআপ', icon: 'flag', sub: 'Five quick steps about your business', subBn: 'আপনার ব্যবসা নিয়ে পাঁচটি ধাপ' },
];

const SCREENS: Record<Tab, () => React.JSX.Element> = {
  today: Today, add: AddRecords, assistant: Assistant, radar: Radar, customers: Customers, bills: Bills, payroll: Payroll,
  loans: Loans, insights: Insights, passport: Passport, alerts: Alerts, activity: Activity, settings: Settings, setup: Setup,
};

export function Shell({ tab }: { tab: Tab }) {
  const { t: tr, lang } = useLang();
  const t = (label: string) => { const n = NAV.find((x) => x.label === label); return lang === 'bn' && n?.labelBn ? n.labelBn : tr(label); };
  const Screen = SCREENS[tab];
  const idx = NAV.findIndex((n) => n.tab === tab);
  const here = NAV[idx];
  const [more, setMore] = useState(false);
  const [note, setNote] = useState(true);
  const moreBtn = useRef<HTMLButtonElement>(null);
  const moreSheet = useRef<HTMLDivElement>(null);
  useEffect(() => setMore(false), [tab]);
  useEffect(() => { document.title = `${t(here.label)} · Forecash`; });
  // The More sheet closes on Escape and on any tap outside it.
  useEffect(() => {
    if (!more) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMore(false); moreBtn.current?.focus(); } };
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!moreSheet.current?.contains(n) && !moreBtn.current?.contains(n)) setMore(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); };
  }, [more]);
  const PRIMARY: Tab[] = ['today', 'add', 'radar', 'customers'];
  const inMore = !PRIMARY.includes(tab);
  return (
    <div className="shell">
      <aside className="tabs" aria-label="Forecash">
        <a className="brand" href="#/"><Logo size={30} /> Forecash</a>
        <button className="search-btn" onClick={() => openPalette()}><Ico name="search" size={18} /> <span>{lang === 'bn' ? 'খুঁজুন' : 'Search'}</span> <kbd>Ctrl K</kbd></button>
        <nav aria-label="Screens" className="tabs-nav">
          {GROUPS.map((g) => (
            <div key={g.id} className="tab-group" role="group" aria-label={lang === 'bn' ? g.bn : g.en}>
              <span className="tab-group-h" aria-hidden="true">{lang === 'bn' ? g.bn : g.en}</span>
              {NAV.filter((n) => n.group === g.id).map((n) => (
                <a key={n.tab} className="tab" href={`#/app/${n.tab}`} aria-current={n.tab === tab ? 'page' : undefined}>
                  <Ico name={n.icon} /> <span>{t(n.label)}</span>
                  {n.tab === 'alerts' && <i className="count" aria-label={lang === 'bn' ? '৩টি নতুন' : '3 new'}>{lang === 'bn' ? '৩' : '3'}</i>}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="tabs-foot">
          <div className="owner"><span className="av" aria-hidden="true">R</span><div><b>{lang === 'bn' ? 'রহিম গার্মেন্টস' : 'Rahim Garments'}</b><small>{lang === 'bn' ? 'মালিক · কুমিল্লা' : 'Owner · Cumilla'}</small></div></div>
          <div className="tabs-tools"><LangSwitch wide /><ThemeSwitch /></div>
        </div>
      </aside>

      <main className="main">
        <div className="pad">
          <header className="memohead">
            <a className="brand mobile-only" href="#/" aria-label={lang === 'bn' ? 'Forecash হোম' : 'Forecash home'}><Logo size={30} /></a>
            <div className="screen-title">
              <h1>{t(here.label)}</h1>
              <span className="muted small">{lang === 'bn' ? here.subBn : here.sub}</span>
            </div>
            <div className="tools">
              <button className="chip-btn" onClick={() => openPalette()} aria-label={lang === 'bn' ? 'খুঁজুন' : 'Search'}><Ico name="search" size={18} /></button>
              <span className="mobile-tools"><LangSwitch /><ThemeSwitch /></span>
            </div>
          </header>
          {note && <p className="proto-note"><Icon name="lock" size={14} /> {t('Prototype · sample data · no backend')}<span className="pn-long"> · <a href="#/">{t('Back to site')}</a></span>
            <button className="proto-x" onClick={() => setNote(false)} aria-label={lang === 'bn' ? 'নোট বন্ধ করুন' : 'Hide this note'}><Icon name="x" size={16} /></button></p>}
          <Screen key={tab} />
        </div>
      </main>

      <nav className="bottom" aria-label="Screens">
        {NAV.filter((n) => PRIMARY.includes(n.tab)).map((n) => (
          <a key={n.tab} href={`#/app/${n.tab}`} aria-current={n.tab === tab ? 'page' : undefined}>
            <Ico name={n.icon} size={22} /> <span>{t(n.label)}</span>
          </a>
        ))}
        <button ref={moreBtn} aria-expanded={more} aria-controls="more-sheet" aria-current={inMore ? 'page' : undefined} onClick={() => setMore((m) => !m)}>
          <Icon name={more ? 'x' : 'grid'} size={22} /> <span>{lang === 'bn' ? 'আরও' : 'More'}</span>
        </button>
      </nav>
      <div className="more-sheet" id="more-sheet" ref={moreSheet} hidden={!more}>
        {NAV.filter((n) => !PRIMARY.includes(n.tab)).map((n) => (
          <a key={n.tab} href={`#/app/${n.tab}`} aria-current={n.tab === tab ? 'page' : undefined}>
            <Ico name={n.icon} /> {t(n.label)}{n.tab === 'alerts' && <i className="count">{lang === 'bn' ? '৩' : '3'}</i>}
          </a>
        ))}
      </div>
    </div>
  );
}
