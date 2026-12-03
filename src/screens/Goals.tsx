// Goal boxes: glass vessels that fill as you tap notes. What you set aside leaves the forecast's free cash at once.
import { useState, type CSSProperties } from 'react';
import { HowItWorks } from '../components/HowItWorks';
import { Action } from '../components/Kit';
import { CountUp, Listen } from '../components/Memo';
import { RESERVE, dayDate } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';
import { live, useLive } from '../live';

const NOTES = [100, 500, 1000];

export function Goals() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const s = useLive();
  const [id, setId] = useState(s.goals[0].id);
  const g = s.goals.find((x) => x.id === id)!;
  const left = g.target - g.saved, weeks = Math.ceil(left / g.week);
  const total = s.goals.reduce((a, x) => a + x.saved, 0);

  return (
    <div className="page lv">
      <div className="lv-bar">
        <div><span className="muted">{bn ? 'সব বাক্স মিলিয়ে জমা' : 'Saved across your boxes'}</span><CountUp className="lv-sum" value={total} ms={600} /></div>
        <div className="lv-bar-act"><Listen text={{ en: 'Tap a box, then tap the notes you can spare. The box fills up.', bn: 'একটি বাক্সে চাপুন। তারপর যে নোট জমাতে পারেন, সেই নোটে চাপুন। বাক্স ভরতে থাকবে।' }} /><HowItWorks flow="goals" /></div>
      </div>

      <div className="lv-boxes" role="group" aria-label={bn ? 'লক্ষ্যের বাক্স' : 'Goal boxes'} data-tour="goals">
        {s.goals.map((x) => {
          const f = x.saved / x.target;
          return (
            <button key={x.id} className="lv-box" aria-pressed={x.id === id} onClick={() => setId(x.id)} style={{ '--f': f } as CSSProperties}>
              <span className="lv-glass" aria-hidden="true"><i /><b>{digits(Math.round(f * 100), lang)}%</b></span>
              <strong>{bn ? x.bn : x.en}</strong>
              <small>{taka(x.saved, lang)} / {taka(x.target, lang)}</small>
            </button>
          );
        })}
      </div>

      <section className="lv-put plate">
        <div>
          <b>{left > 0 ? (bn ? `“${g.bn}” বাক্সে রাখুন` : `Put into “${g.en}”`) : (bn ? `“${g.bn}” ভরে গেছে!` : `“${g.en}” is full!`)}</b>
          <p className="muted">{left > 0
            ? (bn ? `সপ্তাহে ${taka(g.week, lang)} রাখলে ${fmtDate(dayDate(weeks * 7), lang, { day: 'numeric', month: 'long' })} নাগাদ ভরবে।` : `At ${taka(g.week, lang)} a week it fills by ${fmtDate(dayDate(weeks * 7), lang, { day: 'numeric', month: 'long' })}.`)
            : (bn ? 'এবার অন্য একটা বাক্স বেছে নিন।' : 'Pick another box to keep going.')}</p>
        </div>
        <div className="lv-notes">{NOTES.map((v) => <Action key={v} size="lg" tone={v === 500 ? 'primary' : 'quiet'} disabled={left <= 0} onClick={() => live.save(id, v)}>+{taka(v, lang)}</Action>)}</div>
      </section>

      <p className="lv-foot">{s.cash - RESERVE > 0
        ? (bn ? <>হাতে এখন <b>{taka(s.cash, lang)}</b>। নিরাপদ সীমার ওপরে আছে {taka(s.cash - RESERVE, lang)}।{s.breach > 0 && <> তবে {fmtDate(dayDate(s.breach), lang)} টাকা কম পড়বে, তাই বড় অঙ্ক এখন না রাখাই ভালো।</>}</>
          : <>You have <b>{taka(s.cash, lang)}</b> in hand, {taka(s.cash - RESERVE, lang)} above your safe limit.{s.breach > 0 && <> Cash runs short on {fmtDate(dayDate(s.breach), lang)}, so keep it small for now.</>}</>)
        : (bn ? 'হাতের টাকা নিরাপদ সীমার নিচে। আজ আর না জমানোই ভালো।' : 'Cash in hand is below your safe limit. Better not to set more aside today.')}</p>
    </div>
  );
}
