import { Icon, Logo } from '../components/Icon';
import { Listen, Serial, Stamp } from '../components/Memo';
import { passport } from '../data';
import { taka, useLang } from '../i18n';

// A decorative QR-style pattern. The real passport QR (built in the build phase) links to a verification page.
function QrArt() {
  const cells: [number, number][] = [];
  let seed = 7;
  const inFinder = (r: number, c: number) => (r < 8 && c < 8) || (r < 8 && c > 12) || (r > 12 && c < 8);
  for (let r = 0; r < 21; r++) {
    for (let c = 0; c < 21; c++) {
      seed = (seed * 9301 + 49297) % 233280;
      if (!inFinder(r, c) && seed / 233280 > 0.52) cells.push([r, c]);
    }
  }
  const finder = (x: number, y: number) => (
    <g key={`f${x}${y}`}>
      <rect x={x} y={y} width="7" height="7" />
      <rect x={x + 1} y={y + 1} width="5" height="5" className="qr-bg" />
      <rect x={x + 2} y={y + 2} width="3" height="3" />
    </g>
  );
  return (
    <svg viewBox="-1 -1 23 23" className="qr" aria-label="Sample verification code">
      {cells.map(([r, c]) => <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" />)}
      {finder(0, 0)}{finder(14, 0)}{finder(0, 14)}
    </svg>
  );
}

export function Passport() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  return (
    <div className="page">
      <section className="fig">
        <div>
          <span className="fig-label"><Icon name="shield" size={20} /> {bn ? 'সময়মতো বিল পরিশোধ' : 'Bills paid on time'}</span>
          <b className="fig-num">{passport.onTime}%</b>
        </div>
        <div className="fig-side">
          <Listen text={{ en: 'You paid ninety two percent of your bills on time in the last ninety days. Share this signed passport with a bank to ask for a fair loan.', bn: 'গত নব্বই দিনে আপনি বিরানব্বই শতাংশ বিল সময়মতো দিয়েছেন। ন্যায্য ঋণের জন্য এই স্বাক্ষরিত পাসপোর্ট ব্যাংককে দেখান।' }} />
        </div>
      </section>

      <div className="split">
        <section className="cert sheet plain yellow" aria-label={bn ? 'ক্যাশ-ফ্লো পাসপোর্ট' : 'Cash-flow passport'}>
          <span className="seal"><Stamp kind="signed" big land delay={300} tilt={-9} /></span>
          <div className="cert-h"><Logo size={34} /><div><b>{bn ? 'ক্যাশ-ফ্লো পাসপোর্ট' : 'Cash-flow passport'}</b><small>{bn ? 'রহিম গার্মেন্টস' : 'Rahim Garments'} · {passport.period}</small></div></div>
          <Serial n="FC-2026-0028" prefix={bn ? 'সনদ' : 'Cert.'} />
          <dl className="fields">
            <dt>{bn ? 'আয়' : 'Money in'}</dt><dd className="num">{taka(passport.moneyIn, lang)}</dd>
            <dt>{bn ? 'খরচ' : 'Money out'}</dt><dd className="num">{taka(passport.moneyOut, lang)}</dd>
            <dt>{bn ? 'সময়মতো' : 'On time'}</dt><dd className="num">{passport.onTime}%</dd>
            <dt>{bn ? 'মেমো' : 'Records'}</dt><dd>{passport.records}{bn ? 'টি, কোনোটি বদলানো হয়নি' : ', none edited'}</dd>
          </dl>
          <div className="cert-f"><QrArt /><p className="muted small">{bn ? 'ঋণদাতা কোডটি স্ক্যান করে স্বাক্ষর, মেয়াদ ও বাতিল হয়েছে কি না দেখে নেন। শুধু মোট হিসাব দেখানো হয়।' : 'A lender scans the code to check the signature, the expiry date and whether you revoked it. Only totals are shared.'}</p></div>
        </section>
        <section className="block">
          <div className="block-h"><h2><Icon name="bank" /> {bn ? 'ঋণদাতাকে দেখান' : 'Share with a lender'}</h2></div>
          <ol className="steps">
            <li>{bn ? 'সময় বাছুন: ৩০, ৯০ বা ১৮০ দিন' : 'Choose the period: 30, 90 or 180 days'}</li>
            <li>{bn ? 'Forecash আপনার হিসাবের সারাংশে স্বাক্ষর করে' : 'Forecash signs a summary of your records'}</li>
            <li>{bn ? 'লিংক পাঠান বা QR প্রিন্ট করে ব্যাংক বা এনজিওকে দিন' : 'Send the link or print the QR for a bank, MFI or NGO'}</li>
            <li>{bn ? 'যেকোনো সময় বাতিল করুন; ৯০ দিনে মেয়াদ শেষ' : 'Revoke it any time; it also expires after 90 days'}</li>
          </ol>
          <div className="row"><button className="btn primary"><Icon name="shield" size={18} /> {bn ? 'পাসপোর্ট তৈরি করুন' : 'Create passport'}</button><button className="btn ghost">{bn ? 'বাতিল' : 'Revoke'}</button></div>
          <p className="muted small">{bn ? 'প্রোটোটাইপ: স্বাক্ষর, QR যাচাই ও মেয়াদ বিল্ড পর্বে তৈরি হবে।' : 'Prototype: the signature, QR check and expiry are built in the build phase.'}</p>
        </section>
      </div>
    </div>
  );
}
