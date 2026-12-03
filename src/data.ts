// Sample business used by the prototype. Every figure here is fictional and fixed:
// the prototype has no backend, no database and no AI. Every user-visible string has a Bangla twin.

export const TODAY = new Date(2026, 10, 28); // 28 Nov 2026
export const RESERVE = 50_000;
export const START_CASH = 150_000;

export const business = {
  name: 'Rahim Garments',
  nameBn: 'রহিম গার্মেন্টস',
  owner: 'Rahim',
  city: 'Cumilla',
  cityBn: 'কুমিল্লা',
  kind: 'Garment supplier',
};

export function dayDate(offset: number): Date {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + offset);
  return d;
}

export type Movement = { day: number; amount: number; label: string; kind: 'in' | 'out' };

// The realistic case: Dhaka Fashion usually pays 8 days after the due date.
export const realistic: Movement[] = [
  { day: 2, amount: -5_000, label: 'Transport & tea', kind: 'out' },
  { day: 6, amount: -420_000, label: 'Karim Textile: fabric bill', kind: 'out' },
  { day: 10, amount: -35_000, label: 'Shop rent', kind: 'out' },
  { day: 12, amount: 80_000, label: 'Dhaka Fashion (expected late)', kind: 'in' },
  { day: 15, amount: -60_000, label: 'Staff wages', kind: 'out' },
  { day: 18, amount: 120_000, label: 'Shapla Traders', kind: 'in' },
  { day: 25, amount: 600_000, label: 'Lotus Apparel export order', kind: 'in' },
];

export const dueDateCase: Movement[] = realistic.map((m) =>
  m.label.startsWith('Dhaka Fashion') ? { ...m, day: 4, label: 'Dhaka Fashion (on due date)' } : m,
);

// Plan A: collect Dhaka Fashion early, split the fabric bill, borrow the cheapest offer that fits.
export const planA: Movement[] = [
  { day: 2, amount: -5_000, label: 'Transport & tea', kind: 'out' },
  { day: 5, amount: 80_000, label: 'Dhaka Fashion (collected early)', kind: 'in' },
  { day: 6, amount: -210_000, label: 'Karim Textile: first half', kind: 'out' },
  { day: 6, amount: 198_000, label: 'Bank SME loan (net of fee)', kind: 'in' },
  { day: 10, amount: -35_000, label: 'Shop rent', kind: 'out' },
  { day: 15, amount: -60_000, label: 'Staff wages', kind: 'out' },
  { day: 18, amount: 120_000, label: 'Shapla Traders', kind: 'in' },
  { day: 25, amount: 600_000, label: 'Lotus Apparel export order', kind: 'in' },
  { day: 26, amount: -210_000, label: 'Karim Textile: second half', kind: 'out' },
];

export function project(moves: Movement[], days = 30): number[] {
  const out: number[] = [];
  let bal = START_CASH;
  for (let d = 0; d <= days; d++) {
    for (const m of moves) if (m.day === d) bal += m.amount;
    out.push(bal);
  }
  return out;
}

export const plans = [
  {
    id: 'A',
    title: 'Collect early, split the bill, borrow the cheapest fit',
    titleBn: 'আগে আদায়, বিল ভাগ, সবচেয়ে সস্তা ঋণ',
    lowest: 118_000,
    closes: 100,
    cost: 'Loan cost Tk 16,925 over 12 months (interest + fee)',
    costBn: '১২ মাসে ঋণের খরচ ৳১৬,৯২৫ (সুদ + ফি)',
    steps: [
      'Remind Dhaka Fashion: Tk 80,000, usually 8 days late',
      'Ask Karim Textile to split Tk 4,20,000 into two parts (4 Dec and 24 Dec)',
      'Take the bank SME loan of Tk 2,00,000: 16.6% true yearly cost',
    ],
    stepsBn: [
      'ঢাকা ফ্যাশনকে মনে করান: ৳৮০,০০০, সাধারণত ৮ দিন দেরিতে দেয়',
      'করিম টেক্সটাইলকে ৳৪,২০,০০০ দুই ভাগে নিতে বলুন (৪ ডিসে ও ২৪ ডিসে)',
      'ব্যাংকের ৳২,০০,০০০ এসএমই ঋণ নিন: আসল বার্ষিক খরচ ১৬.৬%',
    ],
  },
  {
    id: 'B',
    title: 'Collect early and split the bill (no loan)',
    titleBn: 'আগে আদায় ও বিল ভাগ (ঋণ ছাড়া)',
    lowest: -80_000,
    closes: 64,
    cost: 'No interest',
    costBn: 'কোনো সুদ নেই',
    steps: [
      'Remind Dhaka Fashion: Tk 80,000',
      'Ask Karim Textile to split Tk 4,20,000 into two parts',
      'Still Tk 1,30,000 below the safe limit on 13 Dec',
    ],
    stepsBn: [
      'ঢাকা ফ্যাশনকে মনে করান: ৳৮০,০০০',
      'করিম টেক্সটাইলকে ৳৪,২০,০০০ দুই ভাগে নিতে বলুন',
      'তবুও ১৩ ডিসে নিরাপদ সীমার চেয়ে ৳১,৩০,০০০ কম থাকবে',
    ],
  },
];

// `dayOff` is an offset from TODAY, so dates render in the reader's language.
export const drafts = [
  { id: 1, kind: 'Paid', who: 'Shop rent', whoBn: 'দোকান ভাড়া', amount: 5_000, day: 'Mon 23 Nov', dayOff: -5, quote: 'Shombar dokan bhara 5000 taka dilam' },
  { id: 2, kind: 'Paid', who: 'Transport', whoBn: 'যাতায়াত', amount: 300, day: 'Mon 23 Nov', dayOff: -5, quote: 'tarpor transport e 300' },
  { id: 3, kind: 'Received', who: 'Rahim', whoBn: 'রহিম', amount: 12_000, day: 'Wed 25 Nov', dayOff: -3, quote: 'Budhbar Rahim theke 12 hajar pelam' },
  { id: 4, kind: 'Bill to pay', who: 'Electricity', whoBn: 'বিদ্যুৎ বিল', amount: 1_850, day: 'Fri 27 Nov', dayOff: -1, quote: 'Shukrobar biddut bill 1,850' },
  { id: 5, kind: 'Paid', who: 'Tea & snacks', whoBn: 'চা-নাস্তা', amount: 250, day: 'Sat 28 Nov', dayOff: 0, quote: 'Aj cha nasta 250' },
];

export const transcript =
  'Shombar dokan bhara 5000 taka dilam, tarpor transport e 300. Budhbar Rahim theke 12 hajar pelam. Shukrobar biddut bill 1,850. Aj cha nasta 250.';

export const smsFeed = [
  { id: 's1', from: 'bKash', text: 'You have received Tk 12,000.00 from 01XXXXXXX42. TrxID 9KX3T1QZ.', amount: 12_000, who: 'Rahim', state: 'match' },
  { id: 's2', from: 'Nagad', text: 'Cash Out Tk 3,000.00 successful. TxnID 71A9C2.', amount: -3_000, who: 'Cash out', state: 'draft' },
  { id: 's3', from: 'Bank', text: 'Your OTP is ******. Do not share it.', amount: 0, who: '', state: 'dropped' },
];

// Due and expected dates are offsets from TODAY (28 Nov).
export const customers = [
  { name: 'Dhaka Fashion', nameBn: 'ঢাকা ফ্যাশন', due: 80_000, dueOn: '2 Dec', dueDay: 4, habit: 'Usually pays 8 days late', habitBn: 'সাধারণত ৮ দিন দেরিতে দেন', expected: '10 Dec', expectDay: 12, status: 'watch' },
  { name: 'Nupur Boutique', nameBn: 'নুপুর বুটিক', due: 35_000, dueOn: '16 Nov', dueDay: -12, habit: 'Usually pays 5 days late', habitBn: 'সাধারণত ৫ দিন দেরিতে দেন', expected: 'Overdue 12 days', expectDay: null, status: 'remind' },
  { name: 'Shapla Traders', nameBn: 'শাপলা ট্রেডার্স', due: 120_000, dueOn: '16 Dec', dueDay: 18, habit: 'Pays on time', habitBn: 'সময়মতো দেন', expected: '16 Dec', expectDay: 18, status: 'ok' },
  { name: 'Lotus Apparel', nameBn: 'লোটাস অ্যাপারেল', due: 600_000, dueOn: '23 Dec', dueDay: 25, habit: 'New customer', habitBn: 'নতুন গ্রাহক', expected: '23 Dec', expectDay: 25, status: 'ok' },
];

export const loans = [
  { lender: 'Bank SME loan', lenderBn: 'ব্যাংকের এসএমই ঋণ', type: '13.5% a year, reducing balance', typeBn: 'বছরে ১৩.৫%, ক্রমহ্রাসমান স্থিতিতে', amount: 200_000, fee: 2_000, effective: 16.6, total: 16_925, verdict: 'best', note: 'Fits your cash flow · ranked first', noteBn: 'আপনার ক্যাশ-ফ্লোর সাথে মেলে · প্রথম' },
  { lender: 'Quick NBFI loan', lenderBn: 'দ্রুত এনবিএফআই ঋণ', type: '“9% flat” for 12 months', typeBn: '১২ মাসের জন্য “৯% ফ্ল্যাট”', amount: 200_000, fee: 0, effective: 17.5, total: 18_000, verdict: 'trap', note: 'Flat-rate trap: costs more than it looks', noteBn: 'ফ্ল্যাট রেটের ফাঁদ: যা দেখায় তার চেয়ে বেশি খরচ' },
  { lender: 'Supplier finance', lenderBn: 'সরবরাহকারীর বাকি সুবিধা', type: '2% flat for 60 days', typeBn: '৬০ দিনের জন্য ২% ফ্ল্যাট', amount: 175_000, fee: 750, effective: 15.8, total: 4_250, verdict: 'small', note: 'Cheapest, but too small to cover the gap', noteBn: 'সবচেয়ে সস্তা, কিন্তু ঘাটতি মেটাতে খুব ছোট' },
];

export const products = [
  { name: 'Cotton twill (per metre)', nameBn: 'কটন টুইল (প্রতি মিটার)', cost: 300, price: 380, sold: 1_150 },
  { name: 'Denim (per metre)', nameBn: 'ডেনিম (প্রতি মিটার)', cost: 420, price: 495, sold: 640 },
  { name: 'Knit fabric (per kg)', nameBn: 'নিট কাপড় (প্রতি কেজি)', cost: 610, price: 690, sold: 210 },
];

export const market = [
  { item: 'Cotton yarn (30s)', itemBn: 'কটন সুতা (৩০এস)', move: '+6%', note: 'Up this month: your margin on twill drops to 18% if you cannot pass it on', noteBn: 'এ মাসে বেড়েছে: দাম না বাড়ালে টুইলে আপনার লাভ ১৮%-এ নামবে', tone: 'warn' },
  { item: 'USD / BDT', itemBn: 'ডলার / টাকা', move: '+0.4%', note: 'Export order value rises slightly', noteBn: 'রপ্তানি অর্ডারের মূল্য সামান্য বাড়ে', tone: 'good' },
  { item: 'Diesel', itemBn: 'ডিজেল', move: '0%', note: 'No change to transport costs', noteBn: 'পরিবহন খরচে কোনো পরিবর্তন নেই', tone: 'neutral' },
];

export const alerts = [
  { level: 'Alert', title: 'Cash falls below your safe limit on Fri 4 Dec', titleBn: '৪ ডিসে শুক্রবার ক্যাশ নিরাপদ সীমার নিচে নামবে', body: 'The Karim Textile bill (Tk 4,20,000) arrives before Dhaka Fashion pays. A rescue plan is ready.', bodyBn: 'ঢাকা ফ্যাশনের টাকা আসার আগেই করিম টেক্সটাইলের বিল (৳৪,২০,০০০) দিতে হবে। সমাধানের পরিকল্পনা তৈরি আছে।', time: '8:00 am', timeBn: 'সকাল ৮:০০' },
  { level: 'Watch', title: 'Dhaka Fashion may pay late', titleBn: 'ঢাকা ফ্যাশন দেরিতে দিতে পারে', body: 'They usually pay 8 days after the due date. Expected around 10 Dec.', bodyBn: 'তারা সাধারণত শেষ তারিখের ৮ দিন পরে দেন। আনুমানিক ১০ ডিসে।', time: 'Yesterday', timeBn: 'গতকাল' },
  { level: 'Reminder', title: 'Nupur Boutique is 12 days overdue', titleBn: 'নুপুর বুটিক ১২ দিন দেরি করছে', body: 'Tk 35,000. A polite reminder in Bangla is drafted for you to send.', bodyBn: '৳৩৫,০০০। বাংলায় একটি ভদ্র অনুস্মারক তৈরি আছে, আপনি নিজে পাঠাবেন।', time: 'Yesterday', timeBn: 'গতকাল' },
  { level: 'Info', title: 'Weekly summary', titleBn: 'সাপ্তাহিক সারাংশ', body: 'Money in Tk 92,000 · money out Tk 61,450 · 14 new records.', bodyBn: 'আয় ৳৯২,০০০ · খরচ ৳৬১,৪৫০ · ১৪টি নতুন হিসাব।', time: 'Mon', timeBn: 'সোমবার' },
];

export const passport = {
  period: '90 days · 30 Aug to 27 Nov 2026',
  periodBn: '৯০ দিন · ৩০ আগস্ট থেকে ২৭ নভেম্বর ২০২৬',
  moneyIn: 1_158_500, // September, October and November on the Insights screen
  moneyOut: 1_084_200,
  onTime: 92,
  records: 214,
  edited: 1, // the transport record corrected on 27 Nov, see Activity history
  expiresDay: 90, // valid for 90 days from today
  code: 'RG-7Q2M',
};

/* =====================================================================
   Extended sample data for the richer screens. Fictional and fixed.
   ===================================================================== */

// Today · things that need the owner's eye. `href` opens the right screen; '' means a sample-only action.
export const attention = [
  { id: 'collect', icon: 'users', tone: 'watch', title: 'Collect from Dhaka Fashion', titleBn: 'ঢাকা ফ্যাশন থেকে আদায়', sub: 'Tk 80,000 due 2 Dec · usually 8 days late', subBn: '৳৮০,০০০, ২ ডিসে · সাধারণত ৮ দিন দেরি', action: 'Call', actionBn: 'ফোন করুন', href: '' },
  { id: 'overdue', icon: 'clock', tone: 'short', title: 'Nupur Boutique is 12 days overdue', titleBn: 'নুপুর বুটিক ১২ দিন দেরি করছে', sub: 'Tk 35,000 · your oldest unpaid bill', subBn: '৳৩৫,০০০ · সবচেয়ে পুরোনো বাকি বিল', action: 'Remind', actionBn: 'মনে করান', href: '#/app/customers' },
  { id: 'approve', icon: 'check', tone: 'info', title: 'A payment waits for Salma', titleBn: 'একটি পেমেন্ট সালমার অনুমোদনের অপেক্ষায়', sub: 'Electricity · Tk 1,850', subBn: 'বিদ্যুৎ বিল · ৳১,৮৫০', action: 'Review', actionBn: 'দেখুন', href: '#/app/bills' },
  { id: 'gap', icon: 'alert', tone: 'short', title: 'Cash shortfall ahead', titleBn: 'সামনে ক্যাশ ঘাটতি', sub: 'Below your safe limit from Fri 4 Dec', subBn: '৪ ডিসে শুক্রবার থেকে নিরাপদ সীমার নিচে', action: 'See plan', actionBn: 'সমাধান দেখুন', href: '#/app/radar' },
];

// Today · suggestions the assistant prepared. Nothing runs until the owner approves.
export const agentSuggestions = [
  { id: 'a1', icon: 'send', title: 'Send Dhaka Fashion a polite reminder', titleBn: 'ঢাকা ফ্যাশনকে ভদ্র অনুস্মারক পাঠান', why: 'Tk 80,000 lands 8 days sooner if they pay on the due date', whyBn: 'শেষ তারিখে দিলে ৳৮০,০০০ আট দিন আগে আসে', href: '' },
  { id: 'a2', icon: 'sms', title: 'Match bKash Tk 35,000 to Nupur Boutique', titleBn: 'বিকাশের ৳৩৫,০০০ নুপুর বুটিকের বাকির সাথে মেলান', why: 'Arrived today 10:42 · reference “NUPUR” · same amount as the due', whyBn: 'আজ ১০:৪২-এ এসেছে · রেফারেন্স “NUPUR” · বাকির সমান', href: '' },
  { id: 'a3', icon: 'clock', title: 'Ask Karim Textile to take half on 24 Dec', titleBn: 'করিম টেক্সটাইলকে অর্ধেক ২৪ ডিসেম্বরে নিতে বলুন', why: 'Moves Tk 2,10,000 past the export payment on 23 Dec', whyBn: '৳২,১০,০০০ রপ্তানির টাকা আসার (২৩ ডিসে) পরে সরে যায়', href: '#/app/bills' },
];

// Add records · a photographed khata (handwritten notebook) page, read line by line.
export const khataLines = [
  { id: 'k1', hand: '২৬/১১  সুমন স্টোর বাকি  ৪,৫০০', kind: 'due', who: 'Sumon Store owes you', whoBn: 'সুমন স্টোরের বাকি', amount: 4_500, sure: true },
  { id: 'k2', hand: '২৬/১১  সুতা কেনা  ১২,০০০', kind: 'out', who: 'Yarn bought', whoBn: 'সুতা কেনা', amount: 12_000, sure: true },
  { id: 'k3', hand: '২৭/১১  নগদ বিক্রি  ৮,২০০', kind: 'in', who: 'Cash sale', whoBn: 'নগদ বিক্রি', amount: 8_200, sure: true },
  { id: 'k4', hand: '২৭/১১  রিকশা  ১২০', kind: 'out', who: 'Rickshaw', whoBn: 'রিকশা ভাড়া', amount: 120, sure: true },
  { id: 'k5', hand: '২৮/১১  ক..ম  ৩,০০০', kind: 'out', who: 'Name unclear: check it', whoBn: 'নাম অস্পষ্ট: দেখে নিন', amount: 3_000, sure: false },
];

// Add records · a sample bank statement. `match` names the customer due a credit pays.
export const statementRows = [
  { id: 'r1', dayOff: -7, desc: 'BEFTN CR LOTUS APPAREL ADV', amount: 50_000, match: 'Advance on Lotus Apparel’s bill', matchBn: 'লোটাস অ্যাপারেলের বিলের অগ্রিম' },
  { id: 'r2', dayOff: -5, desc: 'CHQ DR 004512 KARIM TEX', amount: -60_000, match: '', matchBn: '' },
  { id: 'r3', dayOff: -4, desc: 'SERVICE CHARGE Q3', amount: -575, match: '', matchBn: '' },
  { id: 'r4', dayOff: -3, desc: 'NPSB CR SHAPLA TRD', amount: 20_000, match: 'Part-pays Shapla Traders’ due', matchBn: 'শাপলা ট্রেডার্সের বাকির আংশিক' },
  { id: 'r5', dayOff: -2, desc: 'ATM WDL CUMILLA', amount: -10_000, match: '', matchBn: '' },
];

export const walletSample = 'You have received Tk 35,000.00 from 01712XXXX87. Ref NUPUR. Fee Tk 0.00. Balance Tk 1,52,340.00. TrxID BKX7Q2M9 at 28/11/2026 10:42';

// Add records · a fake "payment" SMS from a personal number: the fraud shield flags it.
export const fakeSms = { from: '+8801903-XXXXXX', text: 'You have received Tk 25,000.00 from 01811XXXX20. TrxID 8HD2KQ. Sent by mistake, please send it back to this number.' };

// Customers · chance of full payment from past paid bills, and each customer's open bills.
export const customerOdds: Record<string, { chance: number | null; byDay: number; basis: number; bills: { id: string; dayOff: number; amount: number }[] }> = {
  'Dhaka Fashion': { chance: 92, byDay: 12, basis: 11, bills: [{ id: 'INV-1051', dayOff: 4, amount: 80_000 }] },
  'Nupur Boutique': { chance: 61, byDay: 7, basis: 6, bills: [{ id: 'INV-1038', dayOff: -12, amount: 20_000 }, { id: 'INV-1042', dayOff: -12, amount: 15_000 }] },
  'Shapla Traders': { chance: 97, byDay: 18, basis: 14, bills: [{ id: 'INV-1047', dayOff: 18, amount: 120_000 }] },
  'Lotus Apparel': { chance: null, byDay: 25, basis: 0, bills: [{ id: 'EXP-0007', dayOff: 25, amount: 600_000 }] },
};

// Radar · who could be asked for early payment. `from` is the day it lands now (null = not in the forecast), `to` the day if asked.
export const earlyAsk = [
  { id: 'dhaka', name: 'Dhaka Fashion', nameBn: 'ঢাকা ফ্যাশন', amount: 80_000, from: 12 as number | null, to: 5, who: 'Dhaka Fashion', habit: 'Usually pays 8 days late', habitBn: 'সাধারণত ৮ দিন দেরিতে দেন', match: 'Dhaka Fashion' },
  { id: 'nupur', name: 'Nupur Boutique', nameBn: 'নুপুর বুটিক', amount: 35_000, from: null as number | null, to: 3, who: 'Nupur Boutique', habit: '12 days overdue', habitBn: '১২ দিন দেরি', match: '' },
  { id: 'shapla', name: 'Shapla Traders', nameBn: 'শাপলা ট্রেডার্স', amount: 120_000, from: 18 as number | null, to: 9, who: 'Shapla Traders', habit: 'Pays on time', habitBn: 'সময়মতো দেন', match: 'Shapla Traders' },
  { id: 'lotus', name: 'Lotus Apparel (30% advance)', nameBn: 'লোটাস অ্যাপারেল (৩০% অগ্রিম)', amount: 180_000, from: 25 as number | null, to: 7, who: 'Lotus Apparel', habit: 'New customer', habitBn: 'নতুন গ্রাহক', match: 'Lotus Apparel' },
];

// Radar · Eid ul-Fitr 2027 (around 10 Mar 2027; the moon sighting decides). Day offsets from TODAY.
export const eidPlan = {
  eidDay: 102,
  warnDay: 72,
  costs: [
    { en: 'Eid bonus for staff', bn: 'কর্মীদের ঈদ বোনাস', amount: 30_000, icon: 'wage' },
    { en: 'Extra wages (Ramadan overtime)', bn: 'বাড়তি মজুরি (রমজানে ওভারটাইম)', amount: 18_000, icon: 'clock' },
    { en: 'Extra stock for Eid orders', bn: 'ঈদ অর্ডারের বাড়তি মাল', amount: 250_000, icon: 'truck' },
  ],
  extraSales: 210_000,
};

// Insights · six months of money in (Nov matches Today: +8% on Oct).
export const monthlyIn = [
  { m: 'Jun', bn: 'জুন', v: 340_000 }, { m: 'Jul', bn: 'জুলাই', v: 352_000 }, { m: 'Aug', bn: 'আগস্ট', v: 329_000 },
  { m: 'Sep', bn: 'সেপ্টে', v: 365_000 }, { m: 'Oct', bn: 'অক্টো', v: 381_500 }, { m: 'Nov', bn: 'নভে', v: 412_000 },
];

// Insights · how many days ago each market price was last updated.
export const marketFresh: Record<string, number> = { 'Cotton yarn (30s)': 2, 'USD / BDT': 0, 'Diesel': 6 };

export const competitors = [
  { name: 'Nur Textiles, Cumilla', nameBn: 'নূর টেক্সটাইলস, কুমিল্লা', price: 385, fresh: 1 },
  { name: 'Bismillah Fabrics, Chawkbazar', nameBn: 'বিসমিল্লাহ ফেব্রিক্স, চকবাজার', price: 372, fresh: 3 },
  { name: 'Online wholesale average', nameBn: 'অনলাইন পাইকারি গড়', price: 390, fresh: 8 },
];

// Alerts · the inbox. `act` is the one action an alert offers.
export const inbox = [
  { id: 'n1', level: 'Alert', title: 'Cash falls below your safe limit on Fri 4 Dec', titleBn: '৪ ডিসে শুক্রবার ক্যাশ নিরাপদ সীমার নিচে নামবে', body: 'The Karim Textile bill arrives before Dhaka Fashion pays. A rescue plan is ready.', bodyBn: 'ঢাকা ফ্যাশনের টাকা আসার আগেই করিম টেক্সটাইলের বিল। সমাধান তৈরি আছে।', time: '8:00 am', timeBn: 'সকাল ৮:০০', unread: true, act: 'plan' },
  { id: 'n2', level: 'Reminder', title: 'Sadar Transport bill Tk 3,200 is due Mon 30 Nov', titleBn: 'সদর ট্রান্সপোর্টের ৳৩,২০০ বিল ৩০ নভে সোমবার দিতে হবে', body: 'Due in 2 days. Mark it paid once you pay at the counter or by bKash.', bodyBn: '২ দিন বাকি। কাউন্টারে বা বিকাশে দিলে পরিশোধ চিহ্ন দিন।', time: '7:30 am', timeBn: 'সকাল ৭:৩০', unread: true, act: 'paid' },
  { id: 'n3', level: 'Reminder', title: 'Nupur Boutique is 12 days overdue', titleBn: 'নুপুর বুটিক ১২ দিন দেরি করছে', body: 'Tk 35,000. A polite reminder in Bangla is drafted for you to send.', bodyBn: '৳৩৫,০০০। বাংলায় একটি ভদ্র অনুস্মারক তৈরি আছে।', time: 'Yesterday', timeBn: 'গতকাল', unread: true, act: 'remind' },
  { id: 'n4', level: 'Watch', title: 'A payment waits for Salma to approve', titleBn: 'একটি পেমেন্ট সালমার অনুমোদনের অপেক্ষায়', body: 'Electricity, Tk 1,850. One day past its due date, so remind her.', bodyBn: 'বিদ্যুৎ বিল, ৳১,৮৫০। শেষ তারিখ এক দিন পেরিয়েছে, তাই তাঁকে মনে করান।', time: 'Yesterday', timeBn: 'গতকাল', unread: false, act: 'approve' },
  { id: 'n5', level: 'Watch', title: 'Possible duplicate bill', titleBn: 'একই বিল দুবার হতে পারে', body: 'Sadar Transport Tk 3,200 was entered on 26 and 27 Nov.', bodyBn: 'সদর ট্রান্সপোর্টের ৳৩,২০০ ২৬ ও ২৭ নভে দুবার লেখা হয়েছে।', time: 'Fri', timeBn: 'শুক্র', unread: false, act: 'dup' },
  { id: 'n6', level: 'Info', title: 'Weekly summary', titleBn: 'সাপ্তাহিক সারাংশ', body: 'Money in Tk 92,000 · money out Tk 61,450 · 14 new records.', bodyBn: 'আয় ৳৯২,০০০ · খরচ ৳৬১,৪৫০ · ১৪টি নতুন হিসাব।', time: 'Mon', timeBn: 'সোমবার', unread: false, act: '' },
];

// Research · shops that sell the same things nearby. Fictional. `gx`, `gy` place each one on the map (one cell is about 320 m).
export type Has = 'denim' | 'credit' | 'delivery' | 'late' | 'uniform';
export const rivals: { id: string; name: string; nameBn: string; short: string; shortBn: string; gx: number; gy: number; far: string; farBn: string; twill: number; has: Has[]; note: string; noteBn: string }[] = [
  { id: 'bismillah', name: 'Bismillah Fabrics', nameBn: 'বিসমিল্লাহ ফেব্রিক্স', short: 'Bismillah', shortBn: 'বিসমিল্লাহ', gx: 1, gy: -2, far: '700 m away', farBn: '৭০০ মিটার দূরে', twill: 372, has: ['delivery'], note: 'the cheapest, cash only', noteBn: 'সবচেয়ে সস্তা, শুধু নগদে' },
  { id: 'nur', name: 'Nur Textiles', nameBn: 'নূর টেক্সটাইলস', short: 'Nur', shortBn: 'নূর', gx: -3, gy: 0, far: '950 m away', farBn: '৯৫০ মিটার দূরে', twill: 385, has: ['denim', 'credit', 'late'], note: 'most like you, open until 10 pm', noteBn: 'সবচেয়ে বেশি আপনার মতো, রাত ১০টা পর্যন্ত খোলা' },
  { id: 'maa', name: 'Maa Cloth Store', nameBn: 'মা বস্ত্রালয়', short: 'Maa', shortBn: 'মা', gx: 1, gy: 3, far: '1 km away', farBn: '১ কিমি দূরে', twill: 378, has: ['credit'], note: 'small, sells twill only', noteBn: 'ছোট দোকান, শুধু টুইল বেচে' },
  { id: 'online', name: 'Online wholesale', nameBn: 'অনলাইন পাইকারি', short: 'Online', shortBn: 'অনলাইন', gx: 4, gy: -1, far: 'store 1.3 km away', farBn: '১.৩ কিমি দূরে গুদাম', twill: 390, has: ['denim', 'delivery', 'late'], note: 'delivers in two days', noteBn: 'দুই দিনে পৌঁছে দেয়' },
];
