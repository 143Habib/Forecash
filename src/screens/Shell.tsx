import { useEffect, useState } from 'react';
import { Icon, Logo } from '../components/Icon';
import { LangSwitch, Serial, ThemeSwitch } from '../components/Memo';
import { useLang } from '../i18n';
import { Today } from './Today';
import { AddRecords } from './AddRecords';
import { Radar } from './Radar';
import { Customers } from './Customers';
import { Loans } from './Loans';
import { Insights } from './Insights';
import { Passport } from './Passport';
import { Alerts } from './Alerts';

export type Tab = 'today' | 'add' | 'radar' | 'customers' | 'loans' | 'insights' | 'passport' | 'alerts';

const NAV: { tab: Tab; label: string; icon: string; sub: string; subBn: string }[] = [
  { tab: 'today', label: 'Today', icon: 'today', sub: 'Your cash this morning', subBn: 'আজ সকালের ক্যাশ' },
  { tab: 'add', label: 'Add records', icon: 'add', sub: 'Speak, snap or forward an SMS', subBn: 'বলুন, ছবি তুলুন বা SMS দিন' },
  { tab: 'radar', label: 'Cash radar', icon: 'radar', sub: 'The next 30 days, and how to fix a gap', subBn: 'আগামী ৩০ দিন ও ঘাটতির সমাধান' },
  { tab: 'customers', label: 'Customers', icon: 'users', sub: 'Who owes you, and when they really pay', subBn: 'কার কাছে কত বাকি' },
  { tab: 'loans', label: 'Loans', icon: 'bank', sub: 'Every offer at its true yearly cost', subBn: 'প্রতিটি ঋণের আসল খরচ' },
  { tab: 'insights', label: 'Insights', icon: 'chart', sub: 'Margins and prices from your own numbers', subBn: 'নিজের হিসাব থেকে লাভ-ক্ষতি' },
  { tab: 'passport', label: 'Passport', icon: 'shield', sub: 'Turn honest books into fairer credit', subBn: 'সৎ হিসাব থেকে ন্যায্য ঋণ' },
  { tab: 'alerts', label: 'Alerts', icon: 'bell', sub: 'What Forecash tells you, and when', subBn: 'কখন কী সতর্কতা' },
];

const SCREENS: Record<Tab, () => React.JSX.Element> = {
  today: Today, add: AddRecords, radar: Radar, customers: Customers,
  loans: Loans, insights: Insights, passport: Passport, alerts: Alerts,
};

export function Shell({ tab }: { tab: Tab }) {
  const { t, lang } = useLang();
  const Screen = SCREENS[tab];
  const idx = NAV.findIndex((n) => n.tab === tab);
  const here = NAV[idx];
  const [more, setMore] = useState(false);
  const [note, setNote] = useState(true);
  useEffect(() => setMore(false), [tab]);
  const PRIMARY: Tab[] = ['today', 'add', 'radar', 'customers'];
  const inMore = !PRIMARY.includes(tab);
  return (
    <div className="shell">
      <aside className="tabs" aria-label="Forecash">
        <a className="brand" href="#/"><Logo size={30} /> Forecash</a>
        <nav aria-label="Screens">
          {NAV.map((n) => (
            <a key={n.tab} className="tab" href={`#/app/${n.tab}`} aria-current={n.tab === tab ? 'page' : undefined}>
              <Icon name={n.icon} /> <span>{t(n.label)}</span>
              {n.tab === 'alerts' && <i className="count" aria-label="2 new">2</i>}
            </a>
          ))}
        </nav>
        <div className="tabs-foot">
          <div className="owner"><span className="av" aria-hidden="true">R</span><div><b>{lang === 'bn' ? 'রহিম গার্মেন্টস' : 'Rahim Garments'}</b><small>{lang === 'bn' ? 'মালিক · কুমিল্লা' : 'Owner · Cumilla'}</small></div></div>
          <div className="tabs-tools"><LangSwitch wide /><ThemeSwitch /></div>
        </div>
      </aside>

      <main className="main">
        <div className="pad sheet">
          <header className="memohead">
            <a className="brand mobile-only" href="#/" aria-label="Forecash home"><Logo size={28} /></a>
            <div className="screen-title">
              <h1>{t(here.label)}</h1>
              <span className="muted small">{lang === 'bn' ? here.subBn : here.sub}</span>
            </div>
            <div className="tools">
              <Serial n={`0028-${idx + 1}`} />
              <span className="datefield">28 · 11 · 2026</span>
              <span className="mobile-tools"><LangSwitch /><ThemeSwitch /></span>
            </div>
          </header>
          {note && <p className="proto-note"><Icon name="lock" size={14} /> {t('Prototype · sample data · no backend')}<span className="pn-long">. Round 1 mockup for Aethermind 2026. <a href="#/">{t('Back to site')}</a></span>
            <button className="proto-x" onClick={() => setNote(false)} aria-label={lang === 'bn' ? 'নোট বন্ধ করুন' : 'Hide this note'}><Icon name="x" size={16} /></button></p>}
          <Screen key={tab} />
        </div>
      </main>

      <nav className="bottom" aria-label="Screens">
        {NAV.filter((n) => PRIMARY.includes(n.tab)).map((n) => (
          <a key={n.tab} href={`#/app/${n.tab}`} aria-current={n.tab === tab ? 'page' : undefined}>
            <Icon name={n.icon} size={22} /> <span>{t(n.label)}</span>
          </a>
        ))}
        <button aria-expanded={more || inMore} aria-controls="more-sheet" onClick={() => setMore((m) => !m)}>
          <Icon name={more ? 'x' : 'grid'} size={22} /> <span>{lang === 'bn' ? 'আরও' : 'More'}</span>
        </button>
      </nav>
      <div className="more-sheet" id="more-sheet" hidden={!more}>
        {NAV.filter((n) => !PRIMARY.includes(n.tab)).map((n) => (
          <a key={n.tab} href={`#/app/${n.tab}`} aria-current={n.tab === tab ? 'page' : undefined}>
            <Icon name={n.icon} /> {t(n.label)}{n.tab === 'alerts' && <i className="count">2</i>}
          </a>
        ))}
      </div>
    </div>
  );
}
