// The Android app shows these same files in its own window. There the phone lends a voice and a printer (android/…/MainActivity.java).
type Phone = { say: (text: string, id: string) => boolean; hush: () => void; print: () => void };
declare global { interface Window { ForecashPhone?: Phone; __said?: (id: string) => void } }

export const phone = () => window.ForecashPhone;
export const printPage = () => { const p = phone(); if (p) p.print(); else window.print(); };

/** Where the Android app is, and whether to offer it here. */
export const APK = '/forecash.apk';
export const inApp = () => typeof window !== 'undefined' && !!window.ForecashPhone;
