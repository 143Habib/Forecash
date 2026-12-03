// The shop counter: money arrives and the phone says so; money taken home is kept apart from the shop's own.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { HowItWorks } from '../components/HowItWorks';
import { Action, List, Row, SectionHead, Seg } from '../components/Kit';
import { CountUp, Listen } from '../components/Memo';
import { digits, taka, useLang } from '../i18n';
import { live, useLive } from '../live';
import { speak } from '../speak';

const TAKE = [200, 500, 1000];

export function Counter() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const s = useLive();
  const [on, setOn] = useState<'shop' | 'home'>('shop');
  const [beat, setBeat] = useState(0);
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);
  const take = () => { const p = live.pay(); setBeat((b) => b + 1); stop.current(); stop.current = speak(p.say, lang, () => {}); };
  const last = s.entries.find((e) => e.kind === 'sale');
  const today = s.entries.filter((e) => (on === 'shop' ? e.kind === 'sale' : e.kind === 'home'));
  // Sample month: what Rahim has taken home so far, before today's taps.
  const homeMonth = 18_500 + s.home, homeLimit = 25_000;

  return (
    <div className="page lv">
      <div className="lv-bar">
        <Seg label={bn ? 'কার টাকা' : 'Whose money'} value={on} onChange={setOn}
          options={[{ id: 'shop', label: bn ? 'দোকানের টাকা' : 'Shop money', icon: 'shop' }, { id: 'home', label: bn ? 'ঘরের টাকা' : 'Home money', icon: 'today' }]} />
        <HowItWorks flow="counter" />
      </div>

      {on === 'shop' ? (
        <section className="lv-counter plate" data-tour="counter">
          <div className="lv-orb" key={beat} data-on={beat > 0}><i /><i /><i /><span><Icon name="speaker" size={40} /></span>
            {beat > 0 && [0, 1, 2, 3, 4, 5].map((k) => <em key={k} style={{ '--k': k } as CSSProperties}>৳</em>)}</div>
          <div className="lv-counter-txt">
            <span className="muted">{bn ? 'এইমাত্র বিক্রি' : 'Sales just now'}</span>
            <CountUp className="lv-sum" value={s.sales} ms={600} />
            <p aria-live="assertive">{last ? <><b>{bn ? last.bn : last.en}</b> {last.payer ? (bn ? 'দিলেন' : 'paid') : '·'} {taka(last.amount, lang)}</> : (bn ? 'কেউ টাকা দিলে এখানে ভেসে উঠবে, আর ফোন মুখে বলবে।' : 'When someone pays, it appears here and the phone says it aloud.')}</p>
            <Action size="lg" icon="coins" onClick={take}>{bn ? 'নমুনা পেমেন্ট আনুন' : 'Send a sample payment'}</Action>
          </div>
        </section>
      ) : (
        <section className="lv-home plate">
          <div className="lv-split" style={{ '--v': Math.min(1, homeMonth / homeLimit) } as CSSProperties}>
            <span className="muted">{bn ? 'এ মাসে ঘরের জন্য নিয়েছেন' : 'Taken home this month'}</span>
            <CountUp className="lv-sum" value={homeMonth} ms={600} />
            <div className="lv-meter" role="img" aria-label={bn ? `সীমার ${digits(Math.round((homeMonth / homeLimit) * 100), lang)} শতাংশ` : `${Math.round((homeMonth / homeLimit) * 100)} percent of your limit`}><i /></div>
            <p>{homeMonth > homeLimit
              ? (bn ? `নিজের ঠিক করা ${taka(homeLimit, lang)} সীমা পেরিয়ে গেছে। দোকানের ক্যাশে টান পড়বে।` : `You have passed the ${taka(homeLimit, lang)} you set yourself. The shop's cash will feel it.`)
              : (bn ? `আর ${taka(homeLimit - homeMonth, lang)} নিলে নিজের ঠিক করা সীমায় পৌঁছাবেন।` : `${taka(homeLimit - homeMonth, lang)} left before the limit you set yourself.`)}</p>
          </div>
          <div className="lv-take">
            <b>{bn ? 'এখন ঘরের জন্য নিচ্ছি' : 'Taking home now'}</b>
            <div>{TAKE.map((v) => <Action key={v} tone="quiet" size="lg" disabled={v > s.cash} onClick={() => live.add({ icon: 'today', en: 'Taken home', bn: 'ঘরের জন্য', amount: -v, kind: 'home' })}>−{taka(v, lang)}</Action>)}</div>
            <small className="muted">{bn ? 'এটা দোকানের খরচ নয়, তাই লাভের হিসাব ঠিক থাকে।' : 'It is not a shop cost, so your profit stays true.'}</small>
          </div>
        </section>
      )}

      <section>
        <SectionHead title={bn ? 'এইমাত্র' : 'Just now'}><Listen text={{ en: 'When a customer pays, the phone says the name and the amount. Money you take home is kept apart from the shop.', bn: 'গ্রাহক টাকা দিলে ফোন নাম আর টাকার অঙ্ক বলে দেয়। ঘরের জন্য নেওয়া টাকা দোকানের হিসাব থেকে আলাদা থাকে।' }} /></SectionHead>
        {today.length
          ? <List label={bn ? 'এইমাত্র' : 'Just now'}>{today.slice(0, 6).map((e) => <Row key={e.id} icon={e.icon} title={bn ? e.bn : e.en} sub={bn ? 'এখন' : 'now'} value={`${e.amount > 0 ? '+' : '−'}${taka(Math.abs(e.amount), lang)}`} valueTone={e.amount > 0 ? 'good' : 'plain'} action={<Action tone="text" size="sm" onClick={() => live.undo(e.id)}>{bn ? 'বাদ দিন' : 'Undo'}</Action>} />)}</List>
          : <p className="muted">{bn ? 'এখনো কিছু নেই। ওপরের বোতামে চাপুন।' : 'Nothing yet. Tap the button above.'}</p>}
      </section>
    </div>
  );
}
