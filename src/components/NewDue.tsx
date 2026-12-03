// Write a new due, and see exactly what the customer's phone would show. You send it; Forecash does not.
import { useState } from 'react';
import { HowItWorks } from './HowItWorks';
import { Action, Seg, Sheet } from './Kit';
import { toast } from './Toast';
import { customers } from '../data';
import { taka, useLang } from '../i18n';
import { live, useLive } from '../live';

const NOTES = [1000, 500, 100, 50];

export function NewDue() {
  const { lang } = useLang(); const bn = lang === 'bn';
  const s = useLive();
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState(customers[0].name);
  const [sum, setSum] = useState(0);
  const [msg, setMsg] = useState<'bn' | 'en'>('bn');
  const c = customers.find((x) => x.name === who)!;
  const total = c.due + s.dues.filter((d) => d.name === who).reduce((a, d) => a + d.amount, 0) + sum;
  const text = msg === 'bn'
    ? `রহিম গার্মেন্টস: আজ বাকি ${taka(sum, 'bn')}। আপনার মোট বাকি ${taka(total, 'bn')}। ভুল মনে হলে জানাবেন। ধন্যবাদ।`
    : `Rahim Garments: ${taka(sum)} added to your account today. Total due ${taka(total)}. Tell us if this looks wrong. Thank you.`;
  const keep = () => { live.due({ name: c.name, nameBn: c.nameBn, amount: sum }); setOpen(false); setSum(0); toast(bn ? 'বাকির খাতায় উঠেছে · শুধু নমুনা: কিছু পাঠানো হয়নি' : 'In the dues book · sample only: nothing was sent'); };
  return (
    <>
      <Action icon="add" onClick={() => setOpen(true)}>{bn ? 'নতুন বাকি' : 'New due'}</Action>
      <Sheet open={open} onClose={() => setOpen(false)} size="lg" title={bn ? 'কে বাকিতে নিল?' : 'Who took it on credit?'}
        footer={<><HowItWorks flow="due" /><Action disabled={!sum} icon="check" onClick={keep}>{bn ? 'খাতায় রাখুন' : 'Keep it'}</Action></>}>
        <div className="lv-due">
          <div className="lv-due-l">
            <div className="lv-who" role="radiogroup" aria-label={bn ? 'গ্রাহক' : 'Customer'}>
              {customers.map((x) => <button key={x.name} role="radio" aria-checked={x.name === who} onClick={() => setWho(x.name)}><span aria-hidden="true">{(bn ? x.nameBn : x.name).slice(0, 1)}</span>{bn ? x.nameBn : x.name}</button>)}
            </div>
            <div className="lv-due-sum"><b className="lv-sum" aria-live="polite">{taka(sum, lang)}</b>{sum > 0 && <Action tone="text" size="sm" onClick={() => setSum(0)}>{bn ? 'মুছুন' : 'Clear'}</Action>}</div>
            <div className="lv-notes four">{NOTES.map((v) => <Action key={v} tone="quiet" onClick={() => setSum((x) => Math.min(500_000, x + v))}>+{taka(v, lang)}</Action>)}</div>
          </div>
          <div className="lv-sms">
            <Seg small label={bn ? 'বার্তার ভাষা' : 'Message language'} value={msg} onChange={setMsg} options={[{ id: 'bn', label: 'বাংলা' }, { id: 'en', label: 'English' }]} />
            <div className="lv-sms-phone"><small>{bn ? `${c.nameBn}-এর ফোনে` : `On ${c.name}’s phone`}</small><p lang={msg} className={sum ? '' : 'wait'}>{sum ? text : (bn ? 'নোটে চাপলে এখানে বার্তাটা দেখা যাবে।' : 'Tap a note and the message appears here.')}</p></div>
          </div>
        </div>
      </Sheet>
    </>
  );
}
