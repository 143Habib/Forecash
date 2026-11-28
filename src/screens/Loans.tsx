import { Icon } from '../components/Icon';
import { Listen, Stamp } from '../components/Memo';
import { loans } from '../data';
import { taka, useLang } from '../i18n';

export function Loans() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  return (
    <div className="page">
      <section className="fig">
        <div>
          <span className="fig-label"><Icon name="bank" size={20} /> {bn ? '“৯% ফ্ল্যাট” ঋণের আসল বার্ষিক খরচ' : 'What a “9% flat” loan really costs a year'}</span>
          <b className="fig-num neg">17.7%</b>
        </div>
        <div className="fig-side">
          <Listen text={{ en: 'A nine percent flat loan really costs seventeen point seven percent a year. The bank SME loan is the best fit, at sixteen point six percent.', bn: 'নয় শতাংশ ফ্ল্যাট ঋণের আসল বার্ষিক খরচ সাড়ে সতেরো শতাংশের বেশি। ব্যাংকের এসএমই ঋণ সবচেয়ে উপযুক্ত।' }} />
          <button className="btn ghost"><Icon name="camera" size={18} /> {bn ? 'অফার লেটারের ছবি' : 'Photograph an offer letter'}</button>
        </div>
      </section>

      <div className="plans">
        {loans.map((l, i) => (
          <article key={l.lender} className={`quote-slip ${l.verdict}`}>
            {l.verdict === 'best' ? <Stamp kind="best" land delay={200} tilt={6} />
              : l.verdict === 'trap' ? <Stamp kind="trap" land delay={420} tilt={-6} />
              : <Stamp kind="watch" label={bn ? 'খুব ছোট' : 'Too small'} land delay={640} tilt={4} />}
            <span className="serial">{bn ? 'অফার' : 'Offer'} {i + 1}</span>
            <h3>{l.lender}</h3>
            <div className="rate">
              <b>{l.effective}%</b>
              <span className="muted">{bn ? 'আসল বার্ষিক খরচ' : 'true yearly cost'}</span>
            </div>
            <p className="muted">{l.verdict === 'trap' ? <><s>{l.type}</s> · {bn ? 'দেখতে কম, আসলে বেশি' : 'looks cheap, costs more'}</> : l.type}</p>
            <dl className="fields">
              <dt>{bn ? 'পরিমাণ' : 'Amount'}</dt><dd className="num">{taka(l.amount, lang)}</dd>
              <dt>{bn ? 'ফি' : 'Fee'}</dt><dd className="num">{taka(l.fee, lang)}</dd>
              <dt>{bn ? 'মোট খরচ' : 'Total cost'}</dt><dd className="num">{taka(l.total, lang)}</dd>
            </dl>
            <p><b>{l.note}</b></p>
          </article>
        ))}
      </div>
      <p className="muted small">{bn ? 'বার্ষিক হারে ফি ও সুদ হিসাবের ধরন যোগ করা হয়। Forecash কখনো ঋণের আবেদন করে না। (প্রোটোটাইপ: নমুনা অফার।)' : 'The yearly rate includes fees and how interest is charged. Forecash never applies for a loan for you. (Prototype: sample offers.)'}</p>
    </div>
  );
}
