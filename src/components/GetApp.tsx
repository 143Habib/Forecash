// "Get the app": the Android file with three pictures of what to tap, or the right way for an iPhone or a computer.
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Logo } from './Icon';
import { Listen } from './Memo';
import { useBackCloses } from '../back';
import { useLang } from '../i18n';
import { APK, inApp } from '../phone';
import { QR } from '../qr';
import '../getapp.css';

const EVT = 'fc-get-app';
export const openGetApp = () => window.dispatchEvent(new Event(EVT));
/** Already installed? Then there is nothing to offer. */
export const canGetApp = () => typeof window === 'undefined' || (!inApp() && !window.matchMedia('(display-mode: standalone)').matches);

const Down = ({ size = 19 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5l5-5M5 20h14" /></svg>;

/** A plain link to the file, so it works even before the page has finished loading; after that it opens the guide. */
export function GetAppButton({ className = 'btn ghost' }: { className?: string }) {
  const bn = useLang().lang === 'bn';
  const [show, setShow] = useState(true);
  useEffect(() => setShow(canGetApp()), []);
  if (!show) return null;
  return <a className={className} href={APK} download onClick={(e: MouseEvent) => { e.preventDefault(); openGetApp(); }}><Down /> {bn ? 'অ্যাপ নামান' : 'Get the app'}</a>;
}

// A small phone with one thing lit: the thing to tap.
const Phone = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 64 88" aria-hidden="true"><rect className="g-body" x="6" y="2" width="52" height="84" rx="10" />{children}</svg>;
const DRAW: Record<string, ReactNode> = {
  file: <Phone><rect className="g-lit" x="13" y="12" width="38" height="17" rx="5" /><path className="g-ink" d="M20 16v7m-3-3l3 3l3-3M29 18h15M29 23h9" /><path className="g-dim" d="M15 40h34M15 49h34M15 58h22" /></Phone>,
  allow: <Phone><rect className="g-card" x="12" y="28" width="40" height="32" rx="6" /><path className="g-dim" d="M18 36h22M18 42h14" /><rect className="g-lit" x="31" y="47" width="16" height="9" rx="4.500" /><circle className="g-dot" cx="42.500" cy="51.500" r="3" /></Phone>,
  open: <Phone><path className="g-dim" d="M15 72h34" /><rect className="g-card" x="14" y="14" width="10" height="10" rx="3" /><rect className="g-card" x="40" y="14" width="10" height="10" rx="3" /><rect className="g-lit" x="20" y="32" width="24" height="24" rx="7" /><path className="g-ink" d="M27.5 46.5v-3.5a3.5 3.5 0 0 1 3.5-3.5h6.5M34.8 36.8l2.7 2.7l-2.7 2.7M27.5 45h3.5M27.5 51h.01" /></Phone>,
  share: <Phone><path className="g-dim" d="M15 16h34M15 25h34M15 34h20" /><rect className="g-lit" x="21" y="56" width="22" height="22" rx="7" /><path className="g-ink" d="M32 70v-10m-3.500 3l3.500-3l3.500 3M27.500 67v6h9v-6" /></Phone>,
  add: <Phone><rect className="g-card" x="12" y="30" width="40" height="46" rx="6" /><path className="g-dim" d="M18 39h22M18 67h22" /><rect className="g-lit" x="15" y="46" width="34" height="14" rx="5" /><path className="g-ink" d="M21 53h12M43 49.500v7M39.500 53h7" /></Phone>,
};

type Kind = 'android' | 'iphone' | 'computer';
const kind = (): Kind => (/Android/i.test(navigator.userAgent) ? 'android' : /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1) ? 'iphone' : 'computer');

const STEPS: Record<'android' | 'iphone', { art: string; en: string; bn: string }[]> = {
  android: [
    { art: 'file', en: 'Open the file when it has downloaded', bn: 'নামা শেষ হলে ফাইলটি খুলুন' },
    { art: 'allow', en: 'If the phone asks, allow it and tap Install', bn: 'ফোন জিজ্ঞেস করলে অনুমতি দিন, তারপর ইনস্টল চাপুন' },
    { art: 'open', en: 'Tap the green icon to open Forecash', bn: 'সবুজ আইকনে চেপে Forecash খুলুন' },
  ],
  iphone: [
    { art: 'share', en: 'Tap the Share button in Safari', bn: 'সাফারির শেয়ার বোতামে চাপুন' },
    { art: 'add', en: 'Choose “Add to Home Screen”', bn: '“Add to Home Screen” বাছুন' },
    { art: 'open', en: 'Tap the green icon to open Forecash', bn: 'সবুজ আইকনে চেপে Forecash খুলুন' },
  ],
};
const SAY = {
  android: { en: 'Tap the big button to download. Open the file when it is ready. If the phone asks, allow it and tap Install. Then tap the green icon.', bn: 'বড় বোতামে চাপলে অ্যাপ নামবে। নামা শেষ হলে ফাইলটি খুলুন। ফোন জিজ্ঞেস করলে অনুমতি দিয়ে ইনস্টল চাপুন। তারপর সবুজ আইকনে চাপুন।' },
  iphone: { en: 'Tap the Share button in Safari, choose Add to Home Screen, then tap the green icon.', bn: 'সাফারির শেয়ার বোতামে চাপুন। তারপর অ্যাড টু হোম স্ক্রিন বাছুন। শেষে সবুজ আইকনে চাপুন।' },
};

export function GetApp() {
  const { lang } = useLang(), bn = lang === 'bn';
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [got, setGot] = useState(false);
  const [on, setOn] = useState<Kind>('android');
  const close = () => setOpen(false);
  useBackCloses(open, close);

  useEffect(() => {
    const go = () => { setOn(kind()); setGot(false); setOpen(true); };
    const hash = () => { if (window.location.hash === '#get') { window.history.replaceState(null, '', '#/'); if (canGetApp()) go(); } }; // the QR code leads here
    hash();
    window.addEventListener(EVT, go); window.addEventListener('hashchange', hash);
    return () => { window.removeEventListener(EVT, go); window.removeEventListener('hashchange', hash); };
  }, []);
  useEffect(() => { const d = ref.current!; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);

  return (
    <dialog ref={ref} className="get" aria-labelledby="get-h" onCancel={(e) => { e.preventDefault(); close(); }} onClose={close} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      {open && (
        <div className="get-in">
          <button className="get-x" onClick={close} aria-label={bn ? 'বন্ধ করুন' : 'Close'}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          <header><Logo size={52} /><div><h2 id="get-h">{on === 'iphone' ? (bn ? 'আইফোনে Forecash' : 'Forecash on your iPhone') : (bn ? 'ফোনে Forecash' : 'Forecash on your phone')}</h2>
            <p>{on === 'iphone' ? (bn ? 'হোম স্ক্রিন থেকে অ্যাপের মতোই খুলবে' : 'Opens from your home screen like any app') : (bn ? 'অ্যান্ড্রয়েড ৭ বা নতুন · প্রায় ৩ MB · ইন্টারনেট ছাড়াই চলে' : 'Android 7 or newer · about 3 MB · works without internet')}</p></div></header>

          {on === 'computer' ? (
            <div className="get-scan">
              <svg viewBox={`-2 -2 ${QR.n + 4} ${QR.n + 4}`} role="img" aria-label={bn ? 'ফোনে এই সাইট খোলার QR কোড' : 'QR code that opens this site on your phone'} shapeRendering="crispEdges"><path d={QR.d} /></svg>
              <div><b>{bn ? 'ফোনের ক্যামেরা দিয়ে স্ক্যান করুন' : 'Scan with your phone’s camera'}</b>
                <p>{bn ? 'ফোনে এই পাতা খুলবে, সেখান থেকেই অ্যাপ নামাতে পারবেন।' : 'This page opens on your phone, and you can download the app there.'}</p>
                <a className="btn ghost" href={APK} download="forecash.apk" onClick={() => setGot(true)}><Down /> {got ? (bn ? 'নামছে…' : 'Downloading…') : (bn ? 'এখানেই APK ফাইল নামান' : 'Download the APK here')}</a></div>
            </div>
          ) : (
            <>
              {on === 'android' && <a className="btn primary get-go" href={APK} download="forecash.apk" onClick={() => setGot(true)}><Down size={22} /> {got ? (bn ? 'নামছে… আবার নামান' : 'Downloading… tap to retry') : (bn ? 'অ্যাপ নামান' : 'Download the app')}</a>}
              <ol className="get-steps">{STEPS[on].map((s, k) => <li key={s.art} className={got && k === 0 ? 'now' : undefined}>{DRAW[s.art]}<span>{bn ? s.bn : s.en}</span></li>)}</ol>
              <Listen text={SAY[on]} />
            </>
          )}
          {on !== 'iphone' && <p className="get-note">{bn ? 'অ্যাপটি প্লে স্টোরের নয়, এই সাইটের। তাই অ্যান্ড্রয়েড একবার নিশ্চিত হতে চাইবে। অ্যাপ কোনো অনুমতি নেয় না; ভেতরে শুধু নমুনা হিসাব।' : 'It comes from this site, not the Play Store, so Android asks you to confirm once. The app needs no permissions and holds sample data only.'}</p>}
        </div>
      )}
    </dialog>
  );
}
