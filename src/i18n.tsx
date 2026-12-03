import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'bn';

const BN: Record<string, string> = {
  'Today': 'আজ',
  'Add records': 'হিসাব যোগ',
  'Look ahead': 'সামনে দেখুন',
  'Customers': 'গ্রাহক',
  'Loans': 'ঋণ',
  'Insights': 'ইনসাইট',
  'Passport': 'পাসপোর্ট',
  'Alerts': 'সতর্কতা',
  'Cash in hand': 'হাতে নগদ',
  'Money in this month': 'এই মাসে আয়',
  'Money out this month': 'এই মাসে খরচ',
  'Customers owe you': 'গ্রাহকের বাকি',
  'Next 30 days': 'আগামী ৩০ দিন',
  'Safe limit': 'নিরাপদ সীমা',
  'Fix this gap': 'ঘাটতি মেটান',
  'Record a voice note': 'ভয়েস নোট রেকর্ড করুন',
  'Make drafts': 'ড্রাফট তৈরি করুন',
  'Prototype · sample data · no backend': 'প্রোটোটাইপ · নমুনা তথ্য · ব্যাকএন্ড নেই',
  'See tomorrow’s cash today.': 'আগামীকালের ক্যাশ, আজই দেখুন।',
  'Open the prototype': 'প্রোটোটাইপ খুলুন',
  'Good morning, Rahim': 'শুভ সকাল, রহিম',
  'Rescue plans': 'উদ্ধার পরিকল্পনা',
  'Back to site': 'সাইটে ফিরুন',
};

const LangCtx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'en', setLang: () => {} });

export function LangProvider({ children, start }: { children: ReactNode; start?: Lang }) {
  const [lang, setLang] = useState<Lang>(() => {
    if (start) return start;
    try { return localStorage.getItem('fc-lang') === 'bn' ? 'bn' : 'en'; } catch { return 'en'; }
  });
  useEffect(() => {
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
    try { localStorage.setItem('fc-lang', lang); } catch { /* private mode: language still applies for this visit */ }
  }, [lang]);
  return <LangCtx.Provider value={{ lang, setLang }}>{children}</LangCtx.Provider>;
}

export function useLang() {
  const { lang, setLang } = useContext(LangCtx);
  const t = (s: string) => (lang === 'bn' ? BN[s] ?? s : s);
  return { lang, setLang, t };
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

/** Digits in the reader's script: 17.5% becomes ১৭.৫% in Bangla. */
export function digits(s: string | number, lang: Lang = 'en'): string {
  const t = String(s);
  return lang === 'bn' ? t.replace(/\d/g, (d) => BN_DIGITS[Number(d)]) : t;
}

/** Dates in the reader's language: Fri 4 Dec / শুক্র, ৪ ডিসে. */
export function fmtDate(d: Date, lang: Lang = 'en', opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }): string {
  return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', opts);
}

// Bangladeshi grouping: 4,20,000 and 18,40,000.
export function taka(n: number, lang: Lang = 'en'): string {
  const sign = n < 0 ? '−' : '';
  const s = Math.abs(Math.round(n)).toString();
  let grouped = s;
  if (s.length > 3) {
    const last3 = s.slice(-3);
    const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    grouped = `${rest},${last3}`;
  }
  const text = `${sign}Tk ${grouped}`;
  return lang === 'bn' ? text.replace('Tk', '৳').replace(/\d/g, (d) => BN_DIGITS[Number(d)]) : text;
}
