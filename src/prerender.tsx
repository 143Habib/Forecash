// Runs at build time only: writes the first screen of the landing page into index.html, so it shows before any script arrives.
import { renderToStaticMarkup } from 'react-dom/server';
import { LangProvider, type Lang } from './i18n';
import { Hero, LandingHead, Poster } from './screens/Landing';

export const firstScreen = (lang: Lang) => renderToStaticMarkup(
  <LangProvider start={lang}>
    <div className="land dark-band">
      <LandingHead />
      <section className="journey is-loading"><div className="stage"><Poster /><div className="veil" /></div><div className="chaps"><Hero /></div></section>
    </div>
  </LangProvider>,
);
