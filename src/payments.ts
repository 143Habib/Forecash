// Sample payments for the "money arrived" voice. The sentences match recorded clips in public/voice (see speak.ts).
export type Payment = { id: string; who: string; whoBn: string; amount: number; via: 'bKash' | 'Nagad' | 'Cash'; say: { en: string; bn: string } };

const p = (id: string, who: string, whoBn: string, amount: number, words: string, via: Payment['via']): Payment => ({
  id, who, whoBn, amount, via,
  say: { en: `${who} paid ${amount.toLocaleString('en-IN')} taka.`, bn: `${whoBn} ${words} টাকা দিয়েছেন।` },
});

export const payments: Payment[] = [
  p('p1', 'Karim', 'করিম ভাই', 500, 'পাঁচশো', 'bKash'),
  p('p2', 'Salma', 'সালমা আপা', 1_200, 'এক হাজার দুইশো', 'Nagad'),
  p('p3', 'Jamal', 'জামাল ভাই', 350, 'তিনশো পঞ্চাশ', 'bKash'),
  p('p4', 'Ruma', 'রুমা আপা', 2_000, 'দুই হাজার', 'Cash'),
  p('p5', 'Hasan', 'হাসান ভাই', 800, 'আটশো', 'bKash'),
];

/** Flat-rate loans repaid monthly: the yearly cost you really pay, from the instalments themselves. */
export function flatLoan(amount: number, flat: number, months: number) {
  const interest = amount * (flat / 100) * (months / 12), pay = (amount + interest) / months;
  let lo = 0, hi = 0.2;
  for (let i = 0; i < 60; i++) { const r = (lo + hi) / 2, pv = r === 0 ? pay * months : (pay * (1 - (1 + r) ** -months)) / r; if (pv > amount) lo = r; else hi = r; }
  return { interest, pay, yearly: ((1 + (lo + hi) / 2) ** 12 - 1) * 100 };
}
