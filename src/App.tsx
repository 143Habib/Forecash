import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Landing } from './screens/Landing';
import { Shell, type Tab } from './screens/Shell';

const TABS: Tab[] = ['today', 'add', 'radar', 'customers', 'loans', 'insights', 'passport', 'alerts'];

function readRoute(): { page: 'landing' } | { page: 'app'; tab: Tab } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash.startsWith('app')) return { page: 'landing' };
  const tab = hash.split('/')[1] as Tab;
  return { page: 'app', tab: TABS.includes(tab) ? tab : 'today' };
}

export function App() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const onHash = () => {
      const raw = window.location.hash.replace(/^#\/?/, '');
      // In-page anchors on the landing page (#how, #fair, #impact): glide to the section.
      const anchor = raw && !raw.startsWith('app') ? document.getElementById(raw) : null;
      if (anchor) { anchor.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      const next = readRoute();
      const swap = () => { flushSync(() => setRoute(next)); window.scrollTo(0, 0); };
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (doc.startViewTransition && !reduce) {
        document.documentElement.classList.add('vt-route');
        doc.startViewTransition(swap).finished.finally(() => document.documentElement.classList.remove('vt-route'));
      } else swap();
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return route.page === 'landing' ? <Landing /> : <Shell tab={route.tab} />;
}

export const go = (path: string) => {
  window.location.hash = path;
};
