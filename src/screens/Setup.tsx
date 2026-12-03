import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Listen, Money } from '../components/Memo';
import { Action } from '../components/Kit';
import { Ico, Sample, digits, latin, useFlash, type Bi } from '../components/FxBits';
import { RESERVE, business } from '../data';
import { taka, useLang } from '../i18n';

/* Five-step business setup. Values live in this screen's state; they are kept while the page is open. */

const STEPS: { id: string; icon: string; label: Bi; say: Bi }[] = [
  { id: 'identity', icon: 'shop', label: { en: 'Identity', bn: 'পরিচয়' }, say: { en: 'Step one. Tell us your business name, your name and your city.', bn: 'ধাপ এক। ব্যবসার নাম, আপনার নাম আর শহর বলুন।' } },
  { id: 'products', icon: 'tear', label: { en: 'Products', bn: 'পণ্য' }, say: { en: 'Step two. What do you sell? Add a few things.', bn: 'ধাপ দুই। আপনি কী বিক্রি করেন? কয়েকটি যোগ করুন।' } },
  { id: 'operations', icon: 'truck', label: { en: 'Operations', bn: 'কাজকর্ম' }, say: { en: 'Step three. How do customers pay you, and how many people work with you?', bn: 'ধাপ তিন। গ্রাহক কীভাবে টাকা দেন, আর কতজন আপনার সাথে কাজ করেন?' } },
  { id: 'goals', icon: 'star', label: { en: 'Goals', bn: 'লক্ষ্য' }, say: { en: 'Step four. Set your safe limit and pick what matters most to you.', bn: 'ধাপ চার। নিরাপদ সীমা ঠিক করুন আর কোনটা আপনার কাছে জরুরি তা বাছুন।' } },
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

const KEPT = { step: 0, v: EMPTY }; // carries on from here while the page stays open; nothing is stored

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function Setup() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const pick = (b: Bi) => (bn ? b.bn : b.en);
  const byEn = (list: Bi[], en: string) => { const f = list.find((x) => x.en === en); return f ? pick(f) : en; };
  const [step, setStep] = useState(KEPT.step); // 0..4 = steps, 5 = summary
  const [v, setV] = useState<Values>(KEPT.v);
  useEffect(() => { KEPT.step = step; KEPT.v = v; }, [step, v]);
  const sample = () => setV(bn ? { ...SAMPLE, biz: business.nameBn, owner: 'রহিম' } : SAMPLE);
  const [newProd, setNewProd] = useState('');
  const [err, setErr] = useState('');
  const [flash, show] = useFlash(2400);
  const headRef = useRef<HTMLHeadingElement>(null);

  const up = <K extends keyof Values>(k: K, val: Values[K]) => setV((x) => ({ ...x, [k]: val }));
  const done = step === STEPS.length;
  const reserveNum = Number(v.reserve) || 0, only = (t: string, n: number) => latin(t).replace(/\D/g, '').slice(0, n);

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
    <div className="form">
      <label className="field"><span>{bn ? 'ব্যবসার নাম' : 'Business name'} *</span>
        <input className="input" value={v.biz} onChange={(e) => { up('biz', e.target.value); setErr(''); }} aria-invalid={!!err} placeholder={bn ? 'যেমন: রহিম গার্মেন্টস' : 'e.g. Rahim Garments'} autoComplete="organization" /></label>
      <label className="field"><span>{bn ? 'আপনার নাম' : 'Your name'}</span>
        <input className="input" value={v.owner} onChange={(e) => up('owner', e.target.value)} autoComplete="name" /></label>
      <label className="field"><span>{bn ? 'শহর বা জেলা' : 'City or district'}</span>
        <select className="input" value={v.city} onChange={(e) => up('city', e.target.value)}>{CITIES.map((c) => <option key={c.en} value={c.en}>{pick(c)}</option>)}</select></label>
      <div className="field wide">
        <span id="kind-l">{bn ? 'কী ধরনের ব্যবসা?' : 'What kind of business?'}</span>
        <div className="chips" role="group" aria-labelledby="kind-l">
          {KINDS.map((k) => <button key={k.en} type="button" className="chip" aria-pressed={v.kind === k.en} onClick={() => up('kind', k.en)}>{pick(k)}</button>)}
        </div>
      </div>
    </div>
  );
  if (step === 1) body = (
    <div className="form one">
      <div className="field">
        <span id="prod-l">{bn ? 'আপনার পণ্য' : 'Your products'}</span>
        <div className="chips" role="group" aria-labelledby="prod-l">
          {v.products.length === 0 && <span className="muted small">{bn ? 'এখনো কিছু নেই' : 'None yet'}</span>}
          {v.products.map((p) => (
            <button key={p} type="button" className="chip" aria-pressed="true" onClick={() => up('products', v.products.filter((x) => x !== p))} aria-label={`${byEn(PRODUCT_IDEAS, p)}: ${bn ? 'সরান' : 'remove'}`}>
              {byEn(PRODUCT_IDEAS, p)} <span><Ico name="x" size={15} /></span>
            </button>
          ))}
        </div>
      </div>
      <form className="add-line two" onSubmit={(e) => { e.preventDefault(); addProduct(newProd); }}>
        <input className="input" value={newProd} onChange={(e) => setNewProd(e.target.value)} placeholder={bn ? 'পণ্যের নাম লিখুন' : 'Type a product name'} aria-label={bn ? 'নতুন পণ্য' : 'New product'} />
        <button className="btn ghost" type="submit" disabled={!newProd.trim()}><Ico name="add" size={18} /> {bn ? 'যোগ' : 'Add'}</button>
      </form>
      <div className="field">
        <span id="idea-l">{bn ? 'এক চাপে যোগ করুন' : 'Add with one tap'}</span>
        <div className="chips" role="group" aria-labelledby="idea-l">
          {PRODUCT_IDEAS.filter((p) => !v.products.includes(p.en)).map((p) => <button key={p.en} type="button" className="chip" onClick={() => addProduct(p.en)}><Ico name="add" size={15} /> {pick(p)}</button>)}
        </div>
      </div>
    </div>
  );
  if (step === 2) body = (
    <div className="form one">
      <div className="field">
        <span id="pay-l">{bn ? 'গ্রাহক কীভাবে টাকা দেন?' : 'How do customers pay you?'}</span>
        <div className="chips" role="group" aria-labelledby="pay-l">
          {PAY.map((p) => <button key={p.en} type="button" className="chip" aria-pressed={v.pay.includes(p.en)} onClick={() => up('pay', toggle(v.pay, p.en))}>{v.pay.includes(p.en) && <Ico name="check" size={15} />} {pick(p)}</button>)}
        </div>
      </div>
      <label className="field"><span>{bn ? 'কতজন কর্মী?' : 'How many staff?'}</span>
        <input className="input short" inputMode="numeric" value={digits(v.staff, bn)} onChange={(e) => up('staff', only(e.target.value, 3))} /></label>
      <div className="field">
        <span id="days-l">{bn ? 'কোন কোন দিন খোলা?' : 'Which days are you open?'}</span>
        <div className="chips" role="group" aria-labelledby="days-l">
          {DAYS.map((d) => <button key={d.en} type="button" className="chip" aria-pressed={v.days.includes(d.en)} onClick={() => up('days', toggle(v.days, d.en))}>{pick(d)}</button>)}
        </div>
      </div>
    </div>
  );
  if (step === 3) body = (
    <div className="form one">
      <label className="field"><span>{bn ? 'নিরাপদ সীমা (টাকা)' : 'Safe limit (Tk)'}</span>
        <input className="input short" inputMode="numeric" value={digits(v.reserve, bn)} onChange={(e) => up('reserve', only(e.target.value, 8))} />
        <small>{bn ? 'ক্যাশ এর নিচে নামার আগে Forecash সতর্ক করবে। অনেকে এক মাসের খরচের সমান রাখেন।' : 'Forecash warns you before cash drops below this. Many keep about one month of costs.'}</small></label>
      <div className="field">
        <span id="goal-l">{bn ? 'কোনটা আপনার কাছে জরুরি?' : 'What matters most to you?'}</span>
        <div className="chips" role="group" aria-labelledby="goal-l">
          {GOALS.map((g) => <button key={g.en} type="button" className="chip" aria-pressed={v.goals.includes(g.en)} onClick={() => up('goals', toggle(v.goals, g.en))}>{v.goals.includes(g.en) && <Ico name="check" size={15} />} {pick(g)}</button>)}
        </div>
      </div>
    </div>
  );
  if (step === 4) body = (
    <div className="checks">
      {CONSENTS.map((c) => (
        <label key={c.id} className="check-card">
          <input type="checkbox" checked={v.consent[c.id]} onChange={(e) => { up('consent', { ...v.consent, [c.id]: e.target.checked }); setErr(''); }} />
          <span><b>{pick(c.title)}{c.id === 'never' ? ' *' : ''}</b><small>{pick(c.small)}</small></span>
        </label>
      ))}
      <p className="note"><Ico name="sliders" size={15} /> {bn ? 'যেকোনো সময় সেটিংসে বদলাতে পারবেন।' : 'You can change these any time in Settings.'}</p>
    </div>
  );

  const yesNo = (b: boolean) => (b ? (bn ? 'হ্যাঁ' : 'Yes') : (bn ? 'না' : 'No'));
  const listOf = (list: Bi[], vals: string[]) => (vals.length ? vals.map((x) => byEn(list, x)).join(', ') : '—');

  const lit = Math.min(step, STEPS.length);
  return (
    <div className="page cols setup">
      <div className="col-a">
        {/* The shop opens as the answers come in: each finished step lifts the shutter one fifth. */}
        <div className="shopfront" style={{ '--up': lit / STEPS.length } as CSSProperties} role="img"
          aria-label={bn ? `আপনার দোকান: ${digits(STEPS.length, true)} ধাপের ${digits(lit, true)}টি শেষ` : `Your shop: ${lit} of ${STEPS.length} steps done`}>
          <div className="sf-sign"><b>{v.biz.trim() || (bn ? 'আপনার দোকান' : 'Your shop')}</b><small>{byEn(CITIES, v.city)}{v.kind ? ` · ${byEn(KINDS, v.kind)}` : ''}</small></div>
          <div className="sf-bay">
            <div className="sf-in">
              <div className="sf-shelf">{(v.products.length ? v.products.slice(0, 4) : ['', '', '']).map((x, k) => <span key={x || k} className={x ? '' : 'blank'}>{x && byEn(PRODUCT_IDEAS, x)}</span>)}</div>
              <div className="sf-counter"><span>{bn ? 'নিরাপদ সীমা' : 'Safe limit'}</span><b><Money n={reserveNum} /></b></div>
            </div>
            <div className="sf-shutter" />
          </div>
          <div className="sf-days">{DAYS.map((d) => <i key={d.en} className={v.days.includes(d.en) ? 'on' : ''} />)}</div>
        </div>
      </div>

      <section className="col-b" aria-labelledby="wiz-h">
        <div className="wiz-top">
          <ol className="wiz-steps" aria-label={bn ? 'সেটআপের অগ্রগতি' : 'Setup progress'}>
            {STEPS.map((x, i) => (
              <li key={x.id} className={i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}>
                <button type="button" disabled={i >= step} onClick={() => go(i)} aria-label={`${digits(i + 1, bn)}. ${pick(x.label)}${i < step ? (bn ? ' (শেষ)' : ' (done)') : ''}`}><Ico name={i < step ? 'check' : x.icon} size={19} strokeWidth={i < step ? 2.6 : 1.9} /></button>
              </li>
            ))}
          </ol>
          <Listen text={say} />
        </div>

        <div className="plate wiz">
          <h2 id="wiz-h" ref={headRef} tabIndex={-1}>
            {done ? (bn ? 'সারাংশ' : 'Summary') : `${bn ? 'ধাপ' : 'Step'} ${digits(step + 1, bn)}: ${pick(STEPS[step].label)}`}
          </h2>

          {done ? (
            <>
              <dl className="facts">
                <dt>{bn ? 'ব্যবসা' : 'Business'}</dt><dd>{v.biz || '—'}{v.kind ? ` · ${byEn(KINDS, v.kind)}` : ''}</dd>
                <dt>{bn ? 'মালিক' : 'Owner'}</dt><dd>{v.owner || '—'} · {byEn(CITIES, v.city)}</dd>
                <dt>{bn ? 'পণ্য' : 'Products'}</dt><dd>{listOf(PRODUCT_IDEAS, v.products)}</dd>
                <dt>{bn ? 'টাকা আসে' : 'Paid by'}</dt><dd>{listOf(PAY, v.pay)}</dd>
                <dt>{bn ? 'কর্মী' : 'Staff'}</dt><dd>{digits(v.staff || '0', bn)} · {digits(v.days.length, bn)} {bn ? 'দিন খোলা' : v.days.length === 1 ? 'day open' : 'days open'}</dd>
                <dt>{bn ? 'নিরাপদ সীমা' : 'Safe limit'}</dt><dd>{taka(reserveNum, lang)}</dd>
                <dt>{bn ? 'লক্ষ্য' : 'Goals'}</dt><dd>{listOf(GOALS, v.goals)}</dd>
                <dt>{bn ? 'SMS পড়া' : 'Read SMS'}</dt><dd>{yesNo(v.consent.sms)}</dd>
                <dt>{bn ? 'ভয়েস নোট' : 'Voice notes'}</dt><dd>{yesNo(v.consent.voice)}</dd>
                <dt>{bn ? 'পাসপোর্ট শেয়ার' : 'Passport sharing'}</dt><dd>{yesNo(v.consent.passport)}</dd>
              </dl>
              <div className="act-row">
                <Action icon="today" href="#/app/today">{bn ? 'আজ খুলুন' : 'Open Today'}</Action>
                <Action tone="quiet" icon="edit" onClick={() => go(0)}>{bn ? 'আবার দেখুন' : 'Edit answers'}</Action>
                <Action tone="text" onClick={() => { sample(); show('sample'); }}>{bn ? 'নমুনা ব্যবসা লোড করুন' : 'Load sample business'}</Action>
              </div>
            </>
          ) : <div className="wiz-body" key={step}>{body}</div>}

          {err && <span className="err" role="alert"><Ico name="alert" size={16} /> {err}</span>}
          {!done && step === 0 && <Action tone="text" size="sm" onClick={() => { sample(); setErr(''); show('sample'); }}>{bn ? 'নমুনা ব্যবসা দিয়ে ভরুন' : 'Fill with sample business'}</Action>}
          <Sample on={flash === 'sample'} text={{ en: 'Sample business loaded: Rahim Garments, Cumilla.', bn: 'নমুনা ব্যবসা লোড হয়েছে: রহিম গার্মেন্টস, কুমিল্লা।' }} />
        </div>

        {!done && (
          <div className="thumb-bar pair-bar">
            <Action size="lg" tone="quiet" icon="back" onClick={() => go(step - 1)} disabled={step === 0}>{bn ? 'পেছনে' : 'Back'}</Action>
            <Action size="lg" onClick={next} iconEnd={step === STEPS.length - 1 ? 'check' : 'arrow'}>{step === STEPS.length - 1 ? (bn ? 'শেষ করুন' : 'Finish') : (bn ? 'পরের ধাপ' : 'Next')}</Action>
          </div>
        )}
        <p className="note" role="status">{flash === 'saved'
          ? <><Ico name="check" size={16} strokeWidth={2.4} /> {bn ? 'ধাপটি রাখা হলো (নমুনা)।' : 'Step kept (sample).'}</>
          : (bn ? 'অন্য পাতায় গিয়ে ফিরে এলে এখান থেকেই শুরু করবেন। নমুনা মাত্র: পাতা বন্ধ করলে উত্তরগুলো মুছে যায়।' : 'Visit another screen and you can carry on from here. Sample only: closing the page clears your answers.')}</p>
      </section>
    </div>
  );
}
