import { printPage } from '../phone';
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Icon, Logo } from '../components/Icon';
import { Stamp } from '../components/Memo';
import { Fold } from '../components/Simple';
import { Action, Figure, SectionHead, Seg, ThumbBar } from '../components/Kit';
import { sampleOnly, toast } from '../components/Toast';
import { dayDate, passport } from '../data';
import { digits, fmtDate, taka, useLang } from '../i18n';

// A decorative QR-style pattern. The real passport QR (built in the build phase) links to a verification page.
function QrArt({ label }: { label: string }) {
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
    <svg viewBox="-1 -1 23 23" className="qr" role="img" aria-label={label}>
      {cells.map(([r, c]) => <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" />)}
      {finder(0, 0)}{finder(14, 0)}{finder(0, 14)}
    </svg>
  );
}

/** Fine engraved lines, as on real identity papers. */
function Guilloche() {
  const line = (k: number) => {
    let d = '';
    for (let x = -10; x <= 610; x += 12) d += `${d ? 'L' : 'M'}${x} ${(200 + (k - 13) * 13 + Math.sin(x / 62 + k * 0.42) * (26 + k * 1.4) + Math.sin(x / 23 - k * 0.3) * 7).toFixed(1)}`;
    return d;
  };
  return <svg className="guilloche" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{Array.from({ length: 26 }, (_, k) => <path key={k} d={line(k)} />)}</svg>;
}

export function Passport() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const [revoked, setRevoked] = useState(false);
  const [asking, setAsking] = useState(false);
  const [side, setSide] = useState<'mine' | 'lender'>('mine');
  const doc = useRef<HTMLDivElement>(null);
  const until = fmtDate(dayDate(passport.expiresDay), lang, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const left = passport.expiresDay;

  const print = () => {
    const root = document.documentElement;
    root.classList.add('print-passport');
    const done = () => { root.classList.remove('print-passport'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    printPage();
    window.setTimeout(done, 1500);
  };

  // The paper leans towards the finger or pointer, and the foil strip catches the light as it does.
  const lean = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    doc.current?.style.setProperty('--lx', x.toFixed(3));
    doc.current?.style.setProperty('--ly', y.toFixed(3));
  };
  const rest = () => { doc.current?.style.removeProperty('--lx'); doc.current?.style.removeProperty('--ly'); };
  const lender = side === 'lender';

  return (
    <div className="page cols flip passport">
      <div className="col-b">
        <div className="doc-scene" data-tour="passport" onPointerMove={lean} onPointerLeave={rest} onPointerCancel={rest}>
          <div ref={doc} className={`doc${lender ? ' turned' : ''}${revoked ? ' revoked' : ''}`}>
            <section className="doc-face front" inert={lender} aria-label={bn ? 'ক্যাশ-ফ্লো পাসপোর্ট' : 'Cash-flow passport'}>
              <Guilloche />
              <span className="foil" aria-hidden="true" />
              <header><Logo size={36} /><div><b>{bn ? 'ক্যাশ-ফ্লো পাসপোর্ট' : 'Cash-flow passport'}</b><small>{bn ? passport.periodBn : passport.period}</small></div></header>
              <h2>{bn ? 'রহিম গার্মেন্টস' : 'Rahim Garments'}</h2>
              <dl className="doc-facts">
                <div><dt>{bn ? 'আয়' : 'Money in'}</dt><dd>{taka(passport.moneyIn, lang)}</dd></div>
                <div><dt>{bn ? 'খরচ' : 'Money out'}</dt><dd>{taka(passport.moneyOut, lang)}</dd></div>
                <div><dt>{bn ? 'সময়মতো' : 'On time'}</dt><dd>{digits(`${passport.onTime}%`, lang)}</dd></div>
                <div><dt>{bn ? 'হিসাব' : 'Records'}</dt><dd>{digits(passport.records, lang)}{bn ? 'টি, ১টি সংশোধিত' : `, ${passport.edited} corrected`}</dd></div>
              </dl>
              <div className="doc-foot">
                <QrArt label={bn ? 'নমুনা যাচাই কোড' : 'Sample verification code'} />
                <div>
                  {revoked ? <Stamp kind="short" label={bn ? 'বাতিল' : 'Revoked'} /> : <Stamp kind="signed" />}
                  <p>{bn ? <><b>{until}</b> পর্যন্ত বৈধ</> : <>Valid until <b>{until}</b></>}</p>
                  <span className="doc-life" style={{ '--v': revoked ? 0 : 100 } as CSSProperties} aria-hidden="true"><i /></span>
                  <small>{revoked
                    ? (bn ? 'বাতিল করা হয়েছে · ঋণদাতা আর যাচাই করতে পারবেন না' : 'Revoked · lenders can no longer verify it')
                    : (bn ? `মেয়াদ শেষ হতে ${digits(left, lang)} দিন বাকি` : `${left} days left before it expires`)}</small>
                </div>
              </div>
              <p className="mrz" aria-hidden="true">{`P<BGDRAHIM<GARMENTS${'<'.repeat(30)}`}<br />{`${passport.code.replace('-', '')}<${passport.records}<${passport.onTime}${'<'.repeat(36)}`}</p>
              {revoked && <span className="doc-void" aria-hidden="true">{bn ? 'বাতিল' : 'Revoked'}</span>}
            </section>

            <section className="doc-face back" inert={!lender} aria-label={bn ? 'যাচাই পাতার নমুনা' : 'Sample verify page'}>
              <Guilloche />
              <header><span className={`doc-check${revoked ? ' bad' : ''}`}><Icon name={revoked ? 'x' : 'check'} size={26} strokeWidth={2.6} /></span><div><b>{revoked ? (bn ? 'বাতিল' : 'Revoked') : (bn ? 'স্বাক্ষর যাচাই হয়েছে' : 'Signature verified')}</b><small>{bn ? 'কোড' : 'Code'} {passport.code}</small></div></header>
              <h2>{bn ? 'রহিম গার্মেন্টস, কুমিল্লা' : 'Rahim Garments, Cumilla'}</h2>
              <dl className="facts">
                <dt>{bn ? 'সময়কাল' : 'Period'}</dt><dd>{bn ? '৯০ দিন' : '90 days'}</dd>
                <dt>{bn ? 'আয়' : 'Money in'}</dt><dd>{taka(passport.moneyIn, lang)}</dd>
                <dt>{bn ? 'খরচ' : 'Money out'}</dt><dd>{taka(passport.moneyOut, lang)}</dd>
                <dt>{bn ? 'সময়মতো পরিশোধ' : 'Paid on time'}</dt><dd>{digits(`${passport.onTime}%`, lang)}</dd>
                <dt>{bn ? 'অবস্থা' : 'Status'}</dt><dd className={revoked ? 'neg' : 'pos'}>{revoked ? (bn ? 'বাতিল' : 'Revoked') : (bn ? `বৈধ · ${until} পর্যন্ত` : `Valid · until ${until}`)}</dd>
              </dl>
              <p className="note"><Icon name="lock" size={16} /> {bn ? 'শুধু মোট হিসাব। কোনো লেনদেন, গ্রাহকের নাম বা ফোন নম্বর দেখানো হয় না।' : 'Totals only. No transactions, customer names or phone numbers are shown.'}</p>
            </section>
          </div>
        </div>
        <div className="doc-turn no-print">
          <Seg label={bn ? 'কোন পাশ' : 'Which side'} value={side} onChange={setSide} options={[{ id: 'mine', label: bn ? 'আপনার পাসপোর্ট' : 'Your passport' }, { id: 'lender', icon: 'eye', label: bn ? 'ঋণদাতা যা দেখেন' : 'What the lender sees' }]} />
        </div>
      </div>

      <div className="col-a no-print">
        <Figure label={bn ? 'সময়মতো বিল পরিশোধ' : 'Bills paid on time'} value={digits(`${passport.onTime}%`, lang)}
          say={{ en: 'You paid ninety two percent of your bills on time in the last ninety days. Share this signed passport with a bank to ask for a fair loan.', bn: 'গত নব্বই দিনে আপনি বিরানব্বই শতাংশ বিল সময়মতো দিয়েছেন। ন্যায্য ঋণের জন্য এই স্বাক্ষরিত পাসপোর্ট ব্যাংককে দেখান।' }} />

        <section className="sec share">
          <SectionHead title={bn ? 'ঋণদাতাকে দেখান' : 'Share with a lender'} />
          <div className="act-row even">
            <Action tone="quiet" icon="link" onClick={() => toast(bn ? 'শুধু নমুনা: কোনো লিংক তৈরি হয়নি' : 'Sample only: no link was created')} disabled={revoked}>{bn ? 'লিংক কপি' : 'Copy link'}</Action>
            <Action tone="quiet" icon="print" onClick={print} disabled={revoked}>{bn ? 'প্রিন্ট / PDF' : 'Print / PDF'}</Action>
          </div>
        </section>
        <ThumbBar><Action size="lg" block icon="shield" onClick={() => sampleOnly(bn, 'made')}>{bn ? 'পাসপোর্ট তৈরি করুন' : 'Create passport'}</Action></ThumbBar>

        <div className="folds">
          <Fold icon="bank" title={bn ? 'এটি কীভাবে কাজ করে' : 'How it works'}>
            <ol className="steps">
              <li>{bn ? 'সময় বাছুন: ৩০, ৯০ বা ১৮০ দিন' : 'Choose the period: 30, 90 or 180 days'}</li>
              <li>{bn ? 'Forecash আপনার হিসাবের সারাংশে স্বাক্ষর করে' : 'Forecash signs a summary of your records'}</li>
              <li>{bn ? 'লিংক পাঠান বা QR প্রিন্ট করে ব্যাংক বা এনজিওকে দিন' : 'Send the link or print the QR for a bank, MFI or NGO'}</li>
              <li>{bn ? 'যেকোনো সময় বাতিল করুন; ৯০ দিনে মেয়াদ শেষ' : 'Revoke it any time; it also expires after 90 days'}</li>
            </ol>
            <p className="note">{bn ? 'ঋণদাতা কোডটি স্ক্যান করে স্বাক্ষর, মেয়াদ ও বাতিল হয়েছে কি না দেখে নেন। শুধু মোট হিসাব দেখানো হয়।' : 'A lender scans the code to check the signature, the expiry date and whether you revoked it. Only totals are shared.'}</p>
            <p className="note">{bn ? 'প্রোটোটাইপ: স্বাক্ষর, QR যাচাই ও মেয়াদ বিল্ড পর্বে তৈরি হবে।' : 'Prototype: the signature, QR check and expiry are built in the build phase.'}</p>
          </Fold>
        </div>
        {revoked
          ? <div className="act-row between"><Stamp kind="short" label={bn ? 'বাতিল' : 'Revoked'} /><Action tone="text" size="sm" onClick={() => setRevoked(false)}>{bn ? 'নমুনা ফিরিয়ে আনুন' : 'Restore the sample'}</Action></div>
          : asking
            ? (
              <div className="confirm">
                <p>{bn ? 'বাতিল করলে আগের লিংক ও QR আর কাজ করবে না।' : 'The old link and QR stop working.'}</p>
                <Action tone="danger" size="sm" onClick={() => { setRevoked(true); setAsking(false); setSide('mine'); toast(bn ? 'বাতিল হয়েছে · শুধু নমুনা' : 'Revoked · sample only'); }}>{bn ? 'হ্যাঁ, বাতিল করুন' : 'Yes, revoke'}</Action>
                <Action tone="quiet" size="sm" onClick={() => setAsking(false)}>{bn ? 'রেখে দিন' : 'Keep it'}</Action>
              </div>
            )
            : <Action tone="text" size="sm" className="to-danger" onClick={() => setAsking(true)}>{bn ? 'এই পাসপোর্ট বাতিল করুন' : 'Revoke this passport'}</Action>}
      </div>
    </div>
  );
}
