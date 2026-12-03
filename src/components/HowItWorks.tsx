// "How does this work?" One small button, one sheet: what the phone does, what the server will do, what you decide.
import { useState } from 'react';
import { Ico } from './FxBits';
import { Action, Sheet } from './Kit';
import { useLang } from '../i18n';

type Who = 'you' | 'phone' | 'server';
type Step = { who: Who; en: string; bn: string };
const WHO: Record<Who, { icon: string; en: string; bn: string }> = {
  you: { icon: 'users', en: 'You', bn: 'আপনি' }, phone: { icon: 'phone', en: 'Your phone', bn: 'আপনার ফোন' }, server: { icon: 'link', en: 'Forecash server', bn: 'Forecash সার্ভার' },
};

export const FLOWS: Record<string, Step[]> = {
  counter: [
    { who: 'phone', en: 'bKash or Nagad sends its usual SMS. The app reads only payment messages; PIN and OTP messages are thrown away.', bn: 'বিকাশ বা নগদ রোজকার মতো SMS পাঠায়। অ্যাপ শুধু পেমেন্টের SMS পড়ে; PIN আর OTP ফেলে দেয়।' },
    { who: 'phone', en: 'Checks the sender and the transaction number, so a copied or fake SMS is caught.', bn: 'প্রেরক আর লেনদেন নম্বর মেলায়, তাই নকল SMS ধরা পড়ে।' },
    { who: 'phone', en: 'Says the name and amount aloud, even with no internet.', bn: 'নাম আর টাকার অঙ্ক মুখে বলে, নেট না থাকলেও।' },
    { who: 'server', en: 'Adds the sale to your books and redraws the next 30 days.', bn: 'বিক্রিটা খাতায় তোলে, আগামী ৩০ দিন নতুন করে আঁকে।' },
  ],
  goals: [
    { who: 'you', en: 'Choose what you are saving for and tap the notes you can spare.', bn: 'কিসের জন্য জমাবেন বেছে নিন, যে নোট রাখতে পারেন তাতে চাপুন।' },
    { who: 'server', en: 'Marks that money as set aside, so the forecast stops counting it as free cash.', bn: 'ওই টাকা আলাদা বলে ধরে, তাই পূর্বাভাসে খরচের টাকা হিসেবে গোনে না।' },
    { who: 'server', en: 'If saving this week would push a coming day below your safe limit, it says so first.', bn: 'এই সপ্তাহে জমালে সামনের কোনো দিন নিরাপদ সীমার নিচে নামলে আগে জানায়।' },
    { who: 'you', en: 'The money stays in your own drawer or account. Forecash never holds it.', bn: 'টাকা আপনার ড্রয়ার বা অ্যাকাউন্টেই থাকে। Forecash কখনো রাখে না।' },
  ],
  stock: [
    { who: 'you', en: 'Record a sale, by voice or a tap.', bn: 'বিক্রি বলুন বা চাপুন।' },
    { who: 'server', en: 'Takes it off the shelf and works out how many days are left at your usual pace.', bn: 'তাক থেকে কমায়, আর আপনার গতিতে কত দিন চলবে হিসাব করে।' },
    { who: 'server', en: 'Before you order, it puts the supplier’s bill on its real date and checks every day after it.', bn: 'অর্ডারের আগে সরবরাহকারীর বিল ঠিক তারিখে বসিয়ে পরের প্রতিটি দিন দেখে।' },
    { who: 'you', en: 'You place the order yourself, if the month can carry it.', bn: 'মাসটা সামলাতে পারলে অর্ডার আপনিই দেন।' },
  ],
  research: [
    { who: 'you', en: 'Answer three questions. Products, prices and sales are already in your books.', bn: 'তিনটি প্রশ্নের উত্তর দিন। পণ্য, দাম ও বিক্রি আপনার খাতাতেই আছে।' },
    { who: 'server', en: 'The AI searches public pages and maps for shops like yours, and keeps the source and date of every fact.', bn: 'AI খোলা ওয়েব পাতা আর ম্যাপে আপনার মতো দোকান খোঁজে, প্রতিটি তথ্যের উৎস ও তারিখ রাখে।' },
    { who: 'server', en: 'Our own code, not the AI, works out what each move earns or loses and tests it on your next 30 days.', bn: 'কোন কাজে কত লাভ বা ক্ষতি, তা AI নয়, আমাদের কোড হিসাব করে আর আপনার আগামী ৩০ দিনে মেলায়।' },
    { who: 'you', en: 'You decide. Nothing is ordered, sent or changed for you.', bn: 'সিদ্ধান্ত আপনার। আপনার হয়ে কিছু কেনা, পাঠানো বা বদলানো হয় না।' },
  ],
  due: [
    { who: 'you', en: 'Pick the customer and tap the notes.', bn: 'গ্রাহক বাছুন, নোটে চাপুন।' },
    { who: 'server', en: 'Writes it in the dues book and prepares a message in the customer’s language.', bn: 'বাকির খাতায় লেখে, গ্রাহকের ভাষায় একটা বার্তা বানায়।' },
    { who: 'you', en: 'You send it from your own number, or not at all.', bn: 'পাঠালে আপনি নিজের নম্বর থেকে পাঠান, না চাইলে পাঠাবেন না।' },
    { who: 'server', en: 'Learns how late this customer usually pays and uses that in the forecast.', bn: 'এই গ্রাহক সাধারণত কত দেরি করেন শিখে পূর্বাভাসে ধরে।' },
  ],
};

export function HowItWorks({ flow }: { flow: keyof typeof FLOWS }) {
  const { lang } = useLang(); const bn = lang === 'bn';
  const [open, setOpen] = useState(false);
  return (
    <>
      <Action tone="text" icon="eye" onClick={() => setOpen(true)}>{bn ? 'কীভাবে কাজ করে?' : 'How does this work?'}</Action>
      <Sheet open={open} onClose={() => setOpen(false)} title={bn ? 'পেছনে যা ঘটে' : 'What happens behind it'}
        note={bn ? 'এই প্রোটোটাইপে ধাপগুলো নমুনা তথ্যে আপনার ব্রাউজারেই চলে। সার্ভারের অংশ এরপর তৈরি হবে।' : 'In this prototype the steps run in your browser on sample data. The server part is built next.'}>
        <ol className="lv-flow">
          {FLOWS[flow].map((s, i) => (
            <li key={i} className={`by-${s.who}`}><span><Ico name={WHO[s.who].icon} size={20} /></span><div><small>{bn ? WHO[s.who].bn : WHO[s.who].en}</small><p>{bn ? s.bn : s.en}</p></div></li>
          ))}
        </ol>
      </Sheet>
    </>
  );
}
