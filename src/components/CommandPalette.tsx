import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Ico } from './FxBits';
import { useLang } from '../i18n';
import { useBackCloses } from '../back';

/* Search palette: Ctrl+K / Cmd+K or "/" opens it; type to filter; arrows + Enter to go; Esc closes.
   Mount <CommandPalette /> once inside the language provider. Call openPalette() from any button. */

const EVENT = 'fc:palette';

/** Opens the palette from anywhere (for example a search button in the header). */
export function openPalette() {
  window.dispatchEvent(new CustomEvent(EVENT));
}

type Item = { id: string; group: 'page' | 'action'; en: string; bn: string; icon: string; href?: string; run?: 'lang'; keys?: string };

const ITEMS: Item[] = [
  { id: 'today', group: 'page', en: 'Today', bn: 'আজ', icon: 'today', href: '#/app/today', keys: 'home cash aj' },
  { id: 'add', group: 'page', en: 'Add records', bn: 'হিসাব যোগ', icon: 'add', href: '#/app/add', keys: 'voice photo sms record' },
  { id: 'radar', group: 'page', en: 'Look ahead', bn: 'সামনে দেখুন', icon: 'radar', href: '#/app/radar', keys: 'forecast 30 days gap plan' },
  { id: 'customers', group: 'page', en: 'Customers', bn: 'গ্রাহক', icon: 'users', href: '#/app/customers', keys: 'dues baki owe' },
  { id: 'counter', group: 'page', en: 'Shop counter', bn: 'দোকানের কাউন্টার', icon: 'phone', href: '#/app/counter', keys: 'payment voice bkash sale home money' },
  { id: 'goals', group: 'page', en: 'Goal boxes', bn: 'লক্ষ্যের বাক্স', icon: 'star', href: '#/app/goals', keys: 'save eid jama' },
  { id: 'stock', group: 'page', en: 'Stock', bn: 'মালের তাক', icon: 'shop', href: '#/app/stock', keys: 'inventory refill mal' },
  { id: 'story', group: 'page', en: 'Your month', bn: 'মাসের গল্প', icon: 'eye', href: '#/app/story', keys: 'story november summary' },
  { id: 'loans', group: 'page', en: 'Loans', bn: 'ঋণ', icon: 'bank', href: '#/app/loans', keys: 'rin interest flat' },
  { id: 'insights', group: 'page', en: 'Insights', bn: 'ইনসাইট', icon: 'chart', href: '#/app/insights', keys: 'margin price' },
  { id: 'research', group: 'page', en: 'Research', bn: 'ব্যবসার গবেষণা', icon: 'globe', href: '#/app/research', keys: 'competitor rival nearby market profit gobeshona' },
  { id: 'passport', group: 'page', en: 'Passport', bn: 'পাসপোর্ট', icon: 'shield', href: '#/app/passport', keys: 'credit lender' },
  { id: 'alerts', group: 'page', en: 'Alerts', bn: 'সতর্কতা', icon: 'bell', href: '#/app/alerts', keys: 'warning notification' },
  { id: 'assistant', group: 'page', en: 'Ask your books', bn: 'হিসাবকে জিজ্ঞেস করুন', icon: 'chat', href: '#/app/assistant', keys: 'assistant chat question' },
  { id: 'bills', group: 'page', en: 'Bills to pay', bn: 'দেওয়ার বিল', icon: 'receipt', href: '#/app/bills', keys: 'supplier payable approval' },
  { id: 'payroll', group: 'page', en: 'Salaries', bn: 'বেতন', icon: 'wage', href: '#/app/payroll', keys: 'payroll staff wage bonus eid' },
  { id: 'activity', group: 'page', en: 'Activity history', bn: 'কাজের ইতিহাস', icon: 'history', href: '#/app/activity', keys: 'log audit signed correction' },
  { id: 'settings', group: 'page', en: 'Settings', bn: 'সেটিংস', icon: 'sliders', href: '#/app/settings', keys: 'security privacy team reserve' },
  { id: 'setup', group: 'page', en: 'Business setup', bn: 'ব্যবসা সেটআপ', icon: 'flag', href: '#/app/setup', keys: 'onboarding wizard start' },
  { id: 'a-tour', group: 'action', en: 'Take the one-minute tour', bn: '১ মিনিটের ট্যুর', icon: 'flag', href: '#/app/today/tour', keys: 'help guide demo' },
  { id: 'a-voice', group: 'action', en: 'Record a voice note', bn: 'ভয়েস নোট রেকর্ড করুন', icon: 'mic', href: '#/app/add', keys: 'speak' },
  { id: 'a-gap', group: 'action', en: 'Fix the cash gap', bn: 'ক্যাশের ঘাটতি মেটান', icon: 'radar', href: '#/app/radar', keys: 'rescue plan' },
  { id: 'a-remind', group: 'action', en: 'Remind Nupur Boutique', bn: 'নুপুর বুটিককে মনে করান', icon: 'send', href: '#/app/customers', keys: 'reminder overdue' },
  { id: 'a-time', group: 'action', en: 'Ask Karim Textile for more time', bn: 'করিম টেক্সটাইলের কাছে সময় চান', icon: 'clock', href: '#/app/bills', keys: 'letter supplier' },
  { id: 'a-pay', group: 'action', en: 'Pay salaries', bn: 'বেতন দিন', icon: 'coins', href: '#/app/payroll', keys: 'staff' },
  { id: 'a-ask', group: 'action', en: 'Ask: how much cash do I have?', bn: 'জিজ্ঞেস: ক্যাশ কত আছে?', icon: 'chat', href: '#/app/assistant', keys: 'cash kto ase' },
  { id: 'a-lang', group: 'action', en: 'Switch to Bangla', bn: 'ইংরেজিতে দেখুন', icon: 'globe', run: 'lang', keys: 'language bangla english bhasha ভাষা' },
  { id: 'a-site', group: 'action', en: 'Back to the website', bn: 'ওয়েবসাইটে ফিরুন', icon: 'arrow', href: '#/', keys: 'home landing' },
];

function isTyping(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

export function CommandPalette() {
  const { lang, setLang } = useLang();
  const bn = lang === 'bn';
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const back = useRef<HTMLElement | null>(null);

  useBackCloses(open, () => setOpen(false));

  // Global shortcuts and the open event.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e.target)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener(EVENT, onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener(EVENT, onOpen); };
  }, []);

  // On open: remember focus, lock page scroll, focus the search box. On close: give focus back.
  useEffect(() => {
    if (!open) return;
    back.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dlg.current?.open) dlg.current?.showModal(); // top layer: opens over a sheet too
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(raf);
      const el = back.current;
      if (el && el.isConnected) el.focus();
      setQ('');
      setActive(0);
    };
  }, [open]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return ITEMS;
    return ITEMS.filter((i) => [i.en, i.bn, i.keys ?? '', i.href ?? ''].some((t) => t.toLowerCase().includes(s)));
  }, [q]);

  const activeItem = list[Math.min(active, list.length - 1)];

  useEffect(() => {
    if (!open || !activeItem) return;
    document.getElementById(`fx-opt-${activeItem.id}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, activeItem]);

  const choose = (it: Item) => {
    setOpen(false);
    if (it.run === 'lang') setLang(bn ? 'en' : 'bn');
    else if (it.href) window.location.hash = it.href;
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return; }
    if (e.key === 'Tab') {
      // Keep focus inside the palette.
      const f = Array.from(boxRef.current?.querySelectorAll<HTMLElement>('input, button') ?? []);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      return;
    }
    if (e.target !== inputRef.current) return;
    const n = list.length;
    if (e.key === 'ArrowDown' && n) { e.preventDefault(); setActive((a) => (Math.min(a, n - 1) + 1) % n); }
    else if (e.key === 'ArrowUp' && n) { e.preventDefault(); setActive((a) => (Math.min(a, n - 1) - 1 + n) % n); }
    else if (e.key === 'Enter' && activeItem) { e.preventDefault(); choose(activeItem); }
  };

  if (!open) return null;

  const groups: { id: 'page' | 'action'; title: string }[] = [
    { id: 'page', title: bn ? 'পাতা' : 'Pages' },
    { id: 'action', title: bn ? 'কাজ' : 'Actions' },
  ];
  const label = (it: Item) => (it.run === 'lang' ? (bn ? 'Switch to English' : 'বাংলায় দেখুন') : bn ? it.bn : it.en);

  return createPortal(
    <dialog ref={dlg} className="app fx-pal-wrap" aria-label={bn ? 'খুঁজুন ও যান' : 'Search and go'} onCancel={(e) => { e.preventDefault(); setOpen(false); }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="fx-pal" ref={boxRef} onKeyDown={onKeyDown}>
        <div className="fx-pal-top">
          <Ico name="search" size={22} />
          <input ref={inputRef} value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }}
            role="combobox" aria-expanded="true" aria-controls="fx-pal-list" aria-autocomplete="list"
            aria-activedescendant={activeItem ? `fx-opt-${activeItem.id}` : undefined}
            aria-label={bn ? 'পাতা বা কাজ খুঁজুন' : 'Search pages and actions'}
            placeholder={bn ? 'পাতা বা কাজ খুঁজুন…' : 'Search pages and actions…'} autoComplete="off" spellCheck={false} />
          <button type="button" className="fx-icon-btn" onClick={() => setOpen(false)} aria-label={bn ? 'বন্ধ করুন' : 'Close'}><Ico name="x" size={20} /></button>
        </div>

        <ul className="fx-pal-list" id="fx-pal-list" role="listbox" aria-label={bn ? 'ফলাফল' : 'Results'}>
          {groups.map((g) => {
            const items = list.filter((i) => i.group === g.id);
            if (!items.length) return null;
            return (
              <li key={g.id} role="presentation">
                <div className="fx-pal-group" id={`fx-pal-g-${g.id}`}>{g.title}</div>
                <ul role="group" aria-labelledby={`fx-pal-g-${g.id}`}>
                  {items.map((it) => {
                    const sel = it === activeItem;
                    return (
                      <li key={it.id} id={`fx-opt-${it.id}`} role="option" aria-selected={sel} className="fx-pal-opt"
                        onMouseMove={() => { if (!sel) setActive(list.indexOf(it)); }} onClick={() => choose(it)}>
                        <Ico name={it.icon} size={20} />
                        <span>{label(it)}</span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
        {list.length === 0 && <p className="fx-pal-empty" role="status">{bn ? 'কিছু মেলেনি। অন্য শব্দে খুঁজুন।' : 'Nothing found. Try another word.'}</p>}

        <div className="fx-pal-foot" aria-hidden="true">
          <span><span className="fx-kbd">↑↓</span>{bn ? 'বাছুন' : 'move'}</span>
          <span><span className="fx-kbd">Enter</span>{bn ? 'খুলুন' : 'open'}</span>
          <span><span className="fx-kbd">Esc</span>{bn ? 'বন্ধ' : 'close'}</span>
          <span><span className="fx-kbd">Ctrl K</span>{bn ? 'যেকোনো জায়গা থেকে' : 'from anywhere'}</span>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
