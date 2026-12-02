import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark';

const META: Record<Theme, string> = { light: '#eef6f1', dark: '#020705' };

function current(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function apply(t: Theme) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[t]);
  try { localStorage.setItem('fc-theme', t); } catch { /* private mode: theme still applies for this visit */ }
}

const Ctx = createContext<{ theme: Theme; toggle: (x?: number, y?: number) => void }>({ theme: 'light', toggle: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(current);

  // Switching themes expands a ring of light from the switch that was tapped.
  const toggle = useCallback((x?: number, y?: number) => {
    const next: Theme = current() === 'dark' ? 'light' : 'dark';
    const run = () => { apply(next); setTheme(next); };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !reduce) {
      const root = document.documentElement;
      root.style.setProperty('--vx', `${x ?? window.innerWidth - 40}px`);
      root.style.setProperty('--vy', `${y ?? 40}px`);
      root.classList.add('vt-theme');
      const vt = doc.startViewTransition(run) as { ready?: Promise<void>; finished?: Promise<void> };
      vt.ready?.catch(() => { /* a newer transition replaced this one */ });
      vt.finished?.catch(() => {}).finally(() => root.classList.remove('vt-theme'));
    } else run();
  }, []);

  return <Ctx.Provider value={{ theme, toggle }}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);
