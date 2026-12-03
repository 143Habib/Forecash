import { useEffect, useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { Listen, Stamp } from '../components/Memo';
import { NotePad } from '../components/Simple';
import { live } from '../live';
import { Action, Picto, Row, SectionHead, Sheet, useWide } from '../components/Kit';
import { sampleOnly, toast } from '../components/Toast';
import { Ico, Switch, latin } from '../components/FxBits';
import { customers, dayDate, drafts as sampleDrafts, fakeSms, khataLines, smsFeed, statementRows, transcript, walletSample } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';

type Way = 'photo' | 'sms' | 'khata' | 'statement' | 'wallet';

type Stage = 'idle' | 'recording' | 'transcript' | 'drafts' | 'tearing' | 'saved';

// Picture tiles for owners who do not read: tap a picture, then tap taka notes to make the amount.
const KEPT_ICON: Record<string, string> = { sale: 'coins', rent: 'shop', transport: 'truck', power: 'bolt', wages: 'wage', tea: 'cup' };
const QUICK = [
  { id: 'sale', en: 'Sale', bn: 'বিক্রি', dir: 'in' },
  { id: 'rent', en: 'Rent', bn: 'ভাড়া', dir: 'out' },
  { id: 'transport', en: 'Transport', bn: 'যাতায়াত', dir: 'out' },
  { id: 'power', en: 'Electricity', bn: 'বিদ্যুৎ', dir: 'out' },
  { id: 'wages', en: 'Wages', bn: 'মজুরি', dir: 'out' },
  { id: 'tea', en: 'Tea & snacks', bn: 'চা-নাস্তা', dir: 'out' },
] as const;

const KIND_ICON: Record<string, string> = { Paid: 'send', Received: 'coins', 'Bill to pay': 'clock' };

const WAYS: { id: Way; icon: string; en: string; bn: string; note: string; noteBn: string }[] = [
  { id: 'photo', icon: 'camera', en: 'Bill photo', bn: 'বিলের ছবি', note: 'Read from the photo', noteBn: 'ছবি থেকে পড়া হয়েছে' },
  { id: 'khata', icon: 'edit', en: 'Khata page', bn: 'খাতার পাতা', note: 'Tick the lines that are right', noteBn: 'যেগুলো ঠিক, টিক দিন' },
  { id: 'sms', icon: 'sms', en: 'Payment SMS', bn: 'পেমেন্ট SMS', note: 'Forwarded from your Android phone', noteBn: 'আপনার অ্যান্ড্রয়েড ফোন থেকে' },
  { id: 'wallet', icon: 'copy', en: 'Paste a message', bn: 'বার্তা পেস্ট', note: 'bKash · Nagad · Rocket', noteBn: 'bKash · Nagad · Rocket' },
  { id: 'statement', icon: 'download', en: 'Bank statement', bn: 'ব্যাংক স্টেটমেন্ট', note: 'The file is read on this phone', noteBn: 'ফাইল ফোনেই পড়া হয়' },
];

// A scripted walk-through of the planned capture flows. Nothing is recorded or sent anywhere.
export function AddRecords() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const wide = useWide();
  const [quick, setQuick] = useState<(typeof QUICK)[number] | null>(null);
  const [round, setRound] = useState(0);
  const [way, setWay] = useState<Way>('photo');
  const [wayOpen, setWayOpen] = useState(false);
  const tile = quick ?? (wide ? QUICK[0] : null); // a wide screen has room to keep the notes out
  const w = WAYS.find((x) => x.id === way)!;
  const keep = (q: (typeof QUICK)[number]) => (sum: number) => live.add({ icon: KEPT_ICON[q.id], en: q.en, bn: q.bn, amount: q.dir === 'in' ? sum : -sum, kind: q.dir === 'in' ? 'sale' : 'cost' });

  return (
    <div className="page cols add">
      <section className="sec col-a">
        <SectionHead title={bn ? 'ছবিতে চাপুন, তারপর নোট' : 'Tap a picture, then the notes'}>
          <Listen text={{ en: 'Tap a picture. Then tap the taka notes until the amount is right, and press keep.', bn: 'একটি ছবিতে চাপুন। তারপর যত টাকা, ততগুলো নোটে চাপুন। শেষে রাখুন বোতামে চাপুন।' }} />
        </SectionHead>
        <div className="quick" data-tour="add">
          {QUICK.map((q) => (
            <button key={q.id} className={`qtile ${q.dir}`} aria-pressed={tile?.id === q.id} onClick={() => { setQuick(q); setRound((r) => r + 1); }}>
              <Picto name={q.id} />{bn ? q.bn : q.en}
            </button>
          ))}
        </div>
        {wide && tile && <NotePad key={tile.id + round} icon={tile.id} name={bn ? tile.bn : tile.en} dir={tile.dir} onKeep={keep(tile)} onClose={() => setRound((r) => r + 1)} />}
      </section>

      <div className="col-b">
        <Voice />
        <section className="sec">
          <SectionHead title={bn ? 'ছবি, SMS বা খাতা থেকে' : 'From a photo, SMS or notebook'} />
          <ul className="rows plate ways">
            {WAYS.map((x) => <Row key={x.id} icon={x.icon} title={bn ? x.bn : x.en} onClick={() => { setWay(x.id); setWayOpen(true); }} />)}
          </ul>
        </section>
        <p className="note"><Ico name="phone" size={16} /> {bn ? 'এই ফোনে রাখা · অনলাইনে এলে সিঙ্ক হবে' : 'Saved on this phone · will sync when online'}</p>
      </div>

      {!wide && (
        <Sheet open={!!quick} onClose={() => setQuick(null)} title={quick ? (bn ? quick.bn : quick.en) : ''}>
          {quick && <NotePad key={quick.id} icon={quick.id} name={quick.dir === 'in' ? (bn ? 'টাকা এসেছে' : 'Money in') : (bn ? 'টাকা গেছে' : 'Money out')} dir={quick.dir} onKeep={keep(quick)} onClose={() => setQuick(null)} />}
        </Sheet>
      )}

      <Sheet open={wayOpen} onClose={() => setWayOpen(false)} size="lg" title={bn ? w.bn : w.en} note={bn ? w.noteBn : w.note}>
        {way === 'photo' && <Photo />}
        {way === 'sms' && <SmsInbox />}
        {way === 'khata' && <Khata />}
        {way === 'statement' && <Statement />}
        {way === 'wallet' && <Wallet />}
      </Sheet>
    </div>
  );
}

/* ---------- Voice note: speak, check the words, keep the records ---------- */
function Voice() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [onDevice, setOnDevice] = useState(true);
  const [stage, setStage] = useState<Stage>('idle');
  const [seconds, setSeconds] = useState(0);
  const [items, setItems] = useState(sampleDrafts.map((d) => ({ ...d, on: true })));

  useEffect(() => {
    if (stage !== 'recording') return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    const stop = setTimeout(() => setStage('transcript'), 4200);
    return () => { clearInterval(id); clearTimeout(stop); };
  }, [stage]);
  useEffect(() => {
    if (stage !== 'tearing') return;
    const id = setTimeout(() => setStage('saved'), 520);
    return () => clearTimeout(id);
  }, [stage]);
  const chosen = items.filter((i) => i.on);
  const spend = chosen.reduce((s, i) => s + (i.kind === 'Received' ? 0 : i.amount), 0);

  return (
    <section className={`plate voice is-${stage}`} aria-live="polite">
      {stage === 'idle' && (
        <>
          <div className="voice-go">
            <button className="mic" onClick={() => { setSeconds(0); setStage('recording'); }} aria-label={bn ? 'নমুনা রেকর্ডিং শুরু করুন' : 'Start the sample recording'}><Icon name="mic" size={34} strokeWidth={2} /></button>
            <div>
              <h2>{bn ? 'পুরো সপ্তাহের হিসাব একবারে বলুন' : 'Say a whole week of spending in one go'}</h2>
              <p>{bn ? 'বাংলা, বাংলিশ বা ইংরেজিতে। এই প্রোটোটাইপ একটি নমুনা নোট চালায়।' : 'In Bangla, Banglish or English. This prototype plays a sample note.'}</p>
            </div>
          </div>
          <div className="voice-opt">
            <span>{bn ? 'ফোনেই ভয়েস পড়া (অডিও ফোনের বাইরে যায় না)' : 'On-device voice (audio never leaves the phone)'}</span>
            <Switch on={onDevice} onChange={setOnDevice} label={bn ? 'ফোনেই ভয়েস পড়া' : 'On-device voice'} />
          </div>
        </>
      )}
      {stage === 'recording' && (
        <div className="voice-go">
          <button className="mic live" onClick={() => setStage('transcript')} aria-label={bn ? 'রেকর্ডিং থামান' : 'Stop recording'}><Icon name="stop" size={32} /></button>
          <div className="voicewave" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ '--i': i, '--a': 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) } as CSSProperties} />)}</div>
          <b className="voice-time">{digits(`0:0${seconds}`, lang)}</b>
        </div>
      )}
      {stage === 'transcript' && (
        <>
          <SectionHead title={bn ? 'আপনি যা বললেন' : 'What you said'} note={bn ? 'দেখে নিন' : 'Check it'} />
          <blockquote className="quote">{transcript}</blockquote>
          <div className="act-row">
            <Action icon="check" onClick={() => setStage('drafts')}>{bn ? 'হিসাব তৈরি করুন' : 'Make records'}</Action>
            <Action tone="quiet" onClick={() => setStage('idle')}>{bn ? 'আবার বলুন' : 'Record again'}</Action>
          </div>
        </>
      )}
      {(stage === 'drafts' || stage === 'tearing') && (
        <>
          <SectionHead title={bn ? 'একটি নোট থেকে ৫টি হিসাব' : '5 records from one voice note'} />
          <ul className={`rows drafts${stage === 'tearing' ? ' tearing' : ''}`}>
            {items.map((d, i) => (
              <li key={d.id} className={`row-item${d.on ? '' : ' is-off'}`} style={{ '--i': i } as CSSProperties}>
                <label className="row-in pick">
                  <input type="checkbox" checked={d.on} onChange={() => setItems(items.map((x) => x.id === d.id ? { ...x, on: !x.on } : x))} />
                  <span className="row-txt"><b><Icon name={KIND_ICON[d.kind]} size={17} /> {bn ? d.whoBn : d.who}</b><small>{fmtDate(dayDate(d.dayOff), lang)} · “{d.quote}”</small></span>
                  <span className={`row-val${d.kind === 'Received' ? ' tone-good' : ''}`}>{d.kind === 'Received' ? '+' : '−'}{taka(d.amount, lang)}</span>
                </label>
              </li>
            ))}
          </ul>
          <div className="act-row between">
            <span className="muted">{digits(chosen.length, lang)} {bn ? 'টি বাছাই' : 'selected'} · {bn ? 'খরচ' : 'spending'} <b>{taka(spend, lang)}</b></span>
            <Action icon="check" disabled={!chosen.length || stage === 'tearing'} onClick={() => setStage('tearing')}>{bn ? `${digits(chosen.length, lang)}টি হিসাব রাখুন` : `Save ${chosen.length} record${chosen.length === 1 ? '' : 's'}`}</Action>
          </div>
        </>
      )}
      {stage === 'saved' && (
        <>
          <div className="done-line"><span className="done-ic"><Icon name="check" size={24} strokeWidth={2.6} /></span>
            <div><h2>{bn ? `${digits(chosen.length, lang)}টি সংরক্ষিত` : `${chosen.length} saved`}</h2>
              <p>{bn ? 'আপনার ব্যালেন্স ও ৩০ দিনের পূর্বাভাস সঙ্গে সঙ্গে বদলে যায়। (প্রোটোটাইপ: কিছু সংরক্ষণ হয় না।)' : 'Your balance and 30-day forecast update at once. (Prototype: nothing is stored.)'}</p></div></div>
          <div className="act-row"><Action href="#/app/today">{bn ? 'আজকের ক্যাশ দেখুন' : 'See today'}</Action>
            <Action tone="quiet" onClick={() => { setItems(sampleDrafts.map((d) => ({ ...d, on: true }))); setStage('idle'); }}>{bn ? 'আবার চেষ্টা করুন' : 'Try again'}</Action></div>
        </>
      )}
    </section>
  );
}

/* ---------- Bill photo: the paper on one side, what was read on the other ---------- */
function Photo() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  return (
    <div className="capture">
      <div className="bill" role="img" aria-label={bn ? 'নমুনা কাগজের বিল: করিম টেক্সটাইল মিলস, ৳৪,২০,০০০' : 'Sample paper bill: Karim Textile Mills, Tk 4,20,000'}>
        <b>KARIM TEXTILE MILLS</b><small>Narayanganj</small>
        <div className="bl"><span>Cotton twill 1,200 m × 300</span><span>3,60,000</span></div>
        <div className="bl"><span>Dyeing charge</span><span>60,000</span></div>
        <div className="bl total"><span>TOTAL (BDT)</span><span>4,20,000</span></div>
        <small>Bill KTM-2291 · Due 4 Dec 2026</small>
      </div>
      <div className="stack">
        <dl className="facts">
          <dt>{bn ? 'ধরন' : 'Type'}</dt><dd>{bn ? 'পরিশোধযোগ্য বিল' : 'Bill to pay'}</dd>
          <dt>{bn ? 'সরবরাহকারী' : 'Supplier'}</dt><dd>{bn ? 'করিম টেক্সটাইল মিলস' : 'Karim Textile Mills'}</dd>
          <dt>{bn ? 'পরিমাণ' : 'Amount'}</dt><dd>{taka(420_000, lang)}</dd>
          <dt>{bn ? 'বিল নং' : 'Bill no.'}</dt><dd>KTM-2291</dd>
          <dt>{bn ? 'শেষ তারিখ' : 'Due date'}</dt><dd>{fmtDate(dayDate(6), lang, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</dd>
        </dl>
        <p className="note ok"><Icon name="check" size={16} strokeWidth={2.4} /> {bn ? 'লাইনগুলোর যোগফল মোটের সাথে মেলে' : 'Line items add up to the total'}</p>
        <div className="sheet-end"><Action icon="check" onClick={() => sampleOnly(bn, 'saved')}>{bn ? 'হিসাবে যোগ করুন' : 'Add to my records'}</Action></div>
      </div>
    </div>
  );
}

/* ---------- Payment SMS: real ones become records, a fake one is caught ---------- */
function SmsInbox() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const skip = () => toast(bn ? 'শুধু নমুনা: বার্তাটি বাদ দেওয়া হলো' : 'Sample only: message skipped');
  return (
    <ul className="sms">
      <li className="fake">
        <div className="sms-top"><b>{fakeSms.from}</b><Stamp kind="trap" label={bn ? 'সম্ভাব্য ভুয়া পেমেন্ট' : 'Possible fake payment'} /></div>
        <p className="sms-text">{fakeSms.text}</p>
        <ul className="why">
          <li><Icon name="x" size={15} strokeWidth={2.6} /> {bn ? 'প্রেরক বিকাশ নয়: আসল বিকাশ বার্তা আসে “bKash” নাম থেকে' : 'Sender is not bKash: real bKash messages come from “bKash”'}</li>
          <li><Icon name="x" size={15} strokeWidth={2.6} /> {bn ? 'টাকা “ফেরত পাঠাতে” বলছে: প্রতারণার সাধারণ কৌশল' : 'Asks you to “send it back”: a common trick'}</li>
        </ul>
        <div className="act-row">
          <Action tone="danger" size="sm" icon="lock" onClick={() => toast(bn ? 'শুধু নমুনা: নম্বর ব্লক হয়নি' : 'Sample only: the number was not blocked')}>{bn ? 'নম্বর ব্লক করুন' : 'Block number'}</Action>
          <Action tone="text" size="sm" onClick={() => toast(bn ? 'শুধু নমুনা: আগে বিকাশ অ্যাপে ব্যালেন্স দেখে নিন' : 'Sample only: check your balance in the bKash app first')}>{bn ? 'এটি আসল' : 'It is real'}</Action>
        </div>
      </li>
      {smsFeed.map((m) => (
        <li key={m.id} className={m.state}>
          <div className="sms-top"><b>{m.from}</b>{m.state === 'match' && <Stamp kind="paid" label={bn ? 'রহিমের বাকি মিলেছে' : "Matches Rahim's due"} />}{m.state === 'draft' && <span className="row-val">{taka(m.amount, lang)}</span>}</div>
          <p className="sms-text">{m.text}</p>
          {m.state === 'dropped'
            ? <p className="note"><Icon name="lock" size={16} /> {bn ? 'OTP বার্তা বাদ দেওয়া হয়েছে · কখনো রাখা হয় না' : 'OTP message dropped · never stored'}</p>
            : <div className="act-row"><Action size="sm" icon="check" onClick={() => sampleOnly(bn, 'saved')}>{bn ? 'রাখুন' : 'Save'}</Action><Action size="sm" tone="text" onClick={skip}>{bn ? 'বাদ দিন' : 'Skip'}</Action></div>}
        </li>
      ))}
    </ul>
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
    <div className="capture">
      <div className="khata" aria-label={bn ? 'নমুনা খাতার পাতা' : 'Sample notebook page'}>
        {khataLines.map((l) => <p key={l.id} className={!l.sure && !on[l.id] ? 'unsure' : on[l.id] ? 'on' : ''}>{l.hand}</p>)}
      </div>
      <div className="stack">
        <ul className="rows">
          {khataLines.map((l, i) => (
            <li key={l.id} className={`row-item${on[l.id] ? '' : ' is-off'}`}>
              <label className="row-in pick">
                <input type="checkbox" checked={!!on[l.id]} onChange={() => setOn((x) => ({ ...x, [l.id]: !x[l.id] }))} />
                <span className="row-txt"><b>{bn ? l.whoBn : l.who}</b><small>{bn ? `লাইন ${digits(i + 1, lang)}` : `Line ${i + 1}`} · {l.kind === 'due' ? (bn ? 'গ্রাহকের বাকি' : 'customer due') : l.kind === 'in' ? (bn ? 'আয়' : 'money in') : (bn ? 'খরচ' : 'money out')}{!l.sure && <> <Stamp kind="watch" label={bn ? 'দেখে নিন' : 'Check this'} /></>}</small></span>
                <span className={`row-val${l.kind === 'in' ? ' tone-good' : ''}`}>{sign(l.kind)}{taka(l.amount, lang)}</span>
              </label>
            </li>
          ))}
          {extra.map((x) => <Row key={x.id} lead={<span className="pos"><Icon name="check" size={20} strokeWidth={2.4} /></span>} title={x.who} sub={bn ? 'আপনি যোগ করেছেন' : 'Added by you'} value={`−${taka(x.amount, lang)}`} />)}
        </ul>
        {adding
          ? (
            <div className="add-line">
              <input className="input" value={who} onChange={(e) => setWho(e.target.value)} placeholder={bn ? 'কী বা কে' : 'What or who'} aria-label={bn ? 'কী বা কে' : 'What or who'} autoFocus />
              <input className="input" value={amt} onChange={(e) => setAmt(e.target.value)} inputMode="numeric" placeholder={bn ? 'টাকা' : 'Amount'} aria-label={bn ? 'টাকা' : 'Amount'} />
              <Action tone="quiet" icon="add" onClick={add} disabled={!who.trim() || !amtNum}>{bn ? 'যোগ' : 'Add'}</Action>
            </div>
          )
          : <Action tone="text" size="sm" icon="add" onClick={() => setAdding(true)}>{bn ? 'বাদ পড়া লাইন যোগ করুন' : 'Add a missed line'}</Action>}
        <div className="sheet-end">
          <span className="muted">{bn ? 'ছবি এই ফোনেই পড়া হয়' : 'The photo is read on this phone'}</span>
          <Action icon="check" disabled={!n} onClick={() => sampleOnly(bn, 'saved')}>{bn ? `${digits(n, lang)}টি হিসাব যোগ করুন` : `Add ${n} record${n === 1 ? '' : 's'}`}</Action>
        </div>
      </div>
    </div>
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
    <div className="stack">
      <div className="chips" role="group" aria-label={bn ? 'ফাইলের ধরন' : 'File type'}>
        {(['CSV', 'XLSX', 'PDF'] as const).map((k) => (
          <button key={k} className="chip" aria-pressed={kind === k} onClick={() => { setKind(k); toast(bn ? 'শুধু নমুনা: কোনো ফাইল খোলা হয়নি, নমুনা স্টেটমেন্ট দেখানো হচ্ছে' : 'Sample only: no file was opened; showing a sample statement'); }}>
            <Ico name="receipt" size={17} /> {k}
          </button>
        ))}
      </div>
      {!kind
        ? <p className="note">{bn ? 'ফাইলের ধরন বাছুন। কোন জমা কোন গ্রাহকের বাকি শোধ করে, তা মিলিয়ে দেখানো হবে।' : 'Pick a file type. Credits that pay a customer’s due are matched for you.'}</p>
        : (
          <>
            <ul className="rows" aria-label={bn ? 'স্টেটমেন্টের সারি' : 'Statement rows'}>
              {statementRows.map((r) => (
                <li key={r.id} className={`row-item${on[r.id] ? '' : ' is-off'}`}>
                  <label className="row-in pick">
                    <input type="checkbox" checked={!!on[r.id]} onChange={() => setOn((x) => ({ ...x, [r.id]: !x[r.id] }))} />
                    <span className="row-txt"><b className="raw">{r.desc}</b><small>{fmtDate(dayDate(r.dayOff), lang, { day: 'numeric', month: 'short' })}{r.match && <> <Stamp kind="paid" label={bn ? r.matchBn : r.match} /></>}</small></span>
                    <span className={`row-val${r.amount > 0 ? ' tone-good' : ''}`}>{r.amount > 0 ? '+' : ''}{taka(r.amount, lang)}</span>
                  </label>
                </li>
              ))}
            </ul>
            <div className="sheet-end">
              <span className="muted">{bn ? `${kind} · ${digits(statementRows.length, lang)}টি সারি · ${digits(matched, lang)}টি বাকির সাথে মিলেছে` : `${kind} · ${statementRows.length} rows · ${matched} match a customer due`}</span>
              <Action icon="check" disabled={!n} onClick={() => sampleOnly(bn, 'saved')}>{bn ? `${digits(n, lang)}টি সারি আনুন` : `Import ${n} row${n === 1 ? '' : 's'}`}</Action>
            </div>
          </>
        )}
    </div>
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
    <div className="capture even">
      <div className="stack">
        <label className="field"><span>{bn ? 'বার্তা' : 'Message'}</span>
          <textarea className="input raw" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </label>
        <div className="act-row">
          <Action tone="quiet" size="sm" onClick={() => setText(walletSample)}>{bn ? 'নমুনা বার্তা' : 'Sample message'}</Action>
          <Action tone="text" size="sm" onClick={() => setText('')}>{bn ? 'মুছুন' : 'Clear'}</Action>
        </div>
      </div>
      <div className="stack" aria-live="polite">
        {w.amount
          ? (
            <>
              <dl className="facts">
                <dt>{bn ? 'ধরন' : 'Type'}</dt><dd>{w.received ? (bn ? 'টাকা এসেছে' : 'Money in') : (bn ? 'টাকা গেছে' : 'Money out')}</dd>
                <dt>{bn ? 'পরিমাণ' : 'Amount'}</dt><dd className={w.received ? 'pos' : ''}>{taka(w.amount, lang)}</dd>
                <dt>{bn ? 'প্রেরক' : 'From'}</dt><dd>{w.from || '—'}</dd>
                <dt>{bn ? 'রেফারেন্স' : 'Reference'}</dt><dd>{w.ref || '—'}</dd>
                <dt>{bn ? 'লেনদেন নং' : 'Trx ID'}</dt><dd>{w.trx || '—'}</dd>
              </dl>
              {due && w.received && <Stamp kind="paid" land label={bn ? `${due.nameBn}-এর বাকির সাথে মিলেছে` : `Matches ${due.name} due`} />}
              <div className="sheet-end"><Action icon="check" onClick={() => sampleOnly(bn, 'saved')}>{bn ? 'রাখুন' : 'Save'}</Action></div>
            </>
          )
          : <p className="note"><Icon name="alert" size={16} /> {bn ? 'কোনো টাকার পরিমাণ পাওয়া যায়নি। পুরো বার্তাটি পেস্ট করুন।' : 'No amount found. Paste the whole message.'}</p>}
      </div>
    </div>
  );
}
