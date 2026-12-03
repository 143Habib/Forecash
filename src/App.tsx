import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Landing } from './screens/Landing';
import { GetApp } from './components/GetApp';
import type { Tab } from './screens/Shell';
import { bootReady } from './boot';

const TABS: Tab[] = ['today', 'add', 'assistant', 'radar', 'customers', 'counter', 'goals', 'stock', 'story', 'bills', 'payroll', 'loans', 'insights', 'research', 'passport', 'alerts', 'activity', 'settings', 'setup'];

let Page: typeof import('./AppPage').AppPage | null = null;
/** Fetch the app once. After a new release the old file is gone, so when someone is waiting for it, one reload picks up the new one. */
export const loadApp = async (waiting = false) => {
  try { Page ??= (await import('./AppPage')).AppPage; } catch {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (waiting && navigator.onLine && nav?.type !== 'reload') window.location.reload();
  }
};
export const isAppRoute = () => readRoute().page === 'app';

function readRoute(): { page: 'landing' } | { page: 'app'; tab: Tab } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash.startsWith('app')) return { page: 'landing' };
  const tab = hash.split('/')[1] as Tab;
  return { page: 'app', tab: TABS.includes(tab) ? tab : 'today' };
}

export function App() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => bootReady(route.page === 'app' ? 2 : 1), [route]);
  useEffect(() => {
    let latest = 0;
    const onHash = async () => {
      const mine = ++latest;
      const raw = window.location.hash.replace(/^#\/?/, '');
      // In-page anchors on the landing page (#how, #fair, #impact): glide to the section.
      const anchor = raw && !raw.startsWith('app') ? document.getElementById(raw) : null;
      if (anchor) { anchor.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      const next = readRoute();
      if (next.page === 'app' && !Page) { document.documentElement.classList.add('is-opening'); await loadApp(true); document.documentElement.classList.remove('is-opening'); if (mine !== latest || !Page) return; }
      const swap = () => { flushSync(() => setRoute(next)); window.scrollTo(0, 0); };
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (doc.startViewTransition && !reduce) {
        document.documentElement.classList.add('vt-route');
        const vt = doc.startViewTransition(swap);
        vt.ready.catch(() => { /* a newer transition replaced this one */ });
        vt.finished.catch(() => {}).finally(() => document.documentElement.classList.remove('vt-route'));
      } else swap();
    };
    const on = () => void onHash();
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return <>{route.page === 'app' && Page ? <Page tab={route.tab} /> : <Landing />}<GetApp /></>;
}

export const go = (path: string) => {
  window.location.hash = path;
};
