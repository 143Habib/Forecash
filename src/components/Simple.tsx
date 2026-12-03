// Pieces that keep a screen to one idea: a fold for everything secondary, one decision at a time, and money you can tap.
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { Icon } from './Icon';
import { Ico } from './FxBits';
import { Action, Picto } from './Kit';
import { Money, Stamp } from './Memo';
import { toast } from './Toast';
import { agentSuggestions } from '../data';
import { books, live } from '../live';
import { digits, taka, useLang } from '../i18n';

export function Fold({ icon, title, meta, open = false, children }: { icon?: string; title: string; meta?: ReactNode; open?: boolean; children: ReactNode }) {
  return (
    <details className="fold" open={open}>
      <summary>{icon && <span className="fold-ic"><Ico name={icon} size={20} /></span>}<b>{title}</b>{meta && <span className="fold-meta">{meta}</span>}<Ico name="chevron" size={18} /></summary>
      <div className="fold-in">{children}</div>
    </details>
  );
}

/* ---------- Today's decisions, one card at a time: press a button, or push the card off the pile ---------- */
// A card about a customer disappears once that customer has paid.
const ABOUT: Record<string, string> = { a1: 'Dhaka Fashion', a2: 'Nupur Boutique' };
const waiting = () => agentSuggestions.filter((x) => !ABOUT[x.id] || books().bills[ABOUT[x.id]].some((b) => !b.fresh));

export function DecisionDeck() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [i, setI] = useState(0);
  const [out, setOut] = useState<'yes' | 'no' | null>(null);
  const [yes, setYes] = useState(0);
  const card = useRef<HTMLElement>(null);
  const from = useRef<number | null>(null);
  const [cards, setCards] = useState(waiting);
  const n = cards.length;
  const decide = (v: 'yes' | 'no') => {
    if (out) return;
    setOut(v); if (v === 'yes') setYes((y) => y + 1);
    const paid = v === 'yes' && cards[i].id === 'a2' ? live.gotPaid('Nupur Boutique', books().bills['Nupur Boutique'].filter((b) => !b.fresh).map((b) => b.id)) : 0;
    if (paid) toast(bn ? 'নুপুর বুটিকের বাকি পরিশোধ চিহ্নিত' : 'Nupur Boutique’s due is marked paid', () => live.undo(paid));
    else toast(v === 'yes' ? (bn ? 'ঠিক আছে · শুধু নমুনা: কিছু পাঠানো হয়নি' : 'Done · sample only: nothing was sent') : (bn ? 'পরে আবার দেখাব' : 'We will ask again later'));
    setTimeout(() => { setI((x) => x + 1); setOut(null); }, 300);
  };
  const push = (x: number | null) => {
    const el = card.current;
    if (!el) return;
    if (x === null) { el.classList.remove('held'); el.style.removeProperty('--x'); el.removeAttribute('data-lean'); return; }
    el.classList.add('held');
    el.style.setProperty('--x', `${x}`);
    el.dataset.lean = x > 40 ? 'yes' : x < -40 ? 'no' : '';
  };
  const drag = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => { if (out || (e.target as HTMLElement).closest('button')) return; from.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); },
    onPointerMove: (e: PointerEvent<HTMLElement>) => { if (from.current !== null) push(e.clientX - from.current); },
    onPointerUp: (e: PointerEvent<HTMLElement>) => { if (from.current === null) return; const x = e.clientX - from.current; from.current = null; push(null); if (Math.abs(x) > 90) decide(x > 0 ? 'yes' : 'no'); },
    onPointerCancel: () => { from.current = null; push(null); },
  };
  if (i >= n) {
    return (
      <div className="deck-done plate">
        <span className="deck-ic"><Icon name="check" size={24} strokeWidth={2.4} /></span>
        <div><b>{bn ? 'আজকের কাজ শেষ' : 'All done for today'}</b><p>{bn ? `${digits(yes, lang)}টিতে হ্যাঁ বলেছেন।` : `You said yes to ${yes} of ${n}.`}</p></div>
        <Action tone="text" onClick={() => { setCards(waiting()); setI(0); setYes(0); }}>{bn ? 'আবার দেখুন' : 'Go again'}</Action>
      </div>
    );
  }
  return (
    <div className="deck" aria-live="polite">
      {cards.slice(i, i + 3).map((s, k) => (
        <article key={s.id} ref={k === 0 ? card : undefined} className={`deck-card${k === 0 && out ? ` out-${out}` : ''}`} style={{ '--k': k } as CSSProperties} aria-hidden={k > 0} {...(k === 0 ? drag : {})}>
          <div className="deck-top"><span className="deck-ic"><Icon name={s.icon} size={24} /></span><span className="deck-n">{digits(i + k + 1, lang)} / {digits(n, lang)}</span></div>
          <h3>{bn ? s.titleBn : s.title}</h3>
          <p>{bn ? s.whyBn : s.why}</p>
          <div className="deck-act">
            <button className="btn ghost" tabIndex={k ? -1 : 0} onClick={() => decide('no')}>{bn ? 'পরে' : 'Later'}</button>
            <button className="btn primary" tabIndex={k ? -1 : 0} onClick={() => decide('yes')}><Icon name="check" size={19} strokeWidth={2.2} /> {bn ? 'হ্যাঁ' : 'Yes'}</button>
          </div>
        </article>
      ))}
    </div>
  );
}

/* ---------- Tap notes to make an amount: no reading or typing ---------- */
// Close to the colours of the real notes, because that is how people who do not read tell them apart.
const NOTES: [number, string][] = [[1000, '#7d5a86'], [500, '#2f7a6e'], [200, '#9c7333'], [100, '#3d6a9e'], [50, '#a2573d'], [20, '#4d7f45'], [10, '#a04f6d'], [5, '#7b763a']];

export function NotePad({ icon, name, dir, onClose, onKeep }: { icon: string; name: string; dir: 'in' | 'out'; onClose: () => void; onKeep?: (sum: number) => void }) {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [pile, setPile] = useState<number[]>([]);
  const [saved, setSaved] = useState(false);
  const sum = pile.reduce((a, b) => a + b, 0);
  const hue = (v: number) => NOTES.find(([n]) => n === v)![1];
  if (saved) {
    return (
      <div className="pad-box plate pad-saved" aria-live="polite">
        <Picto name={icon} size={52} />
        <div><span className="muted">{name}</span><b className="pad-sum">{dir === 'in' ? '+' : '−'}<Money n={sum} /></b></div>
        <Stamp kind="saved" big land />
        <Action tone="quiet" onClick={onClose}>{bn ? 'আরেকটা যোগ করুন' : 'Add another'}</Action>
      </div>
    );
  }
  return (
    <div className="pad-box plate">
      <div className="pad-top">
        <div><span className="muted">{name}</span><b className={`pad-sum${sum ? '' : ' zero'}`} aria-live="polite">{sum > 0 && (dir === 'in' ? '+' : '−')}<Money n={sum} /></b></div>
        <span className="pile" aria-hidden="true">{pile.slice(-7).map((v, i) => <i key={`${pile.length - Math.min(7, pile.length) + i}`} style={{ '--i': i, '--note': hue(v) } as CSSProperties}>{digits(v, lang)}</i>)}</span>
      </div>
      <div className="notes" role="group" aria-label={bn ? 'নোট চেপে টাকার অঙ্ক বানান' : 'Tap notes to make the amount'}>
        {NOTES.map(([v, c]) => (
          <button key={v} className="tk" style={{ '--note': c } as CSSProperties} onClick={() => setPile((p) => (p.length < 60 ? [...p, v] : p))} aria-label={bn ? `${digits(v, lang)} টাকার নোট` : `${v} taka note`}>
            <small>৳</small><b>{digits(v, lang)}</b>
          </button>
        ))}
      </div>
      <div className="pad-act">
        <button className="btn ghost" disabled={!sum} onClick={() => setPile((p) => p.slice(0, -1))} aria-label={bn ? 'শেষ নোটটি ফেরত নিন' : 'Take back the last note'}><Ico name="back" size={19} /> {bn ? 'ফেরত' : 'Undo'}</button>
        <button className="btn primary" disabled={!sum} onClick={() => { setSaved(true); onKeep?.(sum); }}><Icon name="check" size={19} strokeWidth={2.2} /> {bn ? 'রাখুন' : 'Keep it'}{sum > 0 && <span className="sr"> {taka(sum, lang)}</span>}</button>
      </div>
    </div>
  );
}
