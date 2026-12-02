// Read-aloud for owners who do not read comfortably.
// Bangla plays a recorded clip that ships with the site (public/voice), so it works on phones with no Bangla voice.
// Anything without a clip, and all English, uses the browser's own voice. Nothing is sent anywhere.
import { VOICE_CLIPS } from './voice-clips';

/** A short stable name for a sentence; the clip file carries the same name. */
export function clipId(text: string): string {
  let h = 5381;
  for (const ch of text) h = ((h * 33) ^ ch.codePointAt(0)!) >>> 0;
  return h.toString(36);
}
export const hasClip = (bn: string) => VOICE_CLIPS.has(clipId(bn));

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && ('speechSynthesis' in window || 'Audio' in window);
}

let playing: HTMLAudioElement | null = null;

function device(text: { en: string; bn: string }, lang: 'en' | 'bn', onEnd: () => void) {
  if (!('speechSynthesis' in window)) { onEnd(); return; }
  const synth = window.speechSynthesis;
  synth.cancel();
  const bnVoice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('bn'));
  const useBn = lang === 'bn' && !!bnVoice;
  const u = new SpeechSynthesisUtterance(useBn ? text.bn : text.en);
  u.lang = useBn ? bnVoice!.lang : 'en-IN';
  if (useBn) u.voice = bnVoice!;
  u.rate = 0.92;
  u.onend = onEnd;
  u.onerror = onEnd;
  synth.speak(u);
}

export function speak(text: { en: string; bn: string }, lang: 'en' | 'bn', onEnd: () => void): () => void {
  playing?.pause();
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (lang === 'bn' && hasClip(text.bn)) {
    const a = new Audio(`/voice/${clipId(text.bn)}.mp3`);
    playing = a;
    a.onended = onEnd;
    a.onerror = () => device(text, lang, onEnd);
    a.play().catch(() => { if (playing === a) device(text, lang, onEnd); });
  } else device(text, lang, onEnd);
  return () => { playing?.pause(); playing = null; if ('speechSynthesis' in window) window.speechSynthesis.cancel(); onEnd(); };
}

/** True when the phone has a Bangla voice; voices can load late, so callers re-check on 'voiceschanged'. */
export function hasBnVoice(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith('bn'));
}
