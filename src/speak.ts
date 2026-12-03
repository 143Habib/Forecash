// Read-aloud for owners who do not read comfortably.
// Bangla plays a recorded clip that ships with the site (public/voice), so it works on phones with no Bangla voice.
// Anything without a clip, and all English, uses a voice that is installed on the device. Voices that work over the internet are skipped, so nothing is sent anywhere.
import { VOICE_CLIPS } from './voice-clips';
import { phone } from './phone';

/** A short stable name for a sentence; the clip file carries the same name. */
export function clipId(text: string): string {
  let h = 5381;
  for (const ch of text) h = ((h * 33) ^ ch.codePointAt(0)!) >>> 0;
  return h.toString(36);
}
export const hasClip = (bn: string) => VOICE_CLIPS.has(clipId(bn));

export function canSpeak(): boolean {
  return typeof window === 'undefined' || 'speechSynthesis' in window || 'Audio' in window; // the prerendered page shows the button too
}

let playing: HTMLAudioElement | null = null, said = 0, finish: (() => void) | null = null;
const hush = () => { phone()?.hush(); if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };

function device(text: { en: string; bn: string }, lang: 'en' | 'bn', onEnd: () => void) {
  if (phone()?.say(text.en, String(++said))) { const me = said; window.__said = (id) => { if (Number(id) === me) onEnd(); }; return; }
  if (!('speechSynthesis' in window)) { onEnd(); return; }
  const synth = window.speechSynthesis;
  synth.cancel();
  const all = synth.getVoices(), here = all.filter((v) => v.localService), find = (l: string) => here.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith(l));
  const bnVoice = find('bn'), useBn = lang === 'bn' && !!bnVoice, voice = useBn ? bnVoice : find('en-in') ?? find('en');
  if (all.length && !voice) { onEnd(); return; }
  const u = new SpeechSynthesisUtterance(useBn ? text.bn : text.en);
  u.lang = voice?.lang ?? 'en-IN';
  if (voice) u.voice = voice;
  u.rate = 0.92;
  u.onend = onEnd;
  u.onerror = onEnd;
  synth.speak(u);
}

export function speak(text: { en: string; bn: string }, lang: 'en' | 'bn', onEnd: () => void): () => void {
  finish?.(); // whoever was speaking is told that it has stopped
  playing?.pause();
  playing = null;
  hush();
  let over = false, fell = false;
  const end = () => { if (over) return; over = true; if (finish === end) finish = null; onEnd(); };
  const fallBack = () => { if (!over && !fell) { fell = true; device(text, lang, end); } };
  finish = end;
  if (lang === 'bn' && hasClip(text.bn)) {
    const a = new Audio(`/voice/${clipId(text.bn)}.mp3`);
    playing = a;
    a.onended = end;
    a.onerror = fallBack;
    a.play().catch(fallBack);
  } else device(text, lang, end);
  return () => { if (over) return; playing?.pause(); playing = null; hush(); end(); };
}

/** True when the phone has a Bangla voice; voices can load late, so callers re-check on 'voiceschanged'. */
export function hasBnVoice(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.getVoices().some((v) => v.localService && v.lang.toLowerCase().startsWith('bn'));
}
