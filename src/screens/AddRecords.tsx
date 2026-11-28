import { useEffect, useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { Listen, Perf, Serial, Stamp } from '../components/Memo';
import { drafts as sampleDrafts, smsFeed, transcript } from '../data';
import { taka, useLang } from '../i18n';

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

// A scripted walk-through of the planned capture flows. Nothing is recorded or sent anywhere.
export function AddRecords() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [mode, setMode] = useState<'voice' | 'photo' | 'sms'>('voice');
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
        {quick && (
          <div key={quick.id}>
            <div className="memo-slip" aria-live="polite">
              <div className="row" style={{ justifyContent: 'space-between' }}><Serial n={29} /><span className="muted small">{bn ? 'আজ' : 'Today'} · 28 Nov</span></div>
              <div className="row" style={{ marginTop: 10 }}><Icon name={quick.icon} size={26} /><b style={{ fontSize: 20 }}>{bn ? quick.bn : quick.en}</b></div>
              {quickStage === 'listening'
                ? <div className="row" style={{ marginTop: 10 }}><span className="voicewave" style={{ height: 34 }}>{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</span><span className="muted">{bn ? 'শুনছি…' : 'Listening…'}</span></div>
                : <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
                    <span className={`slip-amt${quick.dir === 'in' ? ' pos' : ''}`}>{quick.dir === 'in' ? '+' : '−'}{taka(quick.amount, lang)}</span>
                    <Stamp kind="saved" big land tilt={-7} />
                  </div>}
            </div>
            <Perf />
          </div>
        )}
      </section>

      <div className="seg" role="group" aria-label={bn ? 'হিসাব যোগের উপায়' : 'Ways to add records'}>
        <button aria-pressed={mode === 'voice'} onClick={() => setMode('voice')}><Icon name="mic" size={18} /> {bn ? 'ভয়েস নোট' : 'Voice note'}</button>
        <button aria-pressed={mode === 'photo'} onClick={() => setMode('photo')}><Icon name="camera" size={18} /> {bn ? 'বিলের ছবি' : 'Bill photo'}</button>
        <button aria-pressed={mode === 'sms'} onClick={() => setMode('sms')}><Icon name="sms" size={18} /> {bn ? 'পেমেন্ট SMS' : 'Payment SMS'}</button>
      </div>

      {mode === 'voice' && (
        <section className="block" aria-live="polite">
          {stage === 'idle' && (
            <div className="rec">
              <button className="mic" onClick={() => { setSeconds(0); setStage('recording'); }} aria-label={bn ? 'নমুনা রেকর্ডিং শুরু করুন' : 'Start the sample recording'}><Icon name="mic" size={40} /></button>
              <h2>{bn ? 'পুরো সপ্তাহের হিসাব একবারে বলুন' : 'Say a whole week of spending in one go'}</h2>
              <p className="muted">{bn ? 'বাংলা, বাংলিশ বা ইংরেজিতে। এই প্রোটোটাইপ একটি নমুনা নোট চালায়।' : 'In Bangla, Banglish or English. This prototype plays a sample note.'}</p>
            </div>
          )}
          {stage === 'recording' && (
            <div className="rec">
              <button className="mic live" onClick={() => setStage('transcript')} aria-label={bn ? 'রেকর্ডিং থামান' : 'Stop recording'}><Icon name="stop" size={36} /></button>
              <div className="voicewave">{Array.from({ length: 30 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</div>
              <h2 className="num">0:0{seconds}</h2>
            </div>
          )}
          {stage === 'transcript' && (
            <>
              <div className="block-h"><h2><Icon name="mic" /> {bn ? 'আপনি যা বললেন' : 'What you said'}</h2><Stamp kind="info" label={bn ? 'দেখে নিন' : 'Check'} /></div>
              <blockquote className="quote">“{transcript}”</blockquote>
              <div className="row"><button className="btn primary" onClick={() => setStage('drafts')}><Icon name="spark" size={18} /> {bn ? 'মেমো তৈরি করুন' : 'Make memos'}</button>
                <button className="btn ghost" onClick={() => setStage('idle')}>{bn ? 'আবার বলুন' : 'Record again'}</button></div>
            </>
          )}
          {(stage === 'drafts' || stage === 'tearing') && (
            <>
              <div className="memo-slip" style={{ maxWidth: 'none' }} >
                <div className="block-h"><h2>{bn ? 'একটি নোট থেকে ৫টি মেমো' : '5 memos from one voice note'}</h2><Serial n="0029–33" /></div>
                <ul className={`drafts${stage === 'tearing' ? ' tearing' : ''}`}>
                  {items.map((d, i) => (
                    <li key={d.id}>
                      <label className={`draft${d.on ? '' : ' off'}`} style={{ '--i': i } as CSSProperties}>
                        <input type="checkbox" checked={d.on} onChange={() => setItems(items.map((x) => x.id === d.id ? { ...x, on: !x.on } : x))} />
                        <span className="ic" style={{ width: 40, height: 40, display: 'grid', placeItems: 'center', color: 'var(--carbon)' }}><Icon name={KIND_ICON[d.kind]} /></span>
                        <span className="lbl"><b>{d.who}</b><br /><small>{d.day} · “{d.quote}”</small></span>
                        <span className={`amt num${d.kind === 'Received' ? ' pos' : ''}`}>{d.kind === 'Received' ? '+' : '−'}{taka(d.amount, lang)}</span>
                      </label>
                    </li>
                  ))}
                </ul>
                <div className="row" style={{ justifyContent: 'space-between', marginTop: 14 }}>
                  <span>{chosen.length} {bn ? 'টি বাছাই' : 'selected'} · {bn ? 'খরচ' : 'spending'} <b className="num">{taka(spend, lang)}</b></span>
                  <button className="btn primary" disabled={!chosen.length || stage === 'tearing'} onClick={() => setStage('tearing')}><Icon name="tear" size={18} /> {bn ? `${chosen.length}টি মেমো ছিঁড়ে রাখুন` : `Tear off & save ${chosen.length}`}</button>
                </div>
              </div>
              <Perf />
            </>
          )}
          {stage === 'saved' && (
            <div className="rec">
              <Stamp kind="saved" big land label={bn ? `${chosen.length}টি সংরক্ষিত` : `${chosen.length} saved`} tilt={-6} />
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
              <dt>{bn ? 'সরবরাহকারী' : 'Supplier'}</dt><dd>Karim Textile Mills</dd>
              <dt>{bn ? 'পরিমাণ' : 'Amount'}</dt><dd className="num">{taka(420_000, lang)}</dd>
              <dt>{bn ? 'বিল নং' : 'Bill no.'}</dt><dd className="num">KTM-2291</dd>
              <dt>{bn ? 'শেষ তারিখ' : 'Due date'}</dt><dd>Fri 4 Dec 2026</dd>
            </dl>
            <p className="row muted small"><Icon name="check" size={16} /> {bn ? 'লাইনগুলোর যোগফল মোটের সাথে মেলে' : 'Line items add up to the total'}</p>
            <button className="btn primary" style={{ alignSelf: 'flex-start' }}><Icon name="check" size={18} /> {bn ? 'হিসাবে যোগ করুন' : 'Add to my records'}</button>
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
                {m.state === 'match' && <div className="row"><Stamp kind="paid" label={bn ? 'রহিমের বাকি মিলেছে' : "Matches Rahim's due"} tilt={-2} /><button className="btn primary sm">{bn ? 'রাখুন' : 'Save'}</button><button className="btn ghost sm">{bn ? 'বাদ দিন' : 'Skip'}</button></div>}
                {m.state === 'draft' && <div className="row"><span className="num">{taka(m.amount, lang)}</span><button className="btn primary sm">{bn ? 'রাখুন' : 'Save'}</button><button className="btn ghost sm">{bn ? 'বাদ দিন' : 'Skip'}</button></div>}
                {m.state === 'dropped' && <span className="row small"><Icon name="lock" size={16} /> {bn ? 'OTP বার্তা বাদ দেওয়া হয়েছে · কখনো রাখা হয় না' : 'OTP message dropped · never stored'}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
