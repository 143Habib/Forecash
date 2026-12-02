import { useEffect, useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { Listen, Stamp } from '../components/Memo';
import { sampleOnly, toast } from '../components/Toast';
import { Ico, Switch, latin } from '../components/FxBits';
import { customers, dayDate, drafts as sampleDrafts, fakeSms, khataLines, smsFeed, statementRows, transcript, walletSample } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';
import '../features.css';
import '../extend.css';

type Mode = 'voice' | 'photo' | 'sms' | 'khata' | 'statement' | 'wallet';

type Stage = 'idle' | 'recording' | 'transcript' | 'drafts' | 'tearing' | 'saved';

// Picture tiles for owners who do not read: tap a picture, say the amount. Sample amounts only.
const QUICK = [
  { id: 'sale', icon: 'coins', en: 'Sale', bn: 'বিক্রি', amount: 6_500, dir: 'in' },
  { id: 'rent', icon: 'shop', en: 'Rent', bn: 'ভাড়া', amount: 5_000, dir: 'out' },
  { id: 'transport', icon: 'truck', en: 'Transport', bn: 'যাতায়াত', amount: 300, dir: 'out' },
  { id: 'power', icon: 'bolt', en: 'Electricity', bn: 'বিদ্যুৎ', amount: 1_850, dir: 'out' },
  { id: 'wages', icon: 'wage', en: 'Wages', bn: 'মজুরি', amount: 12_000, dir: 'out' },
  { id: 'tea', icon: 'cup', en: 'Tea & snacks', bn: 'চা-নাস্তা', amount: 250, dir: 'out' },
] as const;

const KIND_ICON: Record<string, string> = { Paid: 'send', Received: 'coins', 'Bill to pay': 'clock' };

const MODES: { id: Mode; icon: string; en: string; bn: string }[] = [
  { id: 'voice', icon: 'mic', en: 'Voice note', bn: 'ভয়েস নোট' },
  { id: 'photo', icon: 'camera', en: 'Bill photo', bn: 'বিলের ছবি' },
  { id: 'khata', icon: 'edit', en: 'Khata page', bn: 'খাতার পাতা' },
  { id: 'sms', icon: 'sms', en: 'Payment SMS', bn: 'পেমেন্ট SMS' },
  { id: 'wallet', icon: 'copy', en: 'Paste a message', bn: 'বার্তা পেস্ট' },
  { id: 'statement', icon: 'download', en: 'Statement', bn: 'স্টেটমেন্ট' },
];

// A scripted walk-through of the planned capture flows. Nothing is recorded or sent anywhere.
export function AddRecords() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [mode, setMode] = useState<Mode>('voice');
  const [onDevice, setOnDevice] = useState(true);
  const [stage, setStage] = useState<Stage>('idle');
  const [seconds, setSeconds] = useState(0);
  const [items, setItems] = useState(sampleDrafts.map((d) => ({ ...d, on: true })));
  const [quick, setQuick] = useState<(typeof QUICK)[number] | null>(null);
  const [quickStage, setQuickStage] = useState<'listening' | 'done'>('listening');

  useEffect(() => {
    if (stage !== 'recording') return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    const stop = setTimeout(() => setStage('transcript'), 4200);
    return () => { clearInterval(id); clearTimeout(stop); };
  }, [stage]);
  useEffect(() => {
    if (stage !== 'tearing') return;
    const id = setTimeout(() => setStage('saved'), 850);
    return () => clearTimeout(id);
  }, [stage]);
  useEffect(() => {
    if (!quick) return;
    setQuickStage('listening');
    const id = setTimeout(() => setQuickStage('done'), 1600);
    return () => clearTimeout(id);
  }, [quick]);

  const chosen = items.filter((i) => i.on);
  const spend = chosen.reduce((s, i) => s + (i.kind === 'Received' ? 0 : i.amount), 0);

  return (
    <div className="page">
      <section className="block">
        <div className="block-h">
          <h2><Icon name="spark" /> {bn ? 'ছবিতে চাপুন, টাকার পরিমাণ বলুন' : 'Tap a picture, say the amount'}</h2>
          <Listen text={{ en: 'Tap a picture, then say how much. For example, tap the shop for rent, and say five thousand.', bn: 'একটি ছবিতে চাপুন, তারপর টাকার পরিমাণ বলুন। যেমন, ভাড়ার জন্য দোকানের ছবিতে চাপুন আর বলুন পাঁচ হাজার।' }} />
        </div>
        <div className="quick">
          {QUICK.map((q) => (
            <button key={q.id} className={`qtile ${q.dir}`} aria-pressed={quick?.id === q.id} onClick={() => setQuick(q)}>
              <span className="qi"><Icon name={q.icon} size={28} /></span>{bn ? q.bn : q.en}
            </button>
          ))}
        </div>
        <div className="slip-slot">{quick && (
          <div key={quick.id}>
            <div className="memo-slip" aria-live="polite">
              <div className="row" style={{ justifyContent: 'space-between' }}><span className="muted small">{bn ? 'আজ' : 'Today'} · {fmtDate(dayDate(0), lang, { day: 'numeric', month: 'short' })}</span></div>
              <div className="row" style={{ marginTop: 10 }}><Icon name={quick.icon} size={26} /><b style={{ fontSize: 20 }}>{bn ? quick.bn : quick.en}</b></div>
              {quickStage === 'listening'
                ? <div className="row" style={{ marginTop: 10 }}><span className="voicewave" style={{ height: 34 }}>{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</span><span className="muted">{bn ? 'শুনছি…' : 'Listening…'}</span></div>
                : <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
                    <span className={`slip-amt${quick.dir === 'in' ? ' pos' : ''}`}>{quick.dir === 'in' ? '+' : '−'}{taka(quick.amount, lang)}</span>
                    <Stamp kind="saved" land />
                  </div>}
            </div>
          </div>
        )}</div>
      </section>

      <div className="xt-capbar">
        <div className="seg xt-scroll" role="group" aria-label={bn ? 'হিসাব যোগের উপায়' : 'Ways to add records'}>
          {MODES.map((m) => (
            <button key={m.id} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}><Ico name={m.icon} size={18} /> {bn ? m.bn : m.en}</button>
          ))}
        </div>
        <span className="xt-pill" role="status"><Ico name="phone" size={16} /> {bn ? 'এই ফোনে রাখা · অনলাইনে এলে সিঙ্ক হবে' : 'Saved on this phone · will sync when online'}</span>
      </div>

      {mode === 'voice' && (
        <section className="block" aria-live="polite">
          {stage === 'idle' && (
            <div className="rec">
              <button className="mic" onClick={() => { setSeconds(0); setStage('recording'); }} aria-label={bn ? 'নমুনা রেকর্ডিং শুরু করুন' : 'Start the sample recording'}><Icon name="mic" size={40} /></button>
              <h2>{bn ? 'পুরো সপ্তাহের হিসাব একবারে বলুন' : 'Say a whole week of spending in one go'}</h2>
              <p className="muted">{bn ? 'বাংলা, বাংলিশ বা ইংরেজিতে। এই প্রোটোটাইপ একটি নমুনা নোট চালায়।' : 'In Bangla, Banglish or English. This prototype plays a sample note.'}</p>
              <div className="xt-voice-opt">
                <Icon name="lock" size={16} />
                <span>{bn ? 'ফোনেই ভয়েস পড়া (অডিও ফোনের বাইরে যায় না)' : 'On-device voice (audio never leaves the phone)'}</span>
                <Switch on={onDevice} onChange={setOnDevice} label={bn ? 'ফোনেই ভয়েস পড়া' : 'On-device voice'} />
              </div>
            </div>
          )}
          {stage === 'recording' && (
            <div className="rec">
              <button className="mic live" onClick={() => setStage('transcript')} aria-label={bn ? 'রেকর্ডিং থামান' : 'Stop recording'}><Icon name="stop" size={36} /></button>
              <div className="voicewave">{Array.from({ length: 30 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</div>
              <h2 className="num">{digits(`0:0${seconds}`, lang)}</h2>
            </div>
          )}
          {stage === 'transcript' && (
            <>
              <div className="block-h"><h2><Icon name="mic" /> {bn ? 'আপনি যা বললেন' : 'What you said'}</h2><Stamp kind="info" label={bn ? 'দেখে নিন' : 'Check'} /></div>
              <blockquote className="quote">“{transcript}”</blockquote>
              <div className="row"><button className="btn primary" onClick={() => setStage('drafts')}><Icon name="spark" size={18} /> {bn ? 'হিসাব তৈরি করুন' : 'Make records'}</button>
                <button className="btn ghost" onClick={() => setStage('idle')}>{bn ? 'আবার বলুন' : 'Record again'}</button></div>
            </>
          )}
          {(stage === 'drafts' || stage === 'tearing') && (
            <>
              <div className="memo-slip" style={{ maxWidth: 'none' }} >
                <div className="block-h"><h2>{bn ? 'একটি নোট থেকে ৫টি হিসাব' : '5 records from one voice note'}</h2></div>
                <ul className={`drafts${stage === 'tearing' ? ' tearing' : ''}`}>
                  {items.map((d, i) => (
                    <li key={d.id}>
                      <label className={`draft${d.on ? '' : ' off'}`} style={{ '--i': i } as CSSProperties}>
                        <input type="checkbox" checked={d.on} onChange={() => setItems(items.map((x) => x.id === d.id ? { ...x, on: !x.on } : x))} />
                        <span className="ic" style={{ width: 40, height: 40, display: 'grid', placeItems: 'center', color: 'var(--carbon)' }}><Icon name={KIND_ICON[d.kind]} /></span>
                        <span className="lbl"><b>{bn ? d.whoBn : d.who}</b><br /><small>{fmtDate(dayDate(d.dayOff), lang)} · “{d.quote}”</small></span>
                        <span className={`amt num${d.kind === 'Received' ? ' pos' : ''}`}>{d.kind === 'Received' ? '+' : '−'}{taka(d.amount, lang)}</span>
                      </label>
                    </li>
                  ))}
                </ul>
                <div className="row" style={{ justifyContent: 'space-between', marginTop: 14 }}>
                  <span>{digits(chosen.length, lang)} {bn ? 'টি বাছাই' : 'selected'} · {bn ? 'খরচ' : 'spending'} <b className="num">{taka(spend, lang)}</b></span>
                  <button className="btn primary" disabled={!chosen.length || stage === 'tearing'} onClick={() => setStage('tearing')}><Icon name="tear" size={18} /> {bn ? `${digits(chosen.length, lang)}টি হিসাব রাখুন` : `Save ${chosen.length} records`}</button>
                </div>
              </div>
            </>
          )}
          {stage === 'saved' && (
            <div className="rec">
              <Stamp kind="saved" big land label={bn ? `${digits(chosen.length, lang)}টি সংরক্ষিত` : `${chosen.length} saved`} />
              <p className="muted">{bn ? 'আপনার ব্যালেন্স ও ৩০ দিনের পূর্বাভাস সঙ্গে সঙ্গে বদলে যায়। (প্রোটোটাইপ: কিছু সংরক্ষণ হয় না।)' : 'Your balance and 30-day forecast update at once. (Prototype: nothing is stored.)'}</p>
              <div className="row"><a className="btn primary" href="#/app/today">{bn ? 'আজকের ক্যাশ দেখুন' : 'See today'}</a><button className="btn ghost" onClick={() => { setItems(sampleDrafts.map((d) => ({ ...d, on: true }))); setStage('idle'); }}>{bn ? 'আবার চেষ্টা করুন' : 'Try again'}</button></div>
            </div>
          )}
        </section>
      )}

      {mode === 'photo' && (
        <section className="photo">
          <div className="bill" aria-label="Sample paper bill">
            <b>KARIM TEXTILE MILLS</b><small>Narayanganj</small>
            <div className="bl"><span>Cotton twill 1,200 m × 300</span><span>3,60,000</span></div>
            <div className="bl"><span>Dyeing charge</span><span>60,000</span></div>
            <div className="bl total"><span>TOTAL (BDT)</span><span>4,20,000</span></div>
            <small>Bill KTM-2291 · Due 4 Dec 2026</small>
          </div>
          <div className="block">
            <div className="block-h"><h2><Icon name="camera" /> {bn ? 'ছবি থেকে পড়া হয়েছে' : 'Read from the photo'}</h2><Stamp kind="due" label={bn ? 'দিতে হবে' : 'To pay'} /></div>
            <dl className="fields">
              <dt>{bn ? 'ধরন' : 'Type'}</dt><dd>{bn ? 'পরিশোধযোগ্য বিল' : 'Bill to pay'}</dd>
              <dt>{bn ? 'সরবরাহকারী' : 'Supplier'}</dt><dd>{bn ? 'করিম টেক্সটাইল মিলস' : 'Karim Textile Mills'}</dd>
              <dt>{bn ? 'পরিমাণ' : 'Amount'}</dt><dd className="num">{taka(420_000, lang)}</dd>
              <dt>{bn ? 'বিল নং' : 'Bill no.'}</dt><dd className="num">KTM-2291</dd>
              <dt>{bn ? 'শেষ তারিখ' : 'Due date'}</dt><dd>{fmtDate(dayDate(6), lang, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</dd>
            </dl>
            <p className="row muted small"><Icon name="check" size={16} /> {bn ? 'লাইনগুলোর যোগফল মোটের সাথে মেলে' : 'Line items add up to the total'}</p>
            <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={() => sampleOnly(bn, 'saved')}><Icon name="check" size={18} /> {bn ? 'হিসাবে যোগ করুন' : 'Add to my records'}</button>
          </div>
        </section>
      )}

      {mode === 'sms' && (
        <section className="block">
          <div className="block-h"><h2><Icon name="sms" /> {bn ? 'পেমেন্ট SMS' : 'Payment SMS inbox'}</h2><span className="muted small">{bn ? 'আপনার অ্যান্ড্রয়েড ফোন থেকে' : 'Forwarded from your Android phone'}</span></div>
          <ul className="sms">
            {smsFeed.map((m) => (
              <li key={m.id} className={m.state}>
                <span className="src">{m.from}</span>
                <p>{m.text}</p>
                {m.state === 'match' && <div className="row"><Stamp kind="paid" label={bn ? 'রহিমের বাকি মিলেছে' : "Matches Rahim's due"} tilt={-2} /><button className="btn primary sm" onClick={() => sampleOnly(bn, 'saved')}>{bn ? 'রাখুন' : 'Save'}</button><button className="btn ghost sm" onClick={() => toast(bn ? 'শুধু নমুনা: বার্তাটি বাদ দেওয়া হলো' : 'Sample only: message skipped')}>{bn ? 'বাদ দিন' : 'Skip'}</button></div>}
                {m.state === 'draft' && <div className="row"><span className="num">{taka(m.amount, lang)}</span><button className="btn primary sm" onClick={() => sampleOnly(bn, 'saved')}>{bn ? 'রাখুন' : 'Save'}</button><button className="btn ghost sm" onClick={() => toast(bn ? 'শুধু নমুনা: বার্তাটি বাদ দেওয়া হলো' : 'Sample only: message skipped')}>{bn ? 'বাদ দিন' : 'Skip'}</button></div>}
                {m.state === 'dropped' && <span className="row small"><Icon name="lock" size={16} /> {bn ? 'OTP বার্তা বাদ দেওয়া হয়েছে · কখনো রাখা হয় না' : 'OTP message dropped · never stored'}</span>}
              </li>
            ))}
            <li className="xt-sms-fake">
              <span className="src">{fakeSms.from}</span>
              <p>{fakeSms.text}</p>
              <div className="row"><Stamp kind="trap" label={bn ? 'সম্ভাব্য ভুয়া পেমেন্ট' : 'Possible fake payment'} tilt={-2} /></div>
              <ul className="xt-why">
                <li><Icon name="x" size={14} strokeWidth={2.6} /> {bn ? 'প্রেরক বিকাশ নয়: আসল বিকাশ বার্তা আসে “bKash” নাম থেকে' : 'Sender is not bKash: real bKash messages come from “bKash”'}</li>
                <li><Icon name="x" size={14} strokeWidth={2.6} /> {bn ? 'টাকা “ফেরত পাঠাতে” বলছে: প্রতারণার সাধারণ কৌশল' : 'Asks you to “send it back”: a common trick'}</li>
              </ul>
              <div className="row">
                <button className="btn danger sm" onClick={() => toast(bn ? 'শুধু নমুনা: নম্বর ব্লক হয়নি' : 'Sample only: the number was not blocked')}><Icon name="lock" size={15} /> {bn ? 'নম্বর ব্লক করুন' : 'Block number'}</button>
                <button className="btn ghost sm" onClick={() => toast(bn ? 'শুধু নমুনা: আগে বিকাশ অ্যাপে ব্যালেন্স দেখে নিন' : 'Sample only: check your balance in the bKash app first')}>{bn ? 'এটি আসল' : 'It is real'}</button>
              </div>
            </li>
          </ul>
        </section>
      )}

      {mode === 'khata' && <Khata />}
      {mode === 'statement' && <Statement />}
      {mode === 'wallet' && <Wallet />}
    </div>
  );
}

/* ---------- Khata page photo: a handwritten notebook page, read line by line ---------- */
function Khata() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(khataLines.map((l) => [l.id, l.sure])));
  const [extra, setExtra] = useState<{ id: string; who: string; amount: number }[]>([]);
  const [adding, setAdding] = useState(false);
  const [who, setWho] = useState('');
  const [amt, setAmt] = useState('');
  const n = khataLines.filter((l) => on[l.id]).length + extra.length;
  const sign = (k: string) => (k === 'in' ? '+' : k === 'out' ? '−' : '');
  const amtNum = Number(latin(amt).replace(/[^\d]/g, ''));
  const add = () => {
    if (!who.trim() || !amtNum) return;
    setExtra((x) => [...x, { id: `x${x.length}`, who: who.trim(), amount: amtNum }]);
    setWho(''); setAmt(''); setAdding(false);
  };
  return (
    <section className="xt-capture">
      <div className="xt-paper" aria-label={bn ? 'নমুনা খাতার পাতা' : 'Sample notebook page'}>
        {khataLines.map((l) => <p key={l.id} className={!l.sure && !on[l.id] ? 'unsure' : on[l.id] ? 'on' : ''}>{l.hand}</p>)}
      </div>
      <div className="block">
        <div className="block-h"><h2><Ico name="edit" /> {bn ? 'লাইন ধরে পড়া হয়েছে' : 'Read line by line'}</h2><span className="muted small">{bn ? 'যেগুলো ঠিক, টিক দিন' : 'Tick the lines that are right'}</span></div>
        <div>
          {khataLines.map((l, i) => (
            <label key={l.id} className={`xt-pick${on[l.id] ? '' : ' off'}`}>
              <input type="checkbox" checked={!!on[l.id]} onChange={() => setOn((x) => ({ ...x, [l.id]: !x[l.id] }))} />
              <span className="xt-txt"><b>{bn ? l.whoBn : l.who}</b><small>{bn ? `লাইন ${digits(i + 1, lang)}` : `Line ${i + 1}`} · {l.kind === 'due' ? (bn ? 'গ্রাহকের বাকি' : 'customer due') : l.kind === 'in' ? (bn ? 'আয়' : 'money in') : (bn ? 'খরচ' : 'money out')}</small></span>
              <span className={`amt${l.kind === 'in' ? ' pos' : ''}`}>{sign(l.kind)}{taka(l.amount, lang)}</span>
              {!l.sure && <span className="xt-tag"><Stamp kind="watch" label={bn ? 'দেখে নিন' : 'Check this'} tilt={-2} /></span>}
            </label>
          ))}
          {extra.map((x) => (
            <div key={x.id} className="xt-pick" style={{ cursor: 'default' }}>
              <span className="pos"><Icon name="check" size={20} strokeWidth={2.4} /></span>
              <span className="xt-txt"><b>{x.who}</b><small>{bn ? 'আপনি যোগ করেছেন' : 'Added by you'}</small></span>
              <span className="amt">−{taka(x.amount, lang)}</span>
            </div>
          ))}
        </div>
        {adding
          ? (
            <div className="xt-addline">
              <input className="xt-in" value={who} onChange={(e) => setWho(e.target.value)} placeholder={bn ? 'কী বা কে' : 'What or who'} aria-label={bn ? 'কী বা কে' : 'What or who'} autoFocus />
              <input className="xt-in" value={amt} onChange={(e) => setAmt(e.target.value)} inputMode="numeric" placeholder={bn ? 'টাকা' : 'Amount'} aria-label={bn ? 'টাকা' : 'Amount'} />
              <button className="btn primary sm" onClick={add} disabled={!who.trim() || !amtNum}><Icon name="add" size={15} /> {bn ? 'যোগ' : 'Add'}</button>
            </div>
          )
          : <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => setAdding(true)}><Icon name="add" size={15} /> {bn ? 'বাদ পড়া লাইন যোগ করুন' : 'Add a missed line'}</button>}
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="muted small">{bn ? 'ছবি এই ফোনেই পড়া হয়' : 'The photo is read on this phone'}</span>
          <button className="btn primary" disabled={!n} onClick={() => sampleOnly(bn, 'saved')}><Icon name="check" size={18} /> {bn ? `${digits(n, lang)}টি হিসাব যোগ করুন` : `Add ${n} records`}</button>
        </div>
      </div>
    </section>
  );
}

/* ---------- Statement import: CSV / XLSX / PDF → preview with matches ---------- */
function Statement() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [kind, setKind] = useState<'CSV' | 'XLSX' | 'PDF' | null>(null);
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(statementRows.map((r) => [r.id, true])));
  const n = statementRows.filter((r) => on[r.id]).length;
  const matched = statementRows.filter((r) => r.match).length;
  return (
    <section className="block">
      <div className="block-h"><h2><Ico name="download" /> {bn ? 'ব্যাংক স্টেটমেন্ট আনুন' : 'Import a bank statement'}</h2><span className="muted small">{bn ? 'ফাইল ফোনেই পড়া হয়' : 'The file is read on this phone'}</span></div>
      <div className="xt-files" role="group" aria-label={bn ? 'ফাইলের ধরন' : 'File type'}>
        {(['CSV', 'XLSX', 'PDF'] as const).map((k) => (
          <button key={k} className="fx-chip" aria-pressed={kind === k} onClick={() => { setKind(k); toast(bn ? 'শুধু নমুনা: কোনো ফাইল খোলা হয়নি, নমুনা স্টেটমেন্ট দেখানো হচ্ছে' : 'Sample only: no file was opened; showing a sample statement'); }}>
            <Ico name="receipt" size={16} /> {k}
          </button>
        ))}
      </div>
      {!kind
        ? <p className="xt-note"><Icon name="spark" size={16} /> {bn ? 'ফাইলের ধরন বাছুন। কোন জমা কোন গ্রাহকের বাকি শোধ করে, তা মিলিয়ে দেখানো হবে।' : 'Pick a file type. Credits that pay a customer’s due are matched for you.'}</p>
        : (
          <>
            <table className="tbl xt-stmt">
              <thead><tr><th><span className="sr">{bn ? 'বাছাই' : 'Pick'}</span></th><th>{bn ? 'তারিখ' : 'Date'}</th><th>{bn ? 'বিবরণ' : 'Description'}</th><th className="num">{bn ? 'টাকা' : 'Amount'}</th><th>{bn ? 'মিল' : 'Match'}</th></tr></thead>
              <tbody>
                {statementRows.map((r) => (
                  <tr key={r.id} className={on[r.id] ? '' : 'off'}>
                    <td className="c"><input type="checkbox" checked={!!on[r.id]} onChange={() => setOn((x) => ({ ...x, [r.id]: !x[r.id] }))} aria-label={r.desc} /></td>
                    <td className="d">{fmtDate(dayDate(r.dayOff), lang, { day: 'numeric', month: 'short' })}</td>
                    <td className="desc">{r.desc}</td>
                    <td className={`num mono${r.amount > 0 ? ' pos' : ''}`}>{r.amount > 0 ? '+' : ''}{taka(r.amount, lang)}</td>
                    <td className="m">{r.match ? <Stamp kind="paid" label={bn ? r.matchBn : r.match} tilt={-1} /> : null}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="muted small">{bn ? `${kind} · ${digits(statementRows.length, lang)}টি সারি · ${digits(matched, lang)}টি বাকির সাথে মিলেছে` : `${kind} · ${statementRows.length} rows · ${matched} match a customer due`}</span>
              <button className="btn primary" disabled={!n} onClick={() => sampleOnly(bn, 'saved')}><Icon name="check" size={18} /> {bn ? `${digits(n, lang)}টি সারি আনুন` : `Import ${n} rows`}</button>
            </div>
          </>
        )}
    </section>
  );
}

/* ---------- Paste a wallet message: read amount, sender, reference ---------- */
function readWallet(t: string) {
  const amt = t.match(/(?:Tk|BDT|৳)\s*([\d,]+(?:\.\d+)?)/i);
  const from = t.match(/from\s+([0-9X+-]{6,})/i);
  const ref = t.match(/Ref\s+([A-Za-z0-9]+)/i);
  const trx = t.match(/Trx\s?ID\s*:?\s*([A-Z0-9]+)/i);
  const amount = amt ? Math.round(Number(amt[1].replace(/,/g, ''))) : 0;
  return { amount, received: /received|cash in/i.test(t), from: from?.[1] ?? '', ref: ref?.[1] ?? '', trx: trx?.[1] ?? '' };
}

function Wallet() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [text, setText] = useState(walletSample);
  const w = readWallet(text);
  const due = customers.find((c) => c.due === w.amount || (!!w.ref && c.name.toUpperCase().startsWith(w.ref.toUpperCase())));
  return (
    <section className="xt-grid2">
      <div className="block">
        <div className="block-h"><h2><Ico name="copy" /> {bn ? 'ওয়ালেটের বার্তা পেস্ট করুন' : 'Paste a wallet message'}</h2><span className="muted small">bKash · Nagad · Rocket</span></div>
        <label className="xt-field"><span>{bn ? 'বার্তা' : 'Message'}</span>
          <textarea className="xt-in" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </label>
        <div className="row">
          <button className="btn ghost sm" onClick={() => setText(walletSample)}>{bn ? 'নমুনা বার্তা' : 'Sample message'}</button>
          <button className="btn ghost sm" onClick={() => setText('')}>{bn ? 'মুছুন' : 'Clear'}</button>
        </div>
      </div>
      <div className="block" aria-live="polite">
        <div className="block-h"><h2><Icon name="spark" /> {bn ? 'যা পড়া হলো' : 'What we read'}</h2></div>
        {w.amount
          ? (
            <>
              <dl className="fields">
                <dt>{bn ? 'ধরন' : 'Type'}</dt><dd>{w.received ? (bn ? 'টাকা এসেছে' : 'Money in') : (bn ? 'টাকা গেছে' : 'Money out')}</dd>
                <dt>{bn ? 'পরিমাণ' : 'Amount'}</dt><dd className={`num${w.received ? ' pos' : ''}`}>{taka(w.amount, lang)}</dd>
                <dt>{bn ? 'প্রেরক' : 'From'}</dt><dd className="num">{w.from || '—'}</dd>
                <dt>{bn ? 'রেফারেন্স' : 'Reference'}</dt><dd className="num">{w.ref || '—'}</dd>
                <dt>{bn ? 'লেনদেন নং' : 'Trx ID'}</dt><dd className="num">{w.trx || '—'}</dd>
              </dl>
              {due && w.received && <div className="row"><Stamp kind="paid" land label={bn ? `${due.nameBn}-এর বাকির সাথে মিলেছে` : `Matches ${due.name} due`} /></div>}
              <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={() => sampleOnly(bn, 'saved')}><Icon name="check" size={18} /> {bn ? 'রাখুন' : 'Save'}</button>
            </>
          )
          : <p className="xt-note"><Icon name="alert" size={16} /> {bn ? 'কোনো টাকার পরিমাণ পাওয়া যায়নি। পুরো বার্তাটি পেস্ট করুন।' : 'No amount found. Paste the whole message.'}</p>}
      </div>
    </section>
  );
}
