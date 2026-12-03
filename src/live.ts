// What you do in the prototype, remembered while the page is open, so one action shows up on every screen.
// It lives in memory only: no backend, no database, no browser storage. Reloading starts the sample shop again.
import { useSyncExternalStore } from 'react';
import { RESERVE, START_CASH, customerOdds, customers, inbox, planA, project, realistic, type Movement } from './data';
import { payments, type Payment } from './payments';

export type Entry = { id: number; icon: string; en: string; bn: string; amount: number; kind: 'sale' | 'cost' | 'home' | 'save' | 'due'; item?: string; qty?: number;
  /** The customer bills this payment settled. */
  bills?: string[];
  /** A customer's payment at the counter, so the line can say who paid. */
  payer?: boolean };
export type Goal = { id: string; icon: string; en: string; bn: string; target: number; saved: number; week: number };
export type Item = { id: string; en: string; bn: string; unitEn: string; unitBn: string; left: number; full: number; perDay: number; price: number; cost: number; ordered: boolean };
export type Due = { id: number; name: string; nameBn: string; amount: number };
/** A bill a customer has not paid yet. `fresh` ones were written today. */
export type OpenBill = { id: string; amount: number; dayOff: number; fresh?: boolean };

type State = { entries: Entry[]; goals: Goal[]; items: Item[]; dues: Due[]; extra: Movement[]; plan: boolean; heard: number; simple: boolean; unread: string[] };

const START: State = {
  entries: [], dues: [], extra: [], plan: false, heard: 0, simple: false, unread: inbox.filter((a) => a.unread).map((a) => a.id),
  goals: [
    { id: 'eid', icon: 'star', en: 'Eid stock', bn: 'ঈদের মাল', target: 30_000, saved: 12_500, week: 2_500 },
    { id: 'machine', icon: 'bolt', en: 'New sewing machine', bn: 'নতুন সেলাই মেশিন', target: 45_000, saved: 9_000, week: 1_500 },
    { id: 'rainy', icon: 'shield', en: 'Bad-day money', bn: 'বিপদের টাকা', target: 20_000, saved: 14_000, week: 1_000 },
  ],
  items: [
    { id: 'twill', en: 'Cotton twill', bn: 'কটন টুইল', unitEn: 'm', unitBn: 'মিটার', left: 180, full: 400, perDay: 38, price: 380, cost: 300, ordered: false },
    { id: 'denim', en: 'Denim', bn: 'ডেনিম', unitEn: 'm', unitBn: 'মিটার', left: 260, full: 300, perDay: 21, price: 495, cost: 420, ordered: false },
    { id: 'knit', en: 'Knit fabric', bn: 'নিট কাপড়', unitEn: 'kg', unitBn: 'কেজি', left: 70, full: 120, perDay: 7, price: 690, cost: 610, ordered: false },
  ],
};

let state = START, seq = 1;
const subs = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; snap = derive(state); subs.forEach((f) => f()); };

function derive(s: State) {
  const delta = s.entries.reduce((a, e) => a + e.amount, 0);
  const paid = new Set(s.entries.flatMap((e) => e.bills ?? []));
  const bills: Record<string, OpenBill[]> = {}, owed: Record<string, number> = {}, came: Record<string, number> = {};
  for (const { name } of customers) {
    const old = customerOdds[name].bills;
    bills[name] = [...old, ...s.dues.filter((d) => d.name === name).map((d) => ({ id: `NEW-${d.id}`, amount: d.amount, dayOff: 0, fresh: true }))].filter((b) => !paid.has(b.id));
    owed[name] = bills[name].reduce((a, b) => a + b.amount, 0);
    came[name] = old.filter((b) => paid.has(b.id)).reduce((a, b) => a + b.amount, 0);
  }
  /** Planned movements, without money that has already come in. */
  const ahead = (moves: Movement[]): Movement[] => {
    const left = { ...came };
    return moves.map((m) => {
      const who = m.kind === 'in' ? customers.find((c) => m.label.startsWith(c.name))?.name : undefined;
      if (!who || !left[who]) return m;
      const cut = Math.min(left[who], m.amount);
      left[who] -= cut;
      return { ...m, amount: m.amount - cut };
    }).filter((m) => m.amount !== 0);
  };
  /** Any version of the next 30 days, with everything done today counted in. */
  const month = (moves: Movement[]) => project([...ahead(moves), ...s.extra]).map((v) => v + delta);
  const values = month(s.plan ? planA : realistic);
  const breach = values.findIndex((v) => v < RESERVE);
  const sum = (k: Entry['kind']) => s.entries.filter((e) => e.kind === k).reduce((a, e) => a + e.amount, 0);
  return { ...s, bills, owed, ahead, month, owedAll: Object.values(owed).reduce((a, b) => a + b, 0),
    late: customers.filter((c) => bills[c.name].some((b) => b.dayOff < 0)), cash: START_CASH + delta, values, breach, lowest: Math.min(...values), sales: sum('sale'), home: -sum('home'), aside: -sum('save') };
}
let snap = derive(START);

export const useLive = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => snap);

/** The books right now, for code outside a component. */
export const books = () => snap;
export const cashNow = () => snap.cash;

const entry = (e: Omit<Entry, 'id'>) => ({ ...e, id: seq++ });

export const live = {
  add: (e: Omit<Entry, 'id'>) => set({ entries: [entry(e), ...state.entries] }),
  /** The next sample payment arrives. */
  pay: (): Payment => {
    const p = payments[state.heard % payments.length];
    set({ heard: state.heard + 1, entries: [entry({ icon: 'coins', en: `${p.who} · ${p.via}`, bn: `${p.whoBn} · ${p.via === 'bKash' ? 'বিকাশ' : p.via === 'Nagad' ? 'নগদ' : 'হাতে হাতে'}`, amount: p.amount, kind: 'sale', payer: true }), ...state.entries] });
    return p;
  },
  save: (id: string, amount: number) => {
    const g = state.goals.find((x) => x.id === id)!, put = Math.min(amount, g.target - g.saved);
    if (put <= 0) return;
    set({ goals: state.goals.map((x) => (x.id === id ? { ...x, saved: x.saved + put } : x)), entries: [entry({ icon: g.icon, en: `Set aside: ${g.en}`, bn: `জমা: ${g.bn}`, amount: -put, kind: 'save' }), ...state.entries] });
  },
  sell: (id: string, n: number) => {
    const it = state.items.find((x) => x.id === id)!, q = Math.min(n, it.left);
    if (!q) return;
    set({ items: state.items.map((x) => (x.id === id ? { ...x, left: x.left - q } : x)), entries: [entry({ icon: 'shop', en: `Sold ${q} ${it.unitEn} ${it.en.toLowerCase()}`, bn: `বিক্রি: ${it.bn}`, amount: q * it.price, kind: 'sale', item: id, qty: q }), ...state.entries] });
  },
  /** Fill the shelf back up: the supplier's bill joins the forecast, payable in 7 days. */
  order: (id: string) => {
    const it = state.items.find((x) => x.id === id)!, q = it.full - it.left;
    set({ items: state.items.map((x) => (x.id === id ? { ...x, ordered: true } : x)), extra: [...state.extra, { day: 7, amount: -q * it.cost, label: `Stock: ${it.en}`, kind: 'out' }] });
  },
  /** Put a planned payment on the forecast, and take it off again. */
  ahead: (m: Movement) => set({ extra: [...state.extra, m] }),
  unahead: (label: string) => set({ extra: state.extra.filter((m) => m.label !== label) }),
  /** A customer paid these bills: cash goes up, and the forecast stops waiting for that money. */
  gotPaid: (name: string, ids: string[]): number => {
    const c = customers.find((x) => x.name === name)!, open = snap.bills[name].filter((b) => ids.includes(b.id));
    if (!open.length) return 0;
    const e = entry({ icon: 'users', en: `${c.name} paid`, bn: `${c.nameBn} দিলেন`, amount: open.reduce((a, b) => a + b.amount, 0), kind: 'due', bills: open.map((b) => b.id) });
    set({ entries: [e, ...state.entries] });
    return e.id;
  },
  read: (...ids: string[]) => set({ unread: state.unread.filter((x) => !ids.includes(x)) }),
  due: (d: Omit<Due, 'id'>) => set({ dues: [{ ...d, id: seq++ }, ...state.dues] }),
  plan: (on: boolean) => set({ plan: on }),
  simple: (on: boolean) => set({ simple: on }),
  undo: (id: number) => {
    const e = state.entries.find((x) => x.id === id);
    set({ entries: state.entries.filter((x) => x.id !== id), items: e?.item ? state.items.map((x) => (x.id === e.item ? { ...x, left: x.left + (e.qty ?? 0) } : x)) : state.items });
  },
  reset: () => set({ ...START }),
};
