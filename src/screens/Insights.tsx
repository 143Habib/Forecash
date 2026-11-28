import { Icon } from '../components/Icon';
import { Listen, Stamp } from '../components/Memo';
import { market, products } from '../data';
import { taka, useLang } from '../i18n';

export function Insights() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const best = products.reduce((a, p) => ((p.price - p.cost) / p.price > (a.price - a.cost) / a.price ? p : a));
  return (
    <div className="page">
      <section className="fig">
        <div>
          <span className="fig-label"><Icon name="chart" size={20} /> {bn ? 'সবচেয়ে লাভজনক: কটন টুইল' : 'Best margin: cotton twill'}</span>
          <b className="fig-num">{Math.round(((best.price - best.cost) / best.price) * 100)}%</b>
        </div>
        <div className="fig-side">
          <Listen text={{ en: 'Cotton twill earns you twenty one percent. Cotton yarn is up six percent this month, so raise the twill price by fifteen taka for new orders.', bn: 'কটন টুইলে আপনার লাভ একুশ শতাংশ। এ মাসে সুতার দাম ছয় শতাংশ বেড়েছে, তাই নতুন অর্ডারে টুইলের দাম পনেরো টাকা বাড়ান।' }} />
          <Stamp kind="watch" big land label={bn ? 'সুতা +৬%' : 'Yarn +6%'} />
        </div>
      </section>

      <div className="split">
        <section className="block">
          <div className="block-h"><h2><Icon name="coins" /> {bn ? 'পণ্য ও লাভ' : 'Products & margins'}</h2></div>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>{bn ? 'পণ্য' : 'Product'}</th><th className="num">{bn ? 'খরচ' : 'Cost'}</th><th className="num">{bn ? 'দাম' : 'Price'}</th><th className="num">{bn ? 'লাভ' : 'Margin'}</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.name}><td><b>{p.name}</b></td><td className="num mono">{taka(p.cost, lang)}</td><td className="num mono">{taka(p.price, lang)}</td>
                    <td className="num mono">{Math.round(((p.price - p.cost) / p.price) * 100)}%</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted small">{bn ? 'ব্রেক-ইভেনে পরিবহন ও হ্যান্ডলিংয়ের জন্য প্রায় ৪% ধরা হয়েছে (নমুনা অনুমান)।' : 'Break-even allows about 4% for transport and handling (sample assumption).'}</p>
        </section>
        <section className="block">
          <div className="block-h"><h2><Icon name="globe" /> {bn ? 'বাজারের খবর' : 'Market watch'}</h2><span className="muted small">{bn ? 'সূত্রসহ' : 'With sources'}</span></div>
          <ul className="mlist">
            {market.map((m) => (
              <li key={m.item}><b>{m.item}</b><span className={`move ${m.tone === 'warn' ? 'neg' : m.tone === 'good' ? 'pos' : ''}`}>{m.move}</span><p>{m.note}</p></li>
            ))}
          </ul>
        </section>
      </div>

      <section className="block">
        <div className="block-h"><h2><Icon name="spark" /> {bn ? 'তিনটি পথ' : 'Three ways forward'}</h2><span className="muted small">{bn ? 'শুধু আপনার নিজের হিসাব থেকে · সিদ্ধান্ত আপনার' : 'From your own figures only · you decide'}</span></div>
        <div className="abc">
          <div><Stamp kind="ok" label={bn ? 'A · নিরাপদ' : 'A · Safe'} /><p>{bn ? 'নতুন অর্ডারে টুইলের দাম ১৫ টাকা বাড়ান। লাভ ২১%-এ থাকবে।' : 'Raise twill by Tk 15 for new orders to absorb the yarn increase. Margin stays at 21%.'}</p></div>
          <div><Stamp kind="watch" label={bn ? 'B · মাঝামাঝি' : 'B · Balanced'} /><p>{bn ? 'দাম একই রাখুন; করিম টেক্সটাইলকে পরের দুটি বিলে ৩০ দিন সময় চান।' : 'Keep prices; ask Karim Textile for 30-day terms on the next two bills.'}</p></div>
          <div><Stamp kind="info" label={bn ? 'C · বৃদ্ধি' : 'C · Growth'} /><p>{bn ? 'লোটাস অ্যাপারেলের নতুন অর্ডার নিন শুধু ৩০% অগ্রিম পেলে।' : 'Take the Lotus Apparel repeat order only with a 30% advance payment.'}</p></div>
        </div>
      </section>
    </div>
  );
}
