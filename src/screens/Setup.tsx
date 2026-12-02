import { useRef, useState, type ReactNode } from 'react';
import { Listen, Stamp } from '../components/Memo';
import { Ico, Sample, digits, latin, useFlash, type Bi } from '../components/FxBits';
import { RESERVE, business } from '../data';
import { taka, useLang } from '../i18n';
import '../features.css';

/* Five-step business setup. Values live in this screen's state; in the real app each step is saved as you go. */

const STEPS: { id: string; icon: string; label: Bi; say: Bi }[] = [
  { id: 'identity', icon: 'shop', label: { en: 'Identity', bn: 'পরিচয়' }, say: { en: 'Step one. Tell us your business name, your name and your city.', bn: 'ধাপ এক। ব্যবসার নাম, আপনার নাম আর শহর বলুন।' } },
  { id: 'products', icon: 'tear', label: { en: 'Products', bn: 'পণ্য' }, say: { en: 'Step two. What do you sell? Add a few things.', bn: 'ধাপ দুই। আপনি কী বিক্রি করেন? কয়েকটি যোগ করুন।' } },
  { id: 'operations', icon: 'truck', label: { en: 'Operations', bn: 'কাজকর্ম' }, say: { en: 'Step three. How do customers pay you, and how many people work with you?', bn: 'ধাপ তিন। গ্রাহক কীভাবে টাকা দেন, আর কতজন আপনার সাথে কাজ করেন?' } },
  { id: 'goals', icon: 'star', label: { en: 'Goals', bn: 'লক্ষ্য' }, say: { en: 'Step four. Set your safety reserve and pick what matters most to you.', bn: 'ধাপ চার। নিরাপত্তা রিজার্ভ ঠিক করুন আর কোনটা আপনার কাছে জরুরি তা বাছুন।' } },
  { id: 'consent', icon: 'shield', label: { en: 'Consent', bn: 'সম্মতি' }, say: { en: 'Step five. Choose what Forecash may read. You can change this any time.', bn: 'ধাপ পাঁচ। Forecash কী পড়তে পারবে তা বাছুন। যেকোনো সময় বদলাতে পারবেন।' } },
];

const KINDS: Bi[] = [
  { en: 'Shop', bn: 'দোকান' }, { en: 'Garments', bn: 'গার্মেন্টস' }, { en: 'Food stall', bn: 'খাবারের দোকান' },
  { en: 'Trading', bn: 'ব্যবসা-বাণিজ্য' }, { en: 'Household', bn: 'সংসারের হিসাব' },
];
const CITIES: Bi[] = [
  { en: 'Dhaka', bn: 'ঢাকা' }, { en: 'Chattogram', bn: 'চট্টগ্রাম' }, { en: 'Cumilla', bn: 'কুমিল্লা' }, { en: 'Khulna', bn: 'খুলনা' },
  { en: 'Rajshahi', bn: 'রাজশাহী' }, { en: 'Sylhet', bn: 'সিলেট' }, { en: 'Barishal', bn: 'বরিশাল' }, { en: 'Rangpur', bn: 'রংপুর' }, { en: 'Mymensingh', bn: 'ময়মনসিংহ' },
];
const PRODUCT_IDEAS: Bi[] = [{ en: 'Cotton twill', bn: 'কটন টুইল' }, { en: 'Denim', bn: 'ডেনিম' }, { en: 'Knit fabric', bn: 'নিট কাপড়' }];
const PAY: Bi[] = [{ en: 'Cash', bn: 'নগদ' }, { en: 'bKash', bn: 'বিকাশ' }, { en: 'Nagad', bn: 'নগদ (অ্যাপ)' }, { en: 'Bank', bn: 'ব্যাংক' }, { en: 'On credit (baki)', bn: 'বাকিতে' }];
const DAYS: Bi[] = [{ en: 'Sat', bn: 'শনি' }, { en: 'Sun', bn: 'রবি' }, { en: 'Mon', bn: 'সোম' }, { en: 'Tue', bn: 'মঙ্গল' }, { en: 'Wed', bn: 'বুধ' }, { en: 'Thu', bn: 'বৃহঃ' }, { en: 'Fri', bn: 'শুক্র' }];
const GOALS: Bi[] = [
  { en: 'See cash weeks ahead', bn: 'কয়েক সপ্তাহ আগে ক্যাশ দেখা' }, { en: 'Collect dues faster', bn: 'দ্রুত বাকি আদায়' },
  { en: 'Get a fair loan', bn: 'ন্যায্য ঋণ পাওয়া' }, { en: 'Plan Eid bonus', bn: 'ঈদ বোনাসের পরিকল্পনা' },
];
const CONSENTS: { id: 'sms' | 'voice' | 'passport' | 'never'; title: Bi; small: Bi }[] = [
  { id: 'sms', title: { en: 'Read my payment SMS', bn: 'আমার পেমেন্ট SMS পড়ুন' }, small: { en: 'Only bKash, Nagad and bank money messages. OTP codes are always ignored.', bn: 'শুধু বিকাশ, নগদ ও ব্যাংকের টাকার বার্তা। OTP কোড কখনো পড়া হয় না।' } },
  { id: 'voice', title: { en: 'Turn my voice notes into drafts', bn: 'ভয়েস নোট থেকে খসড়া বানান' }, small: { en: 'You check every draft before it is saved.', bn: 'সংরক্ষণের আগে প্রতিটি খসড়া আপনি দেখবেন।' } },
  { id: 'passport', title: { en: 'Let me share a passport with a lender', bn: 'ঋণদাতাকে পাসপোর্ট দেখাতে দিন' }, small: { en: 'Only when you choose, with a link that ends.', bn: 'শুধু আপনি চাইলে, সময়সীমাসহ লিংকে।' } },
  { id: 'never', title: { en: 'I understand Forecash never moves money', bn: 'আমি বুঝেছি Forecash কখনো টাকা পাঠায় না' }, small: { en: 'Required. You make every payment yourself.', bn: 'আবশ্যক। প্রতিটি পেমেন্ট আপনি নিজে করবেন।' } },
];

type Values = {
  biz: string; owner: string; city: string; kind: string;
  products: string[]; pay: string[]; staff: string; days: string[];
  reserve: string; goals: string[];
  consent: Record<'sms' | 'voice' | 'passport' | 'never', boolean>;
};
const EMPTY: Values = {
  biz: '', owner: '', city: 'Dhaka', kind: '', products: [], pay: ['Cash'], staff: '0', days: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
  reserve: String(RESERVE), goals: [], consent: { sms: false, voice: false, passport: false, never: false },
};
const SAMPLE: Values = {
  biz: business.name, owner: business.owner, city: business.city, kind: 'Garments', products: ['Cotton twill', 'Denim', 'Knit fabric'],
  pay: ['Cash', 'bKash', 'Bank', 'On credit (baki)'], staff: '4', days: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
  reserve: String(RESERVE), goals: ['See cash weeks ahead', 'Get a fair loan'], consent: { sms: true, voice: true, passport: true, never: true },
};

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function Setup() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const pick = (b: Bi) => (bn ? b.bn : b.en);
  const byEn = (list: Bi[], en: string) => { const f = list.find((x) => x.en === en); return f ? pick(f) : en; };
  const [step, setStep] = useState(0); // 0..4 = steps, 5 = summary
  const [v, setV] = useState<Values>(EMPTY);
  const [newProd, setNewProd] = useState('');
  const [err, setErr] = useState('');
  const [flash, show] = useFlash(2400);
  const headRef = useRef<HTMLHeadingElement>(null);

  const up = <K extends keyof Values>(k: K, val: Values[K]) => setV((x) => ({ ...x, [k]: val }));
  const done = step === STEPS.length;
  const reserveNum = Number(latin(v.reserve).replace(/[,\s]/g, '')) || 0;

  const go = (to: number) => {
    setErr('');
    setStep(to);
    requestAnimationFrame(() => headRef.current?.focus());
  };
  const next = () => {
    if (step === 0 && !v.biz.trim()) { setErr(bn ? 'ব্যবসার নাম লিখুন' : 'Please write your business name'); return; }
    if (step === 4 && !v.consent.never) { setErr(bn ? 'শেষ ঘরে টিক দিন' : 'Please tick the last box to finish'); return; }
    show('saved');
    go(step + 1);
  };
  const addProduct = (name: string) => {
    const n = name.trim();
    if (n && !v.products.includes(n)) up('products', [...v.products, n]);
    setNewProd('');
  };

  const say: Bi = done
    ? { en: 'All five steps are done. Open Today to see your cash.', bn: 'পাঁচটি ধাপই শেষ। ক্যাশ দেখতে আজ খুলুন।' }
    : STEPS[step].say;

  let body: ReactNode = null;
  if (step === 0) body = (
    <div className="fx-form">
      <label className="fx-field"><span>{bn ? 'ব্যবসার নাম' : 'Business name'} *</span>
        <input className="fx-input" value={v.biz} onChange={(e) => { up('biz', e.target.value); setErr(''); }} aria-invalid={!!err} placeholder={bn ? 'যেমন: রহিম গার্মেন্টস' : 'e.g. Rahim Garments'} autoComplete="organization" /></label>
      <label className="fx-field"><span>{bn ? 'আপনার নাম' : 'Your name'}</span>
        <input className="fx-input" value={v.owner} onChange={(e) => up('owner', e.target.value)} autoComplete="name" /></label>
      <label className="fx-field"><span>{bn ? 'শহর বা জেলা' : 'City or district'}</span>
        <select className="fx-input" value={v.city} onChange={(e) => up('city', e.target.value)}>{CITIES.map((c) => <option key={c.en} value={c.en}>{pick(c)}</option>)}</select></label>
      <div className="fx-field" style={{ gridColumn: '1 / -1' }}>
        <span id="kind-l">{bn ? 'কী ধরনের ব্যবসা?' : 'What kind of business?'}</span>
        <div className="fx-chips" role="group" aria-labelledby="kind-l">
          {KINDS.map((k) => <button key={k.en} type="button" className="fx-chip" aria-pressed={v.kind === k.en} onClick={() => up('kind', k.en)}>{pick(k)}</button>)}
        </div>
      </div>
    </div>
  );
  if (step === 1) body = (
    <div className="fx-form" style={{ gridTemplateColumns: '1fr' }}>
      <div className="fx-field">
        <span id="prod-l">{bn ? 'আপনার পণ্য' : 'Your products'}</span>
        <div className="fx-chips" role="group" aria-labelledby="prod-l">
          {v.products.length === 0 && <span className="muted small">{bn ? 'এখনো কিছু নেই' : 'None yet'}</span>}
          {v.products.map((p) => (
            <button key={p} type="button" className="fx-chip" aria-pressed="true" onClick={() => up('products', v.products.filter((x) => x !== p))} aria-label={`${byEn(PRODUCT_IDEAS, p)}: ${bn ? 'সরান' : 'remove'}`}>
              {byEn(PRODUCT_IDEAS, p)} <span className="fx-x"><Ico name="x" size={15} /></span>
            </button>
          ))}
        </div>
      </div>
      <form className="fx-ask" style={{ gridTemplateColumns: 'minmax(0, 1fr) auto' }} onSubmit={(e) => { e.preventDefault(); addProduct(newProd); }}>
        <input className="fx-input" value={newProd} onChange={(e) => setNewProd(e.target.value)} placeholder={bn ? 'পণ্যের নাম লিখুন' : 'Type a product name'} aria-label={bn ? 'নতুন পণ্য' : 'New product'} />
        <button className="btn ghost" type="submit" disabled={!newProd.trim()}><Ico name="add" size={18} /> {bn ? 'যোগ' : 'Add'}</button>
      </form>
      <div className="fx-field">
        <span id="idea-l">{bn ? 'এক চাপে যোগ করুন' : 'Add with one tap'}</span>
        <div className="fx-chips" role="group" aria-labelledby="idea-l">
          {PRODUCT_IDEAS.filter((p) => !v.products.includes(p.en)).map((p) => <button key={p.en} type="button" className="fx-chip" onClick={() => addProduct(p.en)}><Ico name="add" size={15} /> {pick(p)}</button>)}
        </div>
      </div>
    </div>
  );
  if (step === 2) body = (
    <div className="fx-form" style={{ gridTemplateColumns: '1fr' }}>
      <div className="fx-field">
        <span id="pay-l">{bn ? 'গ্রাহক কীভাবে টাকা দেন?' : 'How do customers pay you?'}</span>
        <div className="fx-chips" role="group" aria-labelledby="pay-l">
          {PAY.map((p) => <button key={p.en} type="button" className="fx-chip" aria-pressed={v.pay.includes(p.en)} onClick={() => up('pay', toggle(v.pay, p.en))}>{v.pay.includes(p.en) && <Ico name="check" size={15} />} {pick(p)}</button>)}
        </div>
      </div>
      <label className="fx-field"><span>{bn ? 'কতজন কর্মী?' : 'How many staff?'}</span>
        <input className="fx-input short num" inputMode="numeric" value={v.staff} onChange={(e) => up('staff', e.target.value)} /></label>
      <div className="fx-field">
        <span id="days-l">{bn ? 'কোন কোন দিন খোলা?' : 'Which days are you open?'}</span>
        <div className="fx-chips" role="group" aria-labelledby="days-l">
          {DAYS.map((d) => <button key={d.en} type="button" className="fx-chip" aria-pressed={v.days.includes(d.en)} onClick={() => up('days', toggle(v.days, d.en))}>{pick(d)}</button>)}
        </div>
      </div>
    </div>
  );
  if (step === 3) body = (
    <div className="fx-form" style={{ gridTemplateColumns: '1fr' }}>
      <label className="fx-field"><span>{bn ? 'নিরাপত্তা রিজার্ভ (টাকা)' : 'Safety reserve (Tk)'}</span>
        <input className="fx-input short num" inputMode="numeric" value={v.reserve} onChange={(e) => up('reserve', e.target.value)} />
        <small>{bn ? 'ক্যাশ এর নিচে নামার আগে Forecash সতর্ক করবে। অনেকে এক মাসের খরচের সমান রাখেন।' : 'Forecash warns you before cash drops below this. Many keep about one month of costs.'}</small></label>
      <div className="fx-field">
        <span id="goal-l">{bn ? 'কোনটা আপনার কাছে জরুরি?' : 'What matters most to you?'}</span>
        <div className="fx-chips" role="group" aria-labelledby="goal-l">
          {GOALS.map((g) => <button key={g.en} type="button" className="fx-chip" aria-pressed={v.goals.includes(g.en)} onClick={() => up('goals', toggle(v.goals, g.en))}>{v.goals.includes(g.en) && <Ico name="check" size={15} />} {pick(g)}</button>)}
        </div>
      </div>
    </div>
  );
  if (step === 4) body = (
    <div className="fx-checks">
      {CONSENTS.map((c) => (
        <label key={c.id} className="fx-check">
          <input type="checkbox" checked={v.consent[c.id]} onChange={(e) => { up('consent', { ...v.consent, [c.id]: e.target.checked }); setErr(''); }} />
          <span><b>{pick(c.title)}{c.id === 'never' ? ' *' : ''}</b><small>{pick(c.small)}</small></span>
        </label>
      ))}
      <p className="fx-note"><Ico name="sliders" size={15} /> {bn ? 'যেকোনো সময় সেটিংসে বদলাতে পারবেন।' : 'You can change these any time in Settings.'}</p>
    </div>
  );

  const yesNo = (b: boolean) => (b ? (bn ? 'হ্যাঁ' : 'Yes') : (bn ? 'না' : 'No'));
  const listOf = (list: Bi[], vals: string[]) => (vals.length ? vals.map((x) => byEn(list, x)).join(', ') : '—');

  return (
    <div className="page">
      <section className="fig">
        <div>
          <span className="fig-label"><Ico name="flag" size={20} /> {bn ? 'ব্যবসা সেটআপ' : 'Business setup'}</span>
          <b className="fig-num">{digits(Math.min(step + 1, STEPS.length), bn)}/{digits(STEPS.length, bn)}</b>
        </div>
        <div className="fig-side">
          <Listen text={say} />
          {done ? <Stamp kind="ok" big land label={bn ? 'সব শেষ' : 'All done'} /> : <Stamp kind="saved" big label={bn ? 'প্রতি ধাপে সংরক্ষিত' : 'Saved each step'} />}
        </div>
      </section>

      <section className="block" aria-labelledby="wiz-h">
        <ol className="fx-steps" aria-label={bn ? 'সেটআপের অগ্রগতি' : 'Setup progress'}>
          {STEPS.map((s, i) => (
            <li key={s.id} className={i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}>
              <span>{digits(i + 1, bn)}. {pick(s.label)}{i < step ? (bn ? ' (শেষ)' : ' (done)') : ''}</span>
            </li>
          ))}
        </ol>

        <div className="fx-card">
          <h3 id="wiz-h" ref={headRef} tabIndex={-1}>
            <Ico name={done ? 'check' : STEPS[step].icon} />
            {done ? (bn ? 'সারাংশ' : 'Summary') : `${bn ? 'ধাপ' : 'Step'} ${digits(step + 1, bn)}: ${pick(STEPS[step].label)}`}
          </h3>

          {done ? (
            <>
              <dl className="fields">
                <dt>{bn ? 'ব্যবসা' : 'Business'}</dt><dd>{v.biz || '—'}{v.kind ? ` · ${byEn(KINDS, v.kind)}` : ''}</dd>
                <dt>{bn ? 'মালিক' : 'Owner'}</dt><dd>{v.owner || '—'} · {byEn(CITIES, v.city)}</dd>
                <dt>{bn ? 'পণ্য' : 'Products'}</dt><dd>{listOf(PRODUCT_IDEAS, v.products)}</dd>
                <dt>{bn ? 'টাকা আসে' : 'Paid by'}</dt><dd>{listOf(PAY, v.pay)}</dd>
                <dt>{bn ? 'কর্মী' : 'Staff'}</dt><dd>{digits(latin(v.staff) || '0', bn)} · {digits(v.days.length, bn)} {bn ? 'দিন খোলা' : 'days open'}</dd>
                <dt>{bn ? 'রিজার্ভ' : 'Reserve'}</dt><dd className="mono">{taka(reserveNum, lang)}</dd>
                <dt>{bn ? 'লক্ষ্য' : 'Goals'}</dt><dd>{listOf(GOALS, v.goals)}</dd>
                <dt>{bn ? 'SMS পড়া' : 'Read SMS'}</dt><dd>{yesNo(v.consent.sms)}</dd>
                <dt>{bn ? 'ভয়েস নোট' : 'Voice notes'}</dt><dd>{yesNo(v.consent.voice)}</dd>
                <dt>{bn ? 'পাসপোর্ট শেয়ার' : 'Passport sharing'}</dt><dd>{yesNo(v.consent.passport)}</dd>
              </dl>
              <div className="fx-actions">
                <a className="btn primary" href="#/app/today"><Ico name="today" size={18} /> {bn ? 'আজ খুলুন' : 'Open Today'}</a>
                <button className="btn ghost" onClick={() => { setV(SAMPLE); show('sample'); }}><Ico name="spark" size={18} /> {bn ? 'নমুনা ব্যবসা লোড করুন' : 'Load sample business'}</button>
                <button className="btn ghost" onClick={() => go(0)}><Ico name="edit" size={18} /> {bn ? 'আবার দেখুন' : 'Edit answers'}</button>
              </div>
              <Sample on={flash === 'sample'} text={{ en: 'Sample business loaded: Rahim Garments, Cumilla.', bn: 'নমুনা ব্যবসা লোড হয়েছে: রহিম গার্মেন্টস, কুমিল্লা।' }} />
            </>
          ) : body}

          {err && <span className="fx-err" role="alert"><Ico name="alert" size={16} /> {err}</span>}

          {!done && (
            <div className="fx-wiz-nav">
              <button className="btn ghost" onClick={() => go(step - 1)} disabled={step === 0}><Ico name="back" size={18} /> {bn ? 'পেছনে' : 'Back'}</button>
              <button className="btn primary" onClick={next}>{step === STEPS.length - 1 ? (bn ? 'শেষ করুন' : 'Finish') : (bn ? 'পরের ধাপ' : 'Next')} <Ico name={step === STEPS.length - 1 ? 'check' : 'arrow'} size={18} /></button>
            </div>
          )}
        </div>

        <div className="row">
          <p className="fx-note"><Ico name="check" size={15} /> {bn ? 'প্রতিটি ধাপের পর সংরক্ষিত হয়। মাঝপথে বন্ধ করলেও পরে এখান থেকেই শুরু করবেন।' : 'Saved after every step. If you stop halfway, you carry on from here later.'}</p>
          <Sample on={flash === 'saved'} text={{ en: 'Step saved on this screen (sample).', bn: 'ধাপটি এই স্ক্রিনে সংরক্ষিত (নমুনা)।' }} />
        </div>
        {!done && <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => { setV(SAMPLE); setErr(''); show('sample'); }}><Ico name="spark" size={16} /> {bn ? 'নমুনা ব্যবসা দিয়ে ভরুন' : 'Fill with sample business'}</button>}
        {!done && <Sample on={flash === 'sample'} text={{ en: 'Sample business loaded: Rahim Garments, Cumilla.', bn: 'নমুনা ব্যবসা লোড হয়েছে: রহিম গার্মেন্টস, কুমিল্লা।' }} />}
      </section>
    </div>
  );
}
