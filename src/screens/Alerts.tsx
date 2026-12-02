import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Listen, Stamp, type StampKind } from '../components/Memo';
import { Ico, Switch } from '../components/FxBits';
import { sampleOnly, toast } from '../components/Toast';
import { inbox } from '../data';
import { digits, useLang } from '../i18n';
import '../features.css';
import '../extend.css';

const KIND: Record<string, StampKind> = { Alert: 'short', Watch: 'watch', Reminder: 'due', Info: 'info' };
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
  { id: 'quiet', icon: 'moon', en: 'Quiet hours', bn: 'চুপ থাকার সময়', sub: '9 pm to 8 am · urgent cash alerts wait till morning', subBn: 'রাত ৯টা থেকে সকাল ৮টা · জরুরি সতর্কতাও সকালে' },
  { id: 'cap', icon: 'bell', en: 'At most 3 alerts a day', bn: 'দিনে সর্বোচ্চ ৩টি সতর্কতা', sub: 'The rest wait in your inbox', subBn: 'বাকিগুলো ইনবক্সে থাকে' },
  { id: 'privacy', icon: 'lock', en: 'Privacy mode', bn: 'প্রাইভেসি মোড', sub: 'No amounts on the lock screen', subBn: 'লক স্ক্রিনে কোনো টাকার অঙ্ক নয়' },
  { id: 'aloud', icon: 'speaker', en: 'Read alerts aloud', bn: 'সতর্কতা পড়ে শোনান', sub: 'In Bangla when the phone has a Bangla voice', subBn: 'ফোনে বাংলা কণ্ঠ থাকলে বাংলায়' },
];

export function Alerts() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [tab, setTab] = useState<'inbox' | 'rules'>('inbox');
  const [unread, setUnread] = useState<Record<string, boolean>>(() => Object.fromEntries(inbox.map((a) => [a.id, a.unread])));
  const [acted, setActed] = useState<Record<string, boolean>>({});
  const [rules, setRules] = useState<Record<RuleId, boolean>>({ bills: true, overdue: true, cashlow: true, approval: true, device: true, dup: true, weekly: true, quiet: true, cap: true, privacy: true, aloud: false });
  const [days, setDays] = useState<number[]>([7, 3, 1]);
  const n = Object.values(unread).filter(Boolean).length;
  const read = (id: string) => setUnread((u) => ({ ...u, [id]: false }));
  const act = (id: string) => { setActed((a) => ({ ...a, [id]: true })); read(id); };
  const flip = (id: RuleId) => (v: boolean) => { setRules((r) => ({ ...r, [id]: v })); toast(bn ? 'শুধু নমুনা: এই ফোনে কিছুই বদলায়নি' : 'Sample only: nothing changed on this phone'); };

  const action = (a: (typeof inbox)[number]) => {
    if (acted[a.id]) {
      const label = a.act === 'paid' ? (bn ? 'পরিশোধ' : 'Paid') : a.act === 'remind' ? (bn ? 'পাঠানো হয়েছে' : 'Reminded') : (bn ? 'একটি রাখা হলো' : 'Kept one');
      return <Stamp kind={a.act === 'paid' ? 'paid' : 'saved'} land label={label} />;
    }
    switch (a.act) {
      case 'plan': return <a className="btn ghost sm" href="#/app/radar" onClick={() => read(a.id)}>{bn ? 'সমাধান দেখুন' : 'See plan'} <Icon name="arrow" size={15} /></a>;
      case 'approve': return <a className="btn ghost sm" href="#/app/bills" onClick={() => read(a.id)}>{bn ? 'দেখুন' : 'Review'} <Icon name="arrow" size={15} /></a>;
      case 'paid': return <button className="btn primary sm" onClick={() => act(a.id)}><Icon name="check" size={15} /> {bn ? 'পরিশোধ হয়েছে' : 'Mark paid'}</button>;
      case 'remind': return <button className="btn primary sm" onClick={() => { act(a.id); sampleOnly(bn); }}><Icon name="send" size={15} /> {bn ? 'মনে করান' : 'Remind'}</button>;
      case 'dup': return <button className="btn ghost sm" onClick={() => act(a.id)}><Ico name="copy" size={15} /> {bn ? 'একটি রাখুন' : 'Keep one'}</button>;
      default: return null;
    }
  };

  return (
    <div className="page">
      <section className="fig">
        <div>
          <h2 className="fig-title"><Icon name="bell" size={22} /> {bn ? 'নতুন সতর্কতা' : 'New alerts'} {n > 0 ? <span className="count-chip">{bn ? `${digits(n, lang)}টি নতুন` : `${n} new`}</span> : <Stamp kind="ok" land label={bn ? 'সব পড়া' : 'All read'} />}</h2>
        </div>
        <div className="fig-side">
          <Listen text={{ en: 'Three new alerts. Cash falls below your safe limit on Friday the fourth of December. The Sadar Transport bill is due in two days. Nupur Boutique is twelve days overdue.', bn: 'তিনটি নতুন সতর্কতা। চার ডিসেম্বর শুক্রবার ক্যাশ নিরাপদ সীমার নিচে নামবে। সদর ট্রান্সপোর্টের বিল দুই দিনের মধ্যে দিতে হবে। নুপুর বুটিক বারো দিন দেরি করছে।' }} />
        </div>
      </section>

      <section className="block">
        <div className="block-h">
          <div className="seg" role="group" aria-label={bn ? 'সতর্কতার পাতা' : 'Alerts view'}>
            <button aria-pressed={tab === 'inbox'} onClick={() => setTab('inbox')}><Icon name="bell" size={17} /> {bn ? 'ইনবক্স' : 'Inbox'}{n > 0 && <span className="mono"> · {digits(n, lang)}</span>}</button>
            <button aria-pressed={tab === 'rules'} onClick={() => setTab('rules')}><Ico name="sliders" size={17} /> {bn ? 'নিয়ম' : 'Rules'}</button>
          </div>
          {tab === 'inbox'
            ? <button className="xt-undo" disabled={!n} onClick={() => setUnread(Object.fromEntries(inbox.map((a) => [a.id, false])))}>{bn ? 'সব পড়া হয়েছে' : 'Mark all read'}</button>
            : <span className="muted small">{bn ? 'অ্যাপে, ফোনে, টেলিগ্রাম বা ইমেইলে' : 'In the app, on your phone, Telegram or email'}</span>}
        </div>

        {tab === 'inbox' && (
          <ul className="xt-inbox">
            {inbox.map((a) => (
              <li key={a.id} className={unread[a.id] ? 'unread' : ''}>
                <span className="xt-unread" aria-hidden="true" />
                <button className="xt-open" onClick={() => read(a.id)} aria-label={`${unread[a.id] ? (bn ? 'নতুন: ' : 'Unread: ') : ''}${bn ? a.titleBn : a.title}`}>
                  <span className="xt-top"><Stamp kind={KIND[a.level]} label={bn ? BN[a.level] : a.level} /><b>{bn ? a.titleBn : a.title}</b></span>
                  <p>{bn ? a.bodyBn : a.body}</p>
                </button>
                <small className="t">{bn ? a.timeBn : a.time}</small>
                {a.act && <span className="xt-act">{action(a)}</span>}
              </li>
            ))}
          </ul>
        )}

        {tab === 'rules' && (
          <div className="xt-grid2">
            <div className="xt-rules">
              <p className="xt-sub">{bn ? 'কী জানাবে' : 'What to tell me'}</p>
              {WHAT.map((r) => (
                <div key={r.id} className="xt-rule">
                  <div><Ico name={r.icon} size={20} /><span><b>{bn ? r.bn : r.en}</b><small>{bn ? r.subBn : r.sub}</small></span></div>
                  {r.id === 'bills' && (
                    <span className="xt-days" role="group" aria-label={bn ? 'কত দিন আগে' : 'Days before'}>
                      {[7, 3, 1].map((d) => (
                        <button key={d} aria-pressed={days.includes(d)} disabled={!rules.bills} onClick={() => setDays((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]))}>
                          {bn ? `${digits(d, lang)} দিন` : `${d} d`}
                        </button>
                      ))}
                    </span>
                  )}
                  <Switch on={rules[r.id]} onChange={flip(r.id)} label={bn ? r.bn : r.en} />
                </div>
              ))}
            </div>
            <div className="xt-rules">
              <p className="xt-sub">{bn ? 'কখন ও কীভাবে' : 'When and how'}</p>
              {HOW.map((r) => (
                <div key={r.id} className="xt-rule">
                  <div><Ico name={r.icon} size={20} /><span><b>{bn ? r.bn : r.en}</b><small>{bn ? r.subBn : r.sub}</small></span></div>
                  <Switch on={rules[r.id]} onChange={flip(r.id)} label={bn ? r.bn : r.en} />
                </div>
              ))}
              <p className="xt-note" style={{ marginTop: 12 }}><Icon name="bell" size={16} /> {bn ? 'প্রতিটি ঘাটতির জন্য একবার; পরিস্থিতি স্পষ্টভাবে খারাপ হলে তবেই আবার।' : 'One alert per cash gap, sent again only if it clearly gets worse.'}</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
