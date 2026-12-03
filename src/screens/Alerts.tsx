import { useState, type ReactNode } from 'react';
import { Stamp } from '../components/Memo';
import { Action, Figure, SectionHead, Seg, type Tone } from '../components/Kit';
import { Ico, Switch } from '../components/FxBits';
import { sampleOnly, toast } from '../components/Toast';
import { inbox } from '../data';
import { digits, useLang } from '../i18n';
import { live, useLive } from '../live';

const LOOK: Record<string, { icon: string; tone: Tone }> = { Alert: { icon: 'alert', tone: 'bad' }, Watch: { icon: 'eye', tone: 'warn' }, Reminder: { icon: 'clock', tone: 'warn' }, Info: { icon: 'chart', tone: 'plain' } };
const BN: Record<string, string> = { Alert: 'সতর্ক', Watch: 'নজরে', Reminder: 'মনে করান', Info: 'তথ্য' };

type RuleId = 'bills' | 'overdue' | 'cashlow' | 'approval' | 'device' | 'dup' | 'weekly' | 'quiet' | 'cap' | 'privacy' | 'aloud';

const WHAT: { id: RuleId; icon: string; en: string; bn: string; sub: string; subBn: string }[] = [
  { id: 'bills', icon: 'receipt', en: 'Bills due soon', bn: 'বিলের শেষ তারিখ আসছে', sub: 'Remind me this many days before', subBn: 'এত দিন আগে মনে করান' },
  { id: 'overdue', icon: 'users', en: 'A customer is overdue', bn: 'গ্রাহক দেরি করছেন', sub: 'Only when later than their own habit', subBn: 'শুধু নিজের অভ্যাসের চেয়ে দেরি হলে' },
  { id: 'cashlow', icon: 'alert', en: 'Cash runs low within 14 days', bn: '১৪ দিনের মধ্যে ক্যাশ কমবে', sub: 'Below your Tk 50,000 safe limit', subBn: '৳৫০,০০০ নিরাপদ সীমার নিচে' },
  { id: 'approval', icon: 'check', en: 'A payment waits for approval', bn: 'পেমেন্ট অনুমোদনের অপেক্ষায়', sub: 'Bills and salaries you must approve', subBn: 'যে বিল ও বেতনে আপনার অনুমোদন লাগে' },
  { id: 'device', icon: 'phone', en: 'Sign-in from a new device', bn: 'নতুন ডিভাইস থেকে লগইন', sub: 'Recommended: keep this on', subBn: 'পরামর্শ: চালু রাখুন' },
  { id: 'dup', icon: 'copy', en: 'Possible duplicate bill', bn: 'একই বিল দুবার হতে পারে', sub: 'Same amount and supplier within 3 days', subBn: '৩ দিনের মধ্যে একই টাকা ও সরবরাহকারী' },
  { id: 'weekly', icon: 'chart', en: 'Weekly summary', bn: 'সাপ্তাহিক সারাংশ', sub: 'Every Monday, 8 am', subBn: 'প্রতি সোমবার, সকাল ৮টা' },
];
const HOW: { id: RuleId; icon: string; en: string; bn: string; sub: string; subBn: string }[] = [
  { id: 'quiet', icon: 'moon', en: 'Quiet hours', bn: 'চুপ থাকার সময়', sub: '9 pm to 8 am · only urgent cash alerts come through', subBn: 'রাত ৯টা থেকে সকাল ৮টা · শুধু জরুরি ক্যাশ সতর্কতা আসে' },
  { id: 'cap', icon: 'bell', en: 'At most 3 alerts a day', bn: 'দিনে সর্বোচ্চ ৩টি সতর্কতা', sub: 'The rest wait in your inbox', subBn: 'বাকিগুলো ইনবক্সে থাকে' },
  { id: 'privacy', icon: 'lock', en: 'Privacy mode', bn: 'প্রাইভেসি মোড', sub: 'No amounts on the lock screen', subBn: 'লক স্ক্রিনে কোনো টাকার অঙ্ক নয়' },
  { id: 'aloud', icon: 'speaker', en: 'Read alerts aloud', bn: 'সতর্কতা পড়ে শোনান', sub: 'In Bangla when the phone has a Bangla voice', subBn: 'ফোনে বাংলা কণ্ঠ থাকলে বাংলায়' },
];

export function Alerts() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [tab, setTab] = useState<'inbox' | 'rules'>('inbox');
  const s = useLive(), n = s.unread.length, isNew = (id: string) => s.unread.includes(id);
  const [acted, setActed] = useState<Record<string, boolean>>({});
  const [rules, setRules] = useState<Record<RuleId, boolean>>({ bills: true, overdue: true, cashlow: true, approval: true, device: true, dup: true, weekly: true, quiet: true, cap: true, privacy: true, aloud: false });
  const [days, setDays] = useState<number[]>([7, 3, 1]);
  const read = (id: string) => live.read(id);
  const act = (id: string) => { setActed((a) => ({ ...a, [id]: true })); read(id); };
  const flip = (id: RuleId) => (v: boolean) => { setRules((r) => ({ ...r, [id]: v })); toast(bn ? 'শুধু নমুনা: এই ফোনে কিছুই বদলায়নি' : 'Sample only: nothing changed on this phone'); };

  const action = (a: (typeof inbox)[number]) => {
    if (a.act === 'remind' && !s.late.some((c) => c.name === 'Nupur Boutique')) return <Stamp kind="paid" label={bn ? 'টাকা পেয়েছেন' : 'They paid'} />;
    if (acted[a.id]) {
      const label = a.act === 'paid' ? (bn ? 'পরিশোধ' : 'Paid') : a.act === 'remind' ? (bn ? 'পাঠানো হয়েছে' : 'Reminded') : (bn ? 'একটি রাখা হলো' : 'Kept one');
      return <Stamp kind={a.act === 'paid' ? 'paid' : 'saved'} land label={label} />;
    }
    switch (a.act) {
      case 'plan': return <Action size="sm" iconEnd="arrow" href="#/app/radar" onClick={() => read(a.id)}>{bn ? 'সমাধান দেখুন' : 'See plan'}</Action>;
      case 'approve': return <Action tone="quiet" size="sm" iconEnd="arrow" href="#/app/bills" onClick={() => read(a.id)}>{bn ? 'দেখুন' : 'Review'}</Action>;
      case 'paid': return <Action tone="quiet" size="sm" icon="check" onClick={() => act(a.id)}>{bn ? 'পরিশোধ হয়েছে' : 'Mark paid'}</Action>;
      case 'remind': return <Action tone="quiet" size="sm" icon="send" onClick={() => { act(a.id); sampleOnly(bn); }}>{bn ? 'মনে করান' : 'Remind'}</Action>;
      case 'dup': return <Action tone="quiet" size="sm" icon="copy" onClick={() => act(a.id)}>{bn ? 'একটি রাখুন' : 'Keep one'}</Action>;
      default: return null;
    }
  };

  const rule = (r: (typeof WHAT)[number], extra?: ReactNode) => (
    <li key={r.id} className="rule">
      <span className="row-ic"><Ico name={r.icon} size={20} /></span>
      <span className="row-txt"><b>{bn ? r.bn : r.en}</b><small>{bn ? r.subBn : r.sub}</small></span>
      <Switch on={rules[r.id]} onChange={flip(r.id)} label={bn ? r.bn : r.en} />
      {extra}
    </li>
  );

  return (
    <div className="page alerts-page">
      <Figure label={bn ? 'নতুন সতর্কতা' : 'New alerts'} value={digits(n, lang)}
        say={n < 3 ? { en: n ? `You have ${n} new alert${n > 1 ? 's' : ''}. Open each one to see what to do.` : 'You have read every alert.', bn: n ? 'নতুন সতর্কতা আছে। চেপে দেখুন কী করতে হবে।' : 'সব সতর্কতা পড়া হয়েছে।' } : { en: 'Three new alerts. Cash falls below your safe limit on Friday the fourth of December. The Sadar Transport bill is due in two days. Nupur Boutique is twelve days overdue.', bn: 'তিনটি নতুন সতর্কতা। চার ডিসেম্বর শুক্রবার ক্যাশ নিরাপদ সীমার নিচে নামবে। সদর ট্রান্সপোর্টের বিল দুই দিনের মধ্যে দিতে হবে। নুপুর বুটিক বারো দিন দেরি করছে।' }}>
        {n === 0 && <Stamp kind="ok" land label={bn ? 'সব পড়া' : 'All read'} />}
      </Figure>

      <div className="bar-line">
        <Seg label={bn ? 'সতর্কতার পাতা' : 'Alerts view'} value={tab} onChange={setTab} options={[{ id: 'inbox', icon: 'bell', label: bn ? 'ইনবক্স' : 'Inbox' }, { id: 'rules', icon: 'sliders', label: bn ? 'নিয়ম' : 'Rules' }]} />
        {tab === 'inbox' && <Action tone="text" size="sm" disabled={!n} onClick={() => live.read(...s.unread)}>{bn ? 'সব পড়া হয়েছে' : 'Mark all read'}</Action>}
      </div>

      {tab === 'inbox' && (
        <ul className="inbox">
          {inbox.map((a) => (
            <li key={a.id} className={isNew(a.id) ? 'unread' : ''}>
              <span className={`row-ic tone-${LOOK[a.level].tone}`}><Ico name={LOOK[a.level].icon} size={20} /></span>
              <button className="inbox-open" onClick={() => read(a.id)} aria-label={`${isNew(a.id) ? (bn ? 'নতুন: ' : 'Unread: ') : ''}${bn ? a.titleBn : a.title}`}>
                <b>{bn ? a.titleBn : a.title}</b>
                <p>{bn ? a.bodyBn : a.body}</p>
                <small>{bn ? BN[a.level] : a.level} · {bn ? a.timeBn : a.time}</small>
              </button>
              {a.act && <div className="row-act">{action(a)}</div>}
            </li>
          ))}
        </ul>
      )}

      {tab === 'rules' && (
        <div className="even-cols">
          <section className="sec"><SectionHead title={bn ? 'কী জানাবে' : 'What to tell me'} />
            <ul className="rules plate">
              {WHAT.map((r) => rule(r, r.id === 'bills' && (
                <span className="chips" role="group" aria-label={bn ? 'কত দিন আগে' : 'Days before'}>
                  {[7, 3, 1].map((d) => (
                    <button key={d} className="chip" aria-pressed={days.includes(d)} disabled={!rules.bills} onClick={() => setDays((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]))}>
                      {bn ? `${digits(d, lang)} দিন` : `${d} day${d > 1 ? 's' : ''}`}
                    </button>
                  ))}
                </span>
              )))}
            </ul>
          </section>
          <section className="sec"><SectionHead title={bn ? 'কখন ও কীভাবে' : 'When and how'} note={bn ? 'অ্যাপে, ফোনে, টেলিগ্রাম বা ইমেইলে' : 'In the app, on your phone, Telegram or email'} />
            <ul className="rules plate">{HOW.map((r) => rule(r))}</ul>
            <p className="note">{bn ? 'প্রতিটি ঘাটতির জন্য একবার; পরিস্থিতি স্পষ্টভাবে খারাপ হলে তবেই আবার।' : 'One alert per cash gap, sent again only if it clearly gets worse.'}</p>
          </section>
        </div>
      )}
    </div>
  );
}
