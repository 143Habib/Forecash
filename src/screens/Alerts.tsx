import { Icon } from '../components/Icon';
import { Listen, Stamp, type StampKind } from '../components/Memo';
import { alerts } from '../data';
import { useLang } from '../i18n';

const KIND: Record<string, StampKind> = { Alert: 'short', Watch: 'watch', Reminder: 'due', Info: 'info' };
const BN: Record<string, string> = { Alert: 'সতর্ক', Watch: 'নজরে', Reminder: 'মনে করান', Info: 'তথ্য' };

export function Alerts() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  return (
    <div className="page">
      <section className="fig">
        <div>
          <span className="fig-label"><Icon name="bell" size={20} /> {bn ? 'নতুন সতর্কতা' : 'New alerts'}</span>
          <b className="fig-num">2</b>
        </div>
        <div className="fig-side">
          <Listen text={{ en: 'Two new alerts. Cash falls below your reserve on Friday the fourth of December. Nupur Boutique is twelve days overdue.', bn: 'দুটি নতুন সতর্কতা। চার ডিসেম্বর শুক্রবার ক্যাশ রিজার্ভের নিচে নামবে। নুপুর বুটিক বারো দিন দেরি করছে।' }} />
        </div>
      </section>
      <section className="block">
        <div className="block-h"><h2><Icon name="bell" /> {bn ? 'সব সতর্কতা' : 'All alerts'}</h2><span className="muted small">{bn ? 'অ্যাপে, ফোনে, টেলিগ্রাম বা ইমেইলে' : 'In the app, on your phone, Telegram or email'}</span></div>
        <ul className="alerts">
          {alerts.map((a, i) => (
            <li key={a.title}>
              <span><Stamp kind={KIND[a.level]} label={bn ? BN[a.level] : a.level} tilt={i % 2 ? 3 : -4} /></span>
              <div><b>{a.title}</b><p>{a.body}</p></div>
              <small>{a.time}</small>
            </li>
          ))}
        </ul>
      </section>
      <section className="block">
        <div className="block-h"><h2><Icon name="check" /> {bn ? 'সতর্কতা কীভাবে আসে' : 'How alerts behave'}</h2></div>
        <ul className="checks">
          <li><Icon name="clock" /> {bn ? 'রাত ৯টা থেকে সকাল ৮টা চুপ' : 'Quiet hours 9 pm to 8 am'}</li>
          <li><Icon name="bell" /> {bn ? 'প্রতিটি ঘাটতির জন্য একবার, পরিস্থিতি খারাপ হলে আবার' : 'One alert per cash gap, sent again only if it clearly gets worse'}</li>
          <li><Icon name="lock" /> {bn ? 'প্রাইভেসি মোড: লক স্ক্রিনে কোনো টাকার অঙ্ক নয়' : 'Privacy mode: no amounts on the lock screen'}</li>
          <li><Icon name="speaker" /> {bn ? 'চাইলে সতর্কতা পড়ে শোনানো হয়' : 'Alerts can be read aloud'}</li>
        </ul>
      </section>
    </div>
  );
}
