import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App, isAppRoute, loadApp } from './App';
import { LangProvider } from './i18n';
import { ThemeProvider } from './theme';
import './styles.css';
import './strip.css';

if (isAppRoute()) await loadApp(true);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <LangProvider>
        <App />
      </LangProvider>
    </ThemeProvider>
  </StrictMode>,
);
