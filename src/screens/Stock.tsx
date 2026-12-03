// The shelf: what is left, how long it lasts, and whether the month can carry a refill.
import { useState, type CSSProperties } from 'react';
import { HowItWorks } from '../components/HowItWorks';
import { Action, Sheet } from '../components/Kit';
import { Listen } from '../components/Memo';
import { RESERVE, dayDate } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';
import { live, useLive, type Item } from '../live';

const ROLLS = 10;

export function Stock() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const s = useLive();
  const [ask, setAsk] = useState<Item | null>(null);
  const days = (x: Item) => Math.floor(x.left / x.perDay);
  const worst = [...s.items].sort((a, b) => days(a) - days(b))[0];
  const bill = ask ? (ask.full - ask.left) * ask.cost : 0;
  const after = s.values.map((v, d) => (d >= 7 ? v - bill : v)); // the same forecast, with this bill on its day
  const low = ask ? Math.min(...after.slice(7)) : 0, lowDay = ask ? after.indexOf(low, 7) : 0, fine = low >= RESERVE;

  return (
    <div className="page lv">
      <div className="lv-bar">
        <div><span className="muted">{bn ? 'সবার আগে ফুরাবে' : 'Runs out first'}</span><b className="lv-sum">{bn ? worst.bn : worst.en}</b>
          <span className={days(worst) < 7 ? 'bad' : 'muted'}>{bn ? `আর ${digits(days(worst), lang)} দিন চলবে` : `${days(worst)} day${days(worst) === 1 ? '' : 's'} left`}</span></div>
        <div className="lv-bar-act"><Listen text={{ en: 'These are your shelves. When a shelf runs low, see if you can afford to refill it.', bn: 'এগুলো আপনার মালের তাক। তাক খালি হতে থাকলে দেখে নিন, নতুন মাল কেনার টাকা থাকবে কি না।' }} /><HowItWorks flow="stock" /></div>
      </div>

      <div className="lv-shelves" data-tour="stock">
        {s.items.map((x) => {
          const f = x.left / x.full, d = days(x), tight = d < 7;
          return (
            <article key={x.id} className={`lv-shelf plate${tight ? ' tight' : ''}`}>
              <header><h2>{bn ? x.bn : x.en}</h2><b className={tight ? 'bad' : ''}>{bn ? `${digits(d, lang)} দিন` : `${d} day${d === 1 ? '' : 's'}`}</b></header>
              <div className="lv-rolls" aria-hidden="true">{Array.from({ length: ROLLS }, (_, i) => { const k = Math.max(0, Math.min(1, f * ROLLS - i)); return <i key={i} style={{ '--k': k } as CSSProperties} />; })}</div>
              <p className="muted">{bn ? `${digits(x.left, lang)} ${x.unitBn} আছে · দিনে প্রায় ${digits(x.perDay, lang)}` : `${x.left} ${x.unitEn} left · about ${x.perDay} a day`}</p>
              <div className="lv-shelf-act">
                <Action tone="quiet" disabled={!x.left} onClick={() => live.sell(x.id, 10)}>{bn ? `${digits(10, lang)} ${x.unitBn} বিক্রি` : `Sell 10 ${x.unitEn}`}</Action>
                {x.ordered ? <span className="lv-ok">{bn ? 'অর্ডারের তালিকায়' : 'On your order list'}</span> : <Action tone={tight ? 'primary' : 'quiet'} onClick={() => setAsk(x)}>{bn ? 'কিনতে পারব?' : 'Can I refill?'}</Action>}
              </div>
            </article>
          );
        })}
      </div>

      <Sheet open={!!ask} onClose={() => setAsk(null)} title={ask ? (bn ? `${ask.bn}: তাক ভরতে পারবেন?` : `${ask.en}: can you refill?`) : ''}
        footer={<><Action tone="quiet" onClick={() => setAsk(null)}>{bn ? 'এখন না' : 'Not now'}</Action><Action tone="primary" onClick={() => { if (ask) live.order(ask.id); setAsk(null); }}>{fine ? (bn ? 'হিসাবে ধরুন' : 'Plan it') : (bn ? 'তবু হিসাবে ধরুন' : 'Plan it anyway')}</Action></>}>
        {ask && (
          <div className="lv-can">
            <dl>
              <div><dt>{bn ? 'মাল লাগবে' : 'You need'}</dt><dd>{digits(ask.full - ask.left, lang)} {bn ? ask.unitBn : ask.unitEn}</dd></div>
              <div><dt>{bn ? `বিল, ${fmtDate(dayDate(7), lang)}` : `Bill on ${fmtDate(dayDate(7), lang)}`}</dt><dd>{taka(bill, lang)}</dd></div>
              <div><dt>{bn ? `এরপর সবচেয়ে কম, ${fmtDate(dayDate(lowDay), lang)}` : `Lowest after that, ${fmtDate(dayDate(lowDay), lang)}`}</dt><dd className={fine ? 'pos' : 'bad'}>{taka(low, lang)}</dd></div>
            </dl>
            <p className={fine ? 'pos' : 'bad'}>{fine
              ? (bn ? 'পারবেন। কোনো দিন নিরাপদ সীমার নিচে নামবে না।' : 'Yes. No day falls below your safe limit.')
              : s.plan ? (bn ? 'পরিকল্পনা A থাকলেও কোনো কোনো দিন নিরাপদ সীমার নিচে নামবে। কম কিনুন বা পরে কিনুন।' : 'Even with plan A, some days fall below your safe limit. Buy less, or later.')
                : (bn ? 'এখন নয়। আগে ক্যাশের ঘাটতি মেটান, তারপর কিনুন।' : 'Not yet. Close the cash gap first, then buy.')}</p>
            {!fine && !s.plan && <a className="link" href="#/app/radar">{bn ? 'ঘাটতির সমাধান দেখুন' : 'See how to close the gap'}</a>}
          </div>
        )}
      </Sheet>
    </div>
  );
}
