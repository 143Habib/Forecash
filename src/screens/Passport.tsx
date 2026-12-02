import { useState } from 'react';
import { Icon, Logo } from '../components/Icon';
import { Ico } from '../components/FxBits';
import { Listen, Stamp } from '../components/Memo';
import { sampleOnly, toast } from '../components/Toast';
import { dayDate, passport } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';
import '../extend.css';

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
  const [revoked, setRevoked] = useState(false);
  const [asking, setAsking] = useState(false);
  const until = fmtDate(dayDate(passport.expiresDay), lang, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const left = passport.expiresDay;

  const print = () => {
    const root = document.documentElement;
    root.classList.add('print-passport');
    const done = () => { root.classList.remove('print-passport'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
    window.setTimeout(done, 1500);
  };

  return (
    <div className="page">
      <section className="fig no-print">
        <div>
          <span className="fig-label"><Icon name="shield" size={20} /> {bn ? 'সময়মতো বিল পরিশোধ' : 'Bills paid on time'}</span>
          <b className="fig-num">{digits(`${passport.onTime}%`, lang)}</b>
        </div>
        <div className="fig-side">
          <Listen text={{ en: 'You paid ninety two percent of your bills on time in the last ninety days. Share this signed passport with a bank to ask for a fair loan.', bn: 'গত নব্বই দিনে আপনি বিরানব্বই শতাংশ বিল সময়মতো দিয়েছেন। ন্যায্য ঋণের জন্য এই স্বাক্ষরিত পাসপোর্ট ব্যাংককে দেখান।' }} />
        </div>
      </section>

      <div className="split">
        <section className={`cert${revoked ? ' xt-revoked' : ''}`} aria-label={bn ? 'ক্যাশ-ফ্লো পাসপোর্ট' : 'Cash-flow passport'}>
          <span className="seal">{revoked ? <Stamp kind="short" land label={bn ? 'বাতিল' : 'Revoked'} /> : <Stamp kind="signed" land delay={300} />}</span>
          <div className="cert-h"><Logo size={34} /><div><b>{bn ? 'ক্যাশ-ফ্লো পাসপোর্ট' : 'Cash-flow passport'}</b><small>{bn ? 'রহিম গার্মেন্টস' : 'Rahim Garments'} · {bn ? passport.periodBn : passport.period}</small></div></div>
          <dl className="fields">
            <dt>{bn ? 'আয়' : 'Money in'}</dt><dd className="num">{taka(passport.moneyIn, lang)}</dd>
            <dt>{bn ? 'খরচ' : 'Money out'}</dt><dd className="num">{taka(passport.moneyOut, lang)}</dd>
            <dt>{bn ? 'সময়মতো' : 'On time'}</dt><dd className="num">{digits(`${passport.onTime}%`, lang)}</dd>
            <dt>{bn ? 'হিসাব' : 'Records'}</dt><dd>{digits(passport.records, lang)}{bn ? 'টি, কোনোটি বদলানো হয়নি' : ', none edited'}</dd>
            <dt>{bn ? 'মেয়াদ' : 'Valid until'}</dt><dd>{until}</dd>
          </dl>
          <p className="xt-expiry">
            <Icon name="clock" size={16} />
            {revoked
              ? <span>{bn ? 'বাতিল করা হয়েছে · ঋণদাতা আর যাচাই করতে পারবেন না' : 'Revoked · lenders can no longer verify it'}</span>
              : <span>{bn ? <>মেয়াদ শেষ হতে <b>{digits(left, lang)} দিন</b> বাকি</> : <><b>{left} days</b> left before it expires</>}</span>}
            <span className="muted">· {bn ? 'কোড' : 'Code'} <b>{passport.code}</b></span>
          </p>
          <div className="cert-f"><QrArt /><p className="muted small">{bn ? 'ঋণদাতা কোডটি স্ক্যান করে স্বাক্ষর, মেয়াদ ও বাতিল হয়েছে কি না দেখে নেন। শুধু মোট হিসাব দেখানো হয়।' : 'A lender scans the code to check the signature, the expiry date and whether you revoked it. Only totals are shared.'}</p></div>
        </section>
        <section className="block no-print">
          <div className="block-h"><h2><Icon name="bank" /> {bn ? 'ঋণদাতাকে দেখান' : 'Share with a lender'}</h2></div>
          <ol className="steps">
            <li>{bn ? 'সময় বাছুন: ৩০, ৯০ বা ১৮০ দিন' : 'Choose the period: 30, 90 or 180 days'}</li>
            <li>{bn ? 'Forecash আপনার হিসাবের সারাংশে স্বাক্ষর করে' : 'Forecash signs a summary of your records'}</li>
            <li>{bn ? 'লিংক পাঠান বা QR প্রিন্ট করে ব্যাংক বা এনজিওকে দিন' : 'Send the link or print the QR for a bank, MFI or NGO'}</li>
            <li>{bn ? 'যেকোনো সময় বাতিল করুন; ৯০ দিনে মেয়াদ শেষ' : 'Revoke it any time; it also expires after 90 days'}</li>
          </ol>
          <div className="row">
            <button className="btn primary" onClick={() => sampleOnly(bn, 'made')}><Icon name="shield" size={18} /> {bn ? 'পাসপোর্ট তৈরি করুন' : 'Create passport'}</button>
            <button className="btn ghost" onClick={print} disabled={revoked}><Ico name="print" size={18} /> {bn ? 'প্রিন্ট / PDF' : 'Print / Save PDF'}</button>
            <button className="btn ghost" onClick={() => toast(bn ? 'শুধু নমুনা: কোনো লিংক তৈরি হয়নি' : 'Sample only: no link was created')} disabled={revoked}><Ico name="link" size={18} /> {bn ? 'লিংক কপি' : 'Copy link'}</button>
          </div>
          {revoked
            ? <p className="row small"><Stamp kind="short" label={bn ? 'বাতিল' : 'Revoked'} /> <button className="xt-undo" onClick={() => setRevoked(false)}>{bn ? 'নমুনা ফিরিয়ে আনুন' : 'Restore the sample'}</button></p>
            : asking
              ? (
                <div className="row">
                  <span className="small">{bn ? 'বাতিল করলে আগের লিংক ও QR আর কাজ করবে না।' : 'The old link and QR stop working.'}</span>
                  <button className="btn danger sm" onClick={() => { setRevoked(true); setAsking(false); toast(bn ? 'বাতিল হয়েছে · শুধু নমুনা' : 'Revoked · sample only'); }}>{bn ? 'হ্যাঁ, বাতিল করুন' : 'Yes, revoke'}</button>
                  <button className="btn ghost sm" onClick={() => setAsking(false)}>{bn ? 'রেখে দিন' : 'Keep it'}</button>
                </div>
              )
              : <button className="link" style={{ alignSelf: 'flex-start', color: 'var(--danger)' }} onClick={() => setAsking(true)}>{bn ? 'এই পাসপোর্ট বাতিল করুন' : 'Revoke this passport'}</button>}

          <details className="xt-panel">
            <summary><h2><Icon name="eye" size={18} /> {bn ? 'ঋণদাতা যা দেখেন' : 'What the lender sees'}</h2><span className="xt-chev"><Icon name="arrow" size={16} /></span></summary>
            <div className="xt-body">
              <div className="xt-frame" aria-label={bn ? 'যাচাই পাতার নমুনা' : 'Sample verify page'}>
                <div className="xt-frame-bar"><i /><i /><i /><span>forecash · verify · {passport.code}</span></div>
                <div className="xt-frame-body">
                  <div className="xt-head">
                    <h3>{bn ? 'রহিম গার্মেন্টস, কুমিল্লা' : 'Rahim Garments, Cumilla'}</h3>
                    {revoked ? <Stamp kind="short" label={bn ? 'বাতিল' : 'Revoked'} /> : <Stamp kind="signed" label={bn ? 'স্বাক্ষর যাচাই হয়েছে' : 'Signature verified'} />}
                  </div>
                  <dl className="xt-kv">
                    <dt>{bn ? 'সময়কাল' : 'Period'}</dt><dd>{bn ? '৯০ দিন' : '90 days'}</dd>
                    <dt>{bn ? 'আয় / খরচ' : 'Money in / out'}</dt><dd>{taka(passport.moneyIn, lang)} / {taka(passport.moneyOut, lang)}</dd>
                    <dt>{bn ? 'সময়মতো পরিশোধ' : 'Paid on time'}</dt><dd>{digits(`${passport.onTime}%`, lang)}</dd>
                    <dt>{bn ? 'অবস্থা' : 'Status'}</dt><dd>{revoked ? (bn ? 'বাতিল' : 'Revoked') : (bn ? `বৈধ · ${until} পর্যন্ত` : `Valid · until ${until}`)}</dd>
                  </dl>
                  <p className="xt-note"><Icon name="lock" size={16} /> {bn ? 'শুধু মোট হিসাব। কোনো লেনদেন, গ্রাহকের নাম বা ফোন নম্বর দেখানো হয় না।' : 'Totals only. No transactions, customer names or phone numbers are shown.'}</p>
                </div>
              </div>
            </div>
          </details>
          <p className="muted small">{bn ? 'প্রোটোটাইপ: স্বাক্ষর, QR যাচাই ও মেয়াদ বিল্ড পর্বে তৈরি হবে।' : 'Prototype: the signature, QR check and expiry are built in the build phase.'}</p>
        </section>
      </div>
    </div>
  );
}
