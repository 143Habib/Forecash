import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { Listen, Stamp } from '../components/Memo';
import { Action, Figure, Row, SectionHead, Seg } from '../components/Kit';
import { Ico, digits, latin, type Bi } from '../components/FxBits';
import { RESERVE, customers } from '../data';
import { cashNow, live, useLive } from '../live';
import { taka, useLang } from '../i18n';

/* "Ask your books": canned answers looked up by keyword from the sample books. No AI, no server. */

type Draft = { amount: number; dir: 'in' | 'out'; quote: string };
type Answer = { text: Bi; sources: Bi[]; draft?: Draft };
type Msg = { id: number; role: 'me'; text: string } | ({ id: number; role: 'bot' } & Answer);

const T = (n: number) => ({ en: taka(n, 'en'), bn: taka(n, 'bn') });

const CHIPS: Bi[] = [
  { en: 'cash kto ase?', bn: 'ক্যাশ কত আছে?' },
  { en: 'Who owes me most?', bn: 'কার কাছে সবচেয়ে বেশি বাকি?' },
  { en: 'Can I pay Karim Textile on Friday?', bn: 'শুক্রবার করিম টেক্সটাইলকে টাকা দিতে পারব?' },
  { en: 'Is the 9% flat loan cheap?', bn: '৯% ফ্ল্যাট ঋণ কি সস্তা?' },
];
const RECORD_EXAMPLE: Bi = { en: 'Aj 2000 taka bikri', bn: 'আজ ২০০০ টাকা বিক্রি' };
const HEARD = ['Karim Textile ke shukrobar taka dite parbo?', 'cash kto ase?', 'Aj 2000 taka bikri'];

const IN_WORDS = /(bikri|bikroy|sale|sold|pelam|paisi|received|বিক্রি|পেলাম|পাইছি)/;
const OUT_WORDS = /(dilam|khoroch|spent|paid|খরচ|দিলাম)/;

function answer(raw: string): Answer {
  const s = latin(raw).toLowerCase();
  const num = s.match(/\d[\d,]*/);

  if (num && (IN_WORDS.test(s) || OUT_WORDS.test(s))) {
    let amount = Number(num[0].replace(/,/g, ''));
    if (amount < 1000 && /(hajar|হাজার|\dk\b)/.test(s)) amount *= 1000;
    const dir = IN_WORDS.test(s) ? 'in' : 'out';
    return {
      text: { en: 'I made a draft record from your words. Check it, then tap Save.', bn: 'আপনার কথা থেকে একটি খসড়া হিসাব বানিয়েছি। দেখে নিয়ে সংরক্ষণ চাপুন।' },
      sources: [],
      draft: { amount, dir, quote: raw },
    };
  }

  if (/(karim|করিম|friday|shukro|শুক্র|fabric|কাপড়)/.test(s)) {
    const after = cashNow() - 5_000 - 420_000;
    return {
      text: {
        en: `Not in full. Paying ${T(420_000).en} on Fri 4 Dec takes your cash to ${T(after).en}, which is ${T(RESERVE - after).en} below your safe limit. Plan A works: collect Dhaka Fashion early, pay Karim Textile in two halves (4 Dec and 24 Dec) and take the bank SME loan. Your lowest cash is then ${T(118_000).en}.`,
        bn: `পুরোটা না। শুক্রবার ৪ ডিসেম্বর ${T(420_000).bn} দিলে ক্যাশ হবে ${T(after).bn}, নিরাপদ সীমার চেয়ে ${T(RESERVE - after).bn} কম। পরিকল্পনা A কাজ করবে: ঢাকা ফ্যাশনের টাকা আগে আদায়, করিম টেক্সটাইলকে দুই ভাগে (৪ ও ২৪ ডিসেম্বর) দেওয়া আর ব্যাংকের এসএমই ঋণ। তখন সবচেয়ে কম ক্যাশ থাকবে ${T(118_000).bn}।`,
      },
      sources: [
        { en: `Karim Textile fabric bill · due Fri 4 Dec · ${T(420_000).en}`, bn: `করিম টেক্সটাইলের কাপড়ের বিল · শুক্র ৪ ডিসে · ${T(420_000).bn}` },
        { en: `Cash count · Sat 28 Nov · ${T(cashNow()).en}`, bn: `ক্যাশ গণনা · শনি ২৮ নভে · ${T(cashNow()).bn}` },
        { en: `Dhaka Fashion due · ${T(80_000).en} · usually 8 days late`, bn: `ঢাকা ফ্যাশনের বাকি · ${T(80_000).bn} · সাধারণত ৮ দিন দেরি` },
      ],
    };
  }

  if (/(owe|baki|বাকি|পাওনা|due|dhaka fashion|nupur)/.test(s)) {
    const total = customers.reduce((n, c) => n + c.due, 0);
    const top = [...customers].sort((a, b) => b.due - a.due)[0];
    return {
      text: {
        en: `${top.name} owes you the most: ${T(top.due).en}, due ${top.dueOn}. In all, customers owe you ${T(total).en}. The one to chase now is Nupur Boutique: ${T(35_000).en}, 12 days late.`,
        bn: `সবচেয়ে বেশি বাকি লোটাস অ্যাপারেলের কাছে: ${T(top.due).bn}, ২৩ ডিসেম্বর দেওয়ার কথা। সব মিলিয়ে গ্রাহকদের কাছে ${T(total).bn} বাকি। এখনই তাগাদা দেওয়ার মতো নুপুর বুটিক: ${T(35_000).bn}, ১২ দিন দেরি।`,
      },
      sources: customers.map((c) => ({ en: `${c.name} · ${T(c.due).en} · due ${c.dueOn}`, bn: `${c.name} · ${T(c.due).bn} · ${c.dueOn}` })),
    };
  }

  if (/(loan|rin|ঋণ|interest|sud|সুদ|flat|ফ্ল্যাট)/.test(s)) {
    return {
      text: {
        en: 'No. The “9% flat” loan really costs about 17.5% a year, because you pay interest on the full amount even while you repay it. The bank SME loan costs 16.6% a year and fits your cash flow better.',
        bn: 'না। “৯% ফ্ল্যাট” ঋণের আসল বার্ষিক খরচ প্রায় ১৭.৫%, কারণ কিস্তি দেওয়ার সময়ও পুরো টাকার উপর সুদ দিতে হয়। ব্যাংকের এসএমই ঋণের খরচ বছরে ১৬.৬%, আর আপনার ক্যাশের সাথে বেশি মানায়।',
      },
      sources: [
        { en: 'Quick NBFI loan offer · “9% flat” · 12 months', bn: 'কুইক এনবিএফআই ঋণ অফার · “৯% ফ্ল্যাট” · ১২ মাস' },
        { en: 'Bank SME loan offer · 13.5% reducing · fee Tk 2,000', bn: 'ব্যাংক এসএমই ঋণ অফার · ১৩.৫% ক্রমহ্রাসমান · ফি ৳২,০০০' },
      ],
    };
  }

  if (/(cash|ক্যাশ|taka|টাকা|koto|kto|কত|নগদ|balance|hand|hate)/.test(s)) {
    return {
      text: {
        en: `You have ${T(cashNow()).en} in hand today. That is ${T(cashNow() - RESERVE).en} above your safe limit of ${T(RESERVE).en}. Careful: the Karim Textile bill on Fri 4 Dec is bigger than all of it.`,
        bn: `আজ হাতে ${T(cashNow()).bn} আছে। এটা আপনার নিরাপদ সীমা ${T(RESERVE).bn}-এর চেয়ে ${T(cashNow() - RESERVE).bn} বেশি। সাবধান: শুক্রবার ৪ ডিসেম্বর করিম টেক্সটাইলের বিল এর চেয়েও বড়।`,
      },
      sources: [
        { en: `Cash count · Sat 28 Nov · ${T(cashNow()).en}`, bn: `ক্যাশ গণনা · শনি ২৮ নভে · ${T(cashNow()).bn}` },
        { en: `Safe limit · Settings · ${T(RESERVE).en}`, bn: `নিরাপদ সীমা · সেটিংস · ${T(RESERVE).bn}` },
        { en: `Karim Textile bill · due Fri 4 Dec · ${T(420_000).en}`, bn: `করিম টেক্সটাইলের বিল · শুক্র ৪ ডিসে · ${T(420_000).bn}` },
      ],
    };
  }

  return {
    text: {
      en: 'This sample only knows a few questions: cash in hand, who owes you, the Karim Textile bill and loans. Try one of the suggestions above.',
      bn: 'এই নমুনা অল্প কয়েকটি প্রশ্ন জানে: হাতে ক্যাশ, কার কাছে বাকি, করিম টেক্সটাইলের বিল আর ঋণ। উপরের যেকোনো প্রশ্ন চেষ্টা করুন।',
    },
    sources: [],
  };
}

const GREETING: Msg = {
  id: 0, role: 'bot', sources: [],
  text: { en: 'Ask about your cash, dues, bills or loans. I answer only from your own records, and show which ones.', bn: 'ক্যাশ, বাকি, বিল বা ঋণ নিয়ে জিজ্ঞেস করুন। আমি শুধু আপনার নিজের হিসাব থেকে উত্তর দিই, আর কোন হিসাব থেকে তা দেখাই।' },
};

export function Assistant() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const pick = (b: Bi) => (bn ? b.bn : b.en);

  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [q, setQ] = useState('');
  const [talk, setTalk] = useState(false);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [draftState, setDraftState] = useState<Record<number, 'saved' | 'gone'>>({});
  const nextId = useRef(1);
  const heardIx = useRef(0);
  const timer = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (msgs.length < 2) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    endRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  }, [msgs.length]);

  const ask = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const me: Msg = { id: nextId.current++, role: 'me', text: t };
    const bot: Msg = { id: nextId.current++, role: 'bot', ...answer(t) };
    setMsgs((m) => [...m, me, bot]);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); ask(q); setQ(''); };

  // Simulated listening: fills in a sample sentence. Nothing is recorded.
  const listen = (into: (s: string) => void) => {
    if (listening) return;
    setListening(true);
    timer.current = window.setTimeout(() => {
      into(HEARD[heardIx.current % HEARD.length]);
      heardIx.current += 1;
      setListening(false);
    }, 1300);
  };

  return (
    <div className="page cols ask">
      <div className="col-a">
        <Figure label={bn ? 'আজ হাতে ক্যাশ' : 'Cash in hand today'} value={useLive().cash}
          say={{ en: 'You have one lakh fifty thousand taka in hand. Ask me about cash, dues, bills or loans, by typing or by voice.', bn: 'আপনার হাতে এক লাখ পঞ্চাশ হাজার টাকা আছে। ক্যাশ, বাকি, বিল বা ঋণ নিয়ে লিখে বা বলে জিজ্ঞেস করুন।' }} />
        <section className="sec">
          <SectionHead title={bn ? 'চেপে জিজ্ঞেস করুন' : 'Tap to ask'} />
          <ul className="rows plate" aria-label={bn ? 'প্রস্তাবিত প্রশ্ন' : 'Suggested questions'}>
            {CHIPS.map((c, k) => <Row key={c.en} icon={['coins', 'users', 'tear', 'bank'][k]} title={pick(c)} onClick={() => ask(pick(c))} />)}
            <Row icon="add" tone="good" title={`“${pick(RECORD_EXAMPLE)}”`} sub={bn ? 'কথাকে হিসাবে বদলান' : 'Turn this into a record'} onClick={() => ask(pick(RECORD_EXAMPLE))} />
          </ul>
        </section>
      </div>

      <section className="col-b talk" aria-labelledby="ask-h">
        <SectionHead id="ask-h" title={bn ? 'কথোপকথন' : 'Conversation'}>
          <Seg small label={bn ? 'কীভাবে জিজ্ঞেস করবেন' : 'How to ask'} value={talk ? 'talk' : 'type'} onChange={(v) => setTalk(v === 'talk')}
            options={[{ id: 'type', label: bn ? 'লিখে' : 'Type' }, { id: 'talk', label: bn ? 'কথা বলে' : 'Talk' }]} />
        </SectionHead>

        <ol className="chat" aria-live="polite" aria-label={bn ? 'কথোপকথন' : 'Conversation'}>
          {msgs.map((m) => m.role === 'me' ? (
            <li key={m.id} className="me"><p>{m.text}</p></li>
          ) : (
            <li key={m.id}>
              <p>{pick(m.text)}</p>
              {m.draft && <DraftCard draft={m.draft} state={draftState[m.id]} set={(x) => { if (x === 'saved') { const k = m.draft!.dir === 'in'; live.add({ icon: k ? 'coins' : 'send', en: k ? 'Sale' : 'Spending', bn: k ? 'বিক্রি' : 'খরচ', amount: k ? m.draft!.amount : -m.draft!.amount, kind: k ? 'sale' : 'cost' }); } setDraftState((d) => ({ ...d, [m.id]: x })); }} />}
              {m.id !== 0 && (
                <div className="chat-tools">
                  <Listen text={m.text} label={false} />
                  {m.sources.length > 0 && (
                    <details className="proof">
                      <summary><Ico name="receipt" size={17} /> {bn ? `উৎস: ${digits(m.sources.length, true)}টি হিসাব` : `From: ${m.sources.length} record${m.sources.length > 1 ? 's' : ''}`}</summary>
                      <ul>{m.sources.map((x, k) => <li key={x.en} style={{ '--i': k } as CSSProperties}>{pick(x)}</li>)}</ul>
                    </details>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
        <div ref={endRef} className="chat-end" />

        {talk ? (
          <div className="ask-bar talking">
            <div className="voice-go">
              <button className={`mic${listening ? ' live' : ''}`} onClick={() => listen(setHeard)} aria-pressed={listening}
                aria-label={listening ? (bn ? 'শুনছি' : 'Listening') : (bn ? 'বলতে চাপুন' : 'Tap and speak')}>
                <Ico name="mic" size={30} strokeWidth={2} />
              </button>
              <label className="field">
                <span aria-live="polite">{listening ? (bn ? 'শুনছি…' : 'Listening…') : heard ? (bn ? 'যা শুনেছি (ঠিক করে নিতে পারেন)' : 'What I heard (you can fix it)') : (bn ? 'চাপুন, তারপর বাংলা বা বাংলিশে বলুন' : 'Tap, then speak in Bangla or Banglish')}</span>
                <textarea className="input" value={heard} onChange={(e) => setHeard(e.target.value)} rows={1} placeholder={bn ? 'এখানে আপনার কথা লেখা হবে' : 'Your words will appear here'} />
              </label>
            </div>
            <Action block icon="send" disabled={!heard.trim()} onClick={() => { ask(heard); setHeard(''); }}>{bn ? 'জিজ্ঞেস করুন' : 'Ask'}</Action>
          </div>
        ) : (
          <form className="ask-bar" onSubmit={submit}>
            <input className="input" value={q} onChange={(e) => setQ(e.target.value)} aria-label={bn ? 'আপনার প্রশ্ন' : 'Your question'}
              placeholder={bn ? 'যেমন: ক্যাশ কত আছে?' : 'e.g. cash kto ase?'} enterKeyHint="send" />
            <button type="button" className={`icon-btn${listening ? ' live' : ''}`} onClick={() => listen(setQ)}
              aria-label={listening ? (bn ? 'শুনছি' : 'Listening') : (bn ? 'বলে জিজ্ঞেস করুন' : 'Ask by voice')}>
              <Ico name="mic" size={22} />
            </button>
            <button type="submit" className="btn primary" disabled={!q.trim()} aria-label={bn ? 'পাঠান' : 'Ask'}><Ico name="send" size={20} /></button>
          </form>
        )}
        <p className="note">{bn ? 'নমুনা উত্তর, নমুনা হিসাব থেকে। কোনো AI বা সার্ভার নেই; কণ্ঠ রেকর্ড বা পাঠানো হয় না।' : 'Sample answers from the sample books. No AI, no server; no voice is recorded or sent.'}</p>
      </section>
    </div>
  );
}

function DraftCard({ draft, state, set }: { draft: Draft; state?: 'saved' | 'gone'; set: (s: 'saved' | 'gone') => void }) {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const isIn = draft.dir === 'in';
  if (state === 'gone') return <p className="note">{bn ? 'খসড়া বাদ দেওয়া হয়েছে।' : 'Draft discarded.'}</p>;
  return (
    <article className="chat-draft">
      <b className={isIn ? 'pos' : ''}>{isIn ? '+' : '−'}{taka(draft.amount, lang)}</b>
      <dl className="facts">
        <dt>{bn ? 'ধরন' : 'Type'}</dt><dd>{isIn ? (bn ? 'টাকা এসেছে · নগদ বিক্রি' : 'Money in · cash sale') : (bn ? 'টাকা গেছে · নগদ খরচ' : 'Money out · cash spent')}</dd>
        <dt>{bn ? 'তারিখ' : 'Date'}</dt><dd>{bn ? 'আজ · শনি ২৮ নভে' : 'Today · Sat 28 Nov'}</dd>
        <dt>{bn ? 'আপনার কথা' : 'Your words'}</dt><dd>“{draft.quote}”</dd>
      </dl>
      {state === 'saved' ? (
        <><Stamp kind="saved" land /><p className="note">{bn ? 'নমুনা মাত্র: শুধু এই স্ক্রিনে সংরক্ষিত, আসল খাতায় নয়।' : 'Sample only: saved on this screen, not to real books.'}</p></>
      ) : (
        <div className="act-row">
          <Action size="sm" icon="check" onClick={() => set('saved')}>{bn ? 'সংরক্ষণ' : 'Save'}</Action>
          <Action size="sm" tone="text" onClick={() => set('gone')}>{bn ? 'বাদ দিন' : 'Discard'}</Action>
        </div>
      )}
    </article>
  );
}
