import { Icon } from '../components/Icon';
import { CountUp, DayStrip, Listen, Stamp } from '../components/Memo';
import { RESERVE, START_CASH, customers, project, realistic } from '../data';
import { taka, useLang } from '../i18n';

const values = project(realistic);
const lowest = Math.min(...values);

export function Today() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const owed = customers.reduce((s, c) => s + c.due, 0);
  const say = {
    en: `Good morning, Rahim. You have ${START_CASH.toLocaleString('en-IN')} taka today. On Friday the fourth of December, the fabric bill takes your cash below your safety reserve. A rescue plan is ready.`,
    bn: 'শুভ সকাল, রহিম। আজ আপনার হাতে দেড় লাখ টাকা আছে। চার ডিসেম্বর শুক্রবার কাপড়ের বিলের কারণে ক্যাশ রিজার্ভের নিচে নেমে যাবে। সমাধানের পরিকল্পনা তৈরি আছে।',
  };

  return (
    <div className="page">
      <section className="fig" aria-label={bn ? 'আজকের ক্যাশ' : 'Cash today'}>
        <div>
          <span className="fig-label"><Icon name="coins" size={20} /> {bn ? 'শুভ সকাল, রহিম। আজ হাতে আছে' : 'Good morning, Rahim. Cash in hand'}</span>
          <CountUp className="fig-num" value={START_CASH} />
        </div>
        <div className="fig-side">
          <Listen text={say} />
          <Stamp kind="short" big land label={bn ? 'ঘাটতি · ৪ ডিসে' : 'Short · Fri 4 Dec'} tilt={-5} delay={500} />
        </div>
      </section>

      <div className="notice short" role="status">
        <Icon name="alert" size={26} />
        <div>
          <b>{bn ? '৪ ডিসেম্বর ক্যাশ ৳৫০,০০০ রিজার্ভের নিচে নামবে' : `Cash falls below your ${taka(RESERVE)} reserve on Fri 4 Dec`}</b>
          <span>{bn ? 'করিম টেক্সটাইলের বিল (৳৪,২০,০০০) ঢাকা ফ্যাশনের টাকা আসার আগেই দিতে হবে।' : 'The Karim Textile bill (Tk 4,20,000) is due before Dhaka Fashion usually pays.'}</span>
        </div>
        <a className="btn danger" href="#/app/radar"><Icon name="spark" size={18} /> {bn ? 'ঘাটতি মেটান' : 'Fix this gap'}</a>
      </div>

      <section className="block">
        <div className="block-h">
          <h2><Icon name="radar" /> {bn ? 'আগামী ৩০ দিন' : 'Next 30 days'}</h2>
          <span className="muted small">{bn ? 'যেকোনো দিনে আঙুল রাখুন' : 'Touch or drag across any day'} · {bn ? 'সর্বনিম্ন' : 'lowest'} <b className="neg num">{taka(lowest, lang)}</b></span>
        </div>
        <DayStrip values={values} />
      </section>

      <div className="split">
        <section className="block">
          <div className="block-h"><h2><Icon name="chart" /> {bn ? 'এই মাস' : 'This month'}</h2></div>
          <ul className="ledger">
            <li><span className="ic"><Icon name="arrow" /></span><span className="lbl"><b>{bn ? 'আয়' : 'Money in'}</b><small>{bn ? 'অক্টোবরের চেয়ে ৮% বেশি' : '+8% on October'}</small></span><span className="amt pos">{taka(412_000, lang)}</span><span /></li>
            <li><span className="ic"><Icon name="send" /></span><span className="lbl"><b>{bn ? 'খরচ' : 'Money out'}</b><small>{bn ? 'খরচের ৬১% কাপড়' : 'Fabric is 61% of spending'}</small></span><span className="amt">{taka(386_450, lang)}</span><span /></li>
            <li><span className="ic"><Icon name="users" /></span><span className="lbl"><b>{bn ? 'গ্রাহকের বাকি' : 'Customers owe you'}</b><small>{bn ? '১ জন দেরি করছেন' : '1 customer is overdue'}</small></span><span className="amt">{taka(owed, lang)}</span><Stamp kind="due" tilt={-3} /></li>
          </ul>
        </section>
        <section className="block">
          <div className="block-h"><h2><Icon name="tear" /> {bn ? 'সাম্প্রতিক মেমো' : 'Latest memos'}</h2><a className="link" href="#/app/add">{bn ? 'যোগ করুন' : 'Add'}</a></div>
          <ul className="ledger">
            <li><span className="ic"><Icon name="sms" /></span><span className="lbl"><b>{bn ? 'রহিম · বিকাশ' : 'Rahim · bKash'}</b><small>Wed 25 Nov</small></span><span className="amt pos">+{taka(12_000, lang)}</span><Stamp kind="paid" tilt={3} /></li>
            <li><span className="ic"><Icon name="bolt" /></span><span className="lbl"><b>{bn ? 'বিদ্যুৎ বিল' : 'Electricity bill'}</b><small>Fri 27 Nov</small></span><span className="amt">−{taka(1_850, lang)}</span><Stamp kind="due" tilt={-2} /></li>
            <li><span className="ic"><Icon name="shop" /></span><span className="lbl"><b>{bn ? 'দোকান ভাড়া' : 'Shop rent'}</b><small>Sat 21 Nov</small></span><span className="amt">−{taka(5_000, lang)}</span><Stamp kind="paid" tilt={-4} /></li>
          </ul>
        </section>
      </div>
    </div>
  );
}
