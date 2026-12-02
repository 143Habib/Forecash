// Pieces that keep a screen to one idea: a fold for everything secondary, one decision at a time, and money you can tap.
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from './Icon';
import { Ico } from './FxBits';
import { Stamp } from './Memo';
import { toast } from './Toast';
import { agentSuggestions } from '../data';
import { digits, taka, useLang } from '../i18n';

export function Fold({ icon, title, meta, open = false, children }: { icon: string; title: string; meta?: ReactNode; open?: boolean; children: ReactNode }) {
  return (
    <details className="fold" open={open}>
      <summary><span className="fold-ic"><Ico name={icon} size={20} /></span><b>{title}</b>{meta && <span className="fold-meta">{meta}</span>}<Ico name="chevron" size={18} /></summary>
      <div className="fold-in">{children}</div>
    </details>
  );
}

/* ---------- Today's decisions, one card at a time ---------- */
export function DecisionDeck() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [i, setI] = useState(0);
  const [out, setOut] = useState<'yes' | 'no' | null>(null);
  const [yes, setYes] = useState(0);
  const n = agentSuggestions.length;
  const decide = (v: 'yes' | 'no') => {
    if (out) return;
    setOut(v); if (v === 'yes') setYes((y) => y + 1);
    toast(v === 'yes' ? (bn ? 'ঠিক আছে · শুধু নমুনা: কিছু পাঠানো হয়নি' : 'Done · sample only: nothing was sent') : (bn ? 'পরে আবার দেখাব' : 'We will ask again later'));
    setTimeout(() => { setI((x) => x + 1); setOut(null); }, 380);
  };
  if (i >= n) {
    return (
      <div className="deck-done">
        <Stamp kind="ok" big label={bn ? 'আজকের কাজ শেষ' : 'All done for today'} />
        <p>{bn ? `${digits(yes, lang)}টিতে হ্যাঁ বলেছেন।` : `You said yes to ${yes} of ${n}.`}</p>
        <button className="link" onClick={() => { setI(0); setYes(0); }}>{bn ? 'আবার দেখুন' : 'Go again'}</button>
      </div>
    );
  }
  return (
    <div className="deck" aria-live="polite">
      {agentSuggestions.slice(i, i + 3).map((s, k) => (
        <article key={s.id} className={`deck-card${k === 0 && out ? ` out-${out}` : ''}`} style={{ '--k': k } as CSSProperties} aria-hidden={k > 0}>
          <span className="deck-ic"><Icon name={s.icon} size={30} /></span>
          <h3>{bn ? s.titleBn : s.title}</h3>
          <p>{bn ? s.whyBn : s.why}</p>
          <div className="deck-act">
            <button className="btn primary" tabIndex={k ? -1 : 0} onClick={() => decide('yes')}><Icon name="check" size={19} /> {bn ? 'হ্যাঁ' : 'Yes'}</button>
            <button className="btn ghost" tabIndex={k ? -1 : 0} onClick={() => decide('no')}>{bn ? 'পরে' : 'Later'}</button>
            <span className="deck-n">{digits(i + k + 1, lang)} / {digits(n, lang)}</span>
          </div>
        </article>
      ))}
    </div>
  );
}

/* ---------- Tap notes to make an amount: no reading or typing ---------- */
const NOTES: [number, string][] = [[1000, '#8c6bd8'], [500, '#2f9e8f'], [200, '#d98a2b'], [100, '#3f7fd0'], [50, '#c65a52'], [20, '#4a9d4f'], [10, '#b5568f'], [5, '#8a8f3a']];

export function NotePad({ icon, name, dir, onClose }: { icon: string; name: string; dir: 'in' | 'out'; onClose: () => void }) {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [pile, setPile] = useState<number[]>([]);
  const [saved, setSaved] = useState(false);
  const sum = pile.reduce((a, b) => a + b, 0);
  const hue = (v: number) => NOTES.find(([n]) => n === v)![1];
  if (saved) {
    return (
      <div className="pad-box pad-saved" aria-live="polite">
        <span className="deck-ic"><Icon name={icon} size={30} /></span>
        <b className="pad-sum">{dir === 'in' ? '+' : '−'}{taka(sum, lang)}</b>
        <Stamp kind="saved" big land />
        <button className="btn ghost" onClick={onClose}>{bn ? 'আরেকটা যোগ করুন' : 'Add another'}</button>
      </div>
    );
  }
  return (
    <div className="pad-box">
      <div className="pad-top">
        <span className="deck-ic"><Icon name={icon} size={30} /></span>
        <div><span className="muted">{name}</span><b className="pad-sum" aria-live="polite">{taka(sum, lang)}</b></div>
        <span className="pile" aria-hidden="true">{pile.slice(-7).map((v, i) => <i key={`${pile.length - Math.min(7, pile.length) + i}`} style={{ '--i': i, background: hue(v) } as CSSProperties}>{digits(v, lang)}</i>)}</span>
      </div>
      <div className="notes" role="group" aria-label={bn ? 'নোট চেপে টাকার অঙ্ক বানান' : 'Tap notes to make the amount'}>
        {NOTES.map(([v, c]) => (
          <button key={v} className="note" style={{ '--note': c } as CSSProperties} onClick={() => setPile((p) => (p.length < 60 ? [...p, v] : p))} aria-label={bn ? `${digits(v, lang)} টাকার নোট` : `${v} taka note`}>
            <small>৳</small>{digits(v, lang)}
          </button>
        ))}
      </div>
      <div className="deck-act">
        <button className="btn primary" disabled={!sum} onClick={() => setSaved(true)}><Icon name="check" size={19} /> {bn ? 'রাখুন' : 'Keep it'}</button>
        <button className="btn ghost" disabled={!sum} onClick={() => setPile((p) => p.slice(0, -1))} aria-label={bn ? 'শেষ নোটটি ফেরত নিন' : 'Take back the last note'}><Ico name="back" size={18} /> {bn ? 'ফেরত' : 'Undo'}</button>
      </div>
    </div>
  );
}
