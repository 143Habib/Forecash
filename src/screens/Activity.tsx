import { useState } from 'react';
import { Stamp } from '../components/Memo';
import { Fold } from '../components/Simple';
import { Action, Figure, SectionHead, useWide } from '../components/Kit';
import { Ico, Sample, digits, latin, useFlash, type Bi } from '../components/FxBits';
import { passport } from '../data';
import { taka, useLang } from '../i18n';

/* Signed activity history. Every change adds a line; nothing is erased, old values stay visible.
   The seals below are sample strings: the real chain of signatures is built with the engine later. */

type Kind = 'record' | 'correct' | 'approve' | 'share' | 'remind';
type Ev = { id: string; kind: Kind; when: Bi; who: Bi; title: Bi; detail?: Bi; old?: number; next?: number | null; seal: string; fresh?: boolean };

const T = (n: number) => ({ en: taka(n, 'en'), bn: taka(n, 'bn') });

const START: Ev[] = [
  { id: 'e6', kind: 'record', when: { en: 'Today · 9:42 am', bn: 'আজ · সকাল ৯:৪২' }, who: { en: 'Rahim · voice note', bn: 'রহিম · ভয়েস নোট' },
    title: { en: `Record saved: tea & snacks ${T(250).en}`, bn: `হিসাব সংরক্ষিত: চা-নাস্তা ${T(250).bn}` }, seal: '9f2c…41ad' },
  { id: 'e5', kind: 'approve', when: { en: 'Today · 9:15 am', bn: 'আজ · সকাল ৯:১৫' }, who: { en: 'Salma · approver', bn: 'সালমা · অনুমোদনকারী' },
    title: { en: `Payment approved: packing bags ${T(1_200).en}`, bn: `পেমেন্ট অনুমোদিত: প্যাকিং ব্যাগ ${T(1_200).bn}` },
    detail: { en: 'Rahim prepared it, Salma approved it. Paid outside Forecash.', bn: 'রহিম প্রস্তুত করেছেন, সালমা অনুমোদন দিয়েছেন। টাকা দেওয়া হয়েছে Forecash-এর বাইরে।' }, seal: '3b71…e09c' },
  { id: 'e4', kind: 'correct', when: { en: 'Fri 27 Nov · 6:10 pm', bn: 'শুক্র ২৭ নভে · সন্ধ্যা ৬:১০' }, who: { en: 'Rahim', bn: 'রহিম' },
    title: { en: 'Record corrected: transport', bn: 'হিসাব সংশোধন: ট্রান্সপোর্ট' }, old: 3_000, next: 300,
    detail: { en: 'Reason: typed one zero too many. The old amount is kept.', bn: 'কারণ: একটি শূন্য বেশি লেখা হয়েছিল। পুরোনো টাকার অঙ্ক রেখে দেওয়া হয়েছে।' }, seal: 'c845…7a12' },
  { id: 'e3', kind: 'share', when: { en: 'Fri 27 Nov · 11:02 am', bn: 'শুক্র ২৭ নভে · সকাল ১১:০২' }, who: { en: 'Rahim', bn: 'রহিম' },
    title: { en: 'Passport shared with a lender', bn: 'পাসপোর্ট একজন ঋণদাতাকে দেখানো হয়েছে' },
    detail: { en: 'View-only link, ends in 7 days. Covers 90 days of records.', bn: 'শুধু দেখার লিংক, ৭ দিনে শেষ। ৯০ দিনের হিসাব।' }, seal: '51d0…b3f8' },
  { id: 'e2', kind: 'remind', when: { en: 'Thu 26 Nov · 8:00 pm', bn: 'বৃহঃ ২৬ নভে · রাত ৮:০০' }, who: { en: 'Forecash draft', bn: 'Forecash খসড়া' },
    title: { en: `Reminder drafted: Nupur Boutique ${T(35_000).en}`, bn: `অনুস্মারক খসড়া: নুপুর বুটিক ${T(35_000).bn}` },
    detail: { en: 'Drafted for Rahim, sent by Rahim from his own phone.', bn: 'রহিমের জন্য খসড়া, রহিম নিজের ফোন থেকে পাঠিয়েছেন।' }, seal: '0e6a…94c2' },
  { id: 'e1', kind: 'record', when: { en: 'Wed 25 Nov · 2:31 pm', bn: 'বুধ ২৫ নভে · দুপুর ২:৩১' }, who: { en: 'bKash SMS', bn: 'বিকাশ SMS' },
    title: { en: `Record saved: received ${T(12_000).en}`, bn: `হিসাব সংরক্ষিত: পেয়েছেন ${T(12_000).bn}` }, seal: '7d19…2be5' },
];

const FILTERS: { id: 'all' | Kind; label: Bi; icon: string }[] = [
  { id: 'all', label: { en: 'All', bn: 'সব' }, icon: 'grid' },
  { id: 'record', label: { en: 'Records', bn: 'হিসাব' }, icon: 'tear' },
  { id: 'correct', label: { en: 'Corrections', bn: 'সংশোধন' }, icon: 'edit' },
  { id: 'approve', label: { en: 'Approvals', bn: 'অনুমোদন' }, icon: 'check' },
  { id: 'share', label: { en: 'Sharing', bn: 'শেয়ার' }, icon: 'shield' },
  { id: 'remind', label: { en: 'Reminders', bn: 'অনুস্মারক' }, icon: 'bell' },
];
const KIND_ICON: Record<Kind, string> = { record: 'tear', correct: 'edit', approve: 'check', share: 'shield', remind: 'bell' };
const SEALS = ['a4e2…51c7', 'f03b…8d6e', '6c9d…07fa', 'e7a1…c4b0'];

type Version = { amount: number; when: Bi; reason?: string };

export function Activity() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const pick = (b: Bi) => (bn ? b.bn : b.en);
  const [events, setEvents] = useState<Ev[]>(START);
  const [filter, setFilter] = useState<'all' | Kind>('all');
  const [versions, setVersions] = useState<Version[]>([{ amount: 4_500, when: { en: 'Thu 26 Nov · typed by hand', bn: 'বৃহঃ ২৬ নভে · হাতে লেখা' } }]);
  const [voided, setVoided] = useState(false);
  const [mode, setMode] = useState<'idle' | 'replace' | 'void'>('idle');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  const [flash, show] = useFlash();
  const wide = useWide();

  const shown = events.filter((e) => filter === 'all' || e.kind === filter);
  const current = versions[versions.length - 1];
  const count = passport.records + (events.length - START.length);

  const addEvent = (e: Omit<Ev, 'id' | 'seal' | 'when' | 'who' | 'fresh'>) => {
    setEvents((es) => [{ ...e, id: `n${es.length}`, seal: SEALS[(es.length - START.length) % SEALS.length], fresh: true,
      when: { en: 'Just now', bn: 'এইমাত্র' }, who: { en: 'Rahim', bn: 'রহিম' } }, ...es]);
    setFilter('all');
  };
  const close = () => { setMode('idle'); setAmount(''); setReason(''); setErr(''); };

  const saveReplace = () => {
    const n = Number(latin(amount).replace(/[,\s]/g, ''));
    if (!n || n <= 0) { setErr(bn ? 'সঠিক টাকার অঙ্ক লিখুন' : 'Enter a valid amount'); return; }
    if (n === current.amount) { setErr(bn ? 'নতুন অঙ্ক আগেরটার মতোই' : 'The new amount is the same as before'); return; }
    const why = reason.trim();
    setVersions((v) => [...v, { amount: n, when: { en: 'Just now · corrected', bn: 'এইমাত্র · সংশোধিত' }, reason: why || undefined }]);
    addEvent({ kind: 'correct', title: { en: 'Record corrected: cash sale', bn: 'হিসাব সংশোধন: নগদ বিক্রি' }, old: current.amount, next: n,
      detail: why ? { en: `Reason: ${why}. The old amount is kept.`, bn: `কারণ: ${why}। পুরোনো অঙ্ক রেখে দেওয়া হয়েছে।` } : { en: 'The old amount is kept.', bn: 'পুরোনো অঙ্ক রেখে দেওয়া হয়েছে।' } });
    close();
  };
  const saveVoid = () => {
    const why = reason.trim();
    setVoided(true);
    addEvent({ kind: 'correct', title: { en: 'Record voided: cash sale', bn: 'হিসাব বাতিল: নগদ বিক্রি' }, old: current.amount, next: null,
      detail: why ? { en: `Reason: ${why}. The record stays in history, marked void.`, bn: `কারণ: ${why}। হিসাবটি ইতিহাসে থাকবে, বাতিল চিহ্নসহ।` } : { en: 'The record stays in history, marked void.', bn: 'হিসাবটি ইতিহাসে থাকবে, বাতিল চিহ্নসহ।' } });
    close();
  };

  return (
    <div className="page cols flip activity">
      <section className="sec col-b" aria-labelledby="tl-h">
        <SectionHead id="tl-h" title={bn ? 'স্বাক্ষরিত কাজের ইতিহাস' : 'Signed activity history'} note={bn ? 'প্রতিটি লাইন আগের লাইনের সাথে যুক্ত। কিছুই মোছে না: পুরোনো অঙ্ক কাটা দাগসহ থেকে যায়।' : 'Each line is linked to the one before. Nothing is erased: old values stay, struck through.'} />
        <div className="chips scroll" role="group" aria-label={bn ? 'ধরন অনুযায়ী দেখুন' : 'Show by type'}>
          {FILTERS.map((f) => (
            <button key={f.id} className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{pick(f.label)}</button>
          ))}
        </div>
        <ol className="chain">
          {shown.length === 0 && <li><span /><p className="muted">{bn ? 'এই ধরনের কিছু নেই' : 'Nothing of this type'}</p></li>}
          {shown.map((e) => (
            <li key={e.id} className={`${e.kind}${e.fresh ? ' new' : ''}`}>
              <span className="chain-node"><Ico name={KIND_ICON[e.kind]} size={19} /></span>
              <div className="chain-body">
                <b>{pick(e.title)}</b>
                {e.old !== undefined && (
                  <span className="was">
                    <s aria-label={bn ? `আগে ${taka(e.old, lang)}` : `was ${taka(e.old, lang)}`}>{taka(e.old, lang)}</s>
                    <Ico name="arrow" size={17} />
                    <b>{e.next === null ? (bn ? 'বাতিল' : 'Void') : taka(e.next ?? 0, lang)}</b>
                  </span>
                )}
                {e.detail && <p>{pick(e.detail)}</p>}
                <small>{pick(e.when)} · {pick(e.who)}</small>
              </div>
              <span className="chain-seal"><span className="sr">{bn ? 'সিল' : 'Seal'} </span>{e.seal}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="col-a">
        <Figure label={bn ? 'আপনার ইতিহাসে হিসাব' : 'Records in your history'} value={digits(count, bn)}
          say={{ en: 'Your history is verified. Every record is signed. Nothing has been changed in secret: every correction keeps the old value.', bn: 'আপনার ইতিহাস যাচাই করা। প্রতিটি হিসাব স্বাক্ষরিত। গোপনে কিছু বদলানো হয়নি: প্রতিটি সংশোধনে পুরোনো অঙ্ক থেকে যায়।' }}>
          <Stamp kind="signed" land label={bn ? 'ইতিহাস যাচাই হয়েছে' : 'History verified'} />
        </Figure>

        <div className="folds">
          <Fold key={String(wide)} open={wide} icon="edit" title={bn ? 'একটি হিসাব ঠিক করুন' : 'Correct an entry'}>
            <div className={`entry${voided ? ' void' : ''}`}>
              <div className="entry-top"><b>{bn ? 'নগদ বিক্রি' : 'Cash sale'}</b>
                {voided ? <Stamp kind="trap" label={bn ? 'বাতিল' : 'Void'} land /> : versions.length > 1 ? <Stamp kind="watch" label={bn ? 'সংশোধিত' : 'Corrected'} land /> : <Stamp kind="info" label={bn ? 'হাতে লেখা' : 'Typed by hand'} />}</div>
              <ol aria-label={bn ? 'এই হিসাবের সব রূপ' : 'All versions of this record'}>
                {versions.map((v, i) => {
                  const live = i === versions.length - 1 && !voided;
                  return (
                    <li key={i}>
                      {live ? <b>{taka(v.amount, lang)}</b> : <s>{taka(v.amount, lang)}</s>}
                      <small>{pick(v.when)}{v.reason ? ` · ${v.reason}` : ''}</small>
                    </li>
                  );
                })}
              </ol>
            </div>

            {!voided && mode === 'idle' && (
              <div className="act-row even">
                <Action tone="quiet" icon="edit" onClick={() => setMode('replace')}>{bn ? 'অঙ্ক বদলান' : 'Replace amount'}</Action>
                <Action tone="quiet" icon="x" onClick={() => setMode('void')}>{bn ? 'বাতিল করুন' : 'Void it'}</Action>
              </div>
            )}
            {mode !== 'idle' && (
              <div className="form">
                {mode === 'replace' && (
                  <label className="field">
                    <span>{bn ? 'সঠিক অঙ্ক (টাকা)' : 'Correct amount (Tk)'}</span>
                    <input className="input" inputMode="numeric" value={amount} onChange={(e) => { setAmount(e.target.value); setErr(''); }} aria-invalid={!!err} autoFocus />
                  </label>
                )}
                <label className="field">
                  <span>{bn ? 'কারণ (ঐচ্ছিক)' : 'Reason (optional)'}</span>
                  <input className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={bn ? 'যেমন: ভুল অঙ্ক লেখা হয়েছিল' : 'e.g. wrong amount typed'} />
                </label>
              </div>
            )}
            {err && <span className="err" role="alert"><Ico name="alert" size={16} /> {err}</span>}
            {mode === 'replace' && (
              <div className="act-row">
                <Action icon="check" onClick={saveReplace}>{bn ? 'সংশোধন সংরক্ষণ' : 'Save correction'}</Action>
                <Action tone="quiet" onClick={close}>{bn ? 'থাক' : 'Cancel'}</Action>
              </div>
            )}
            {mode === 'void' && (
              <div className="act-row">
                <Action tone="danger" icon="x" onClick={saveVoid}>{bn ? 'হ্যাঁ, বাতিল করুন' : 'Yes, void it'}</Action>
                <Action tone="quiet" onClick={close}>{bn ? 'থাক' : 'Cancel'}</Action>
              </div>
            )}
            <p className="note">{bn ? 'আসল অঙ্কটি কখনো মোছে না। ঋণদাতা পাসপোর্টে সংশোধনের সংখ্যা দেখতে পান।' : 'The original amount is never erased. A lender sees how many corrections were made in the passport.'}</p>
          </Fold>
        </div>
        <Action tone="quiet" icon="download" onClick={() => show('log')}>{bn ? 'স্বাক্ষরিত লগ নামান (নমুনা)' : 'Download signed log (sample)'}</Action>
        <Sample on={flash === 'log'} text={{ en: 'Sample only: no file was made. A real log carries a signature a lender can check.', bn: 'নমুনা মাত্র: কোনো ফাইল তৈরি হয়নি। আসল লগে এমন স্বাক্ষর থাকবে যা ঋণদাতা যাচাই করতে পারেন।' }} />
      </div>
    </div>
  );
}
