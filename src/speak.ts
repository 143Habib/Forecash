// Read-aloud for owners who do not read comfortably. Uses the browser's own speech voice;
// nothing is sent anywhere. If the phone has no Bangla voice, the English text is read instead.

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speak(text: { en: string; bn: string }, lang: 'en' | 'bn', onEnd: () => void): () => void {
  if (!canSpeak()) { onEnd(); return () => {}; }
  const synth = window.speechSynthesis;
  synth.cancel();
  const voices = synth.getVoices();
  const bnVoice = voices.find((v) => v.lang.toLowerCase().startsWith('bn'));
  const useBn = lang === 'bn' && !!bnVoice;
  const u = new SpeechSynthesisUtterance(useBn ? text.bn : text.en);
  u.lang = useBn ? bnVoice!.lang : 'en-IN';
  if (useBn) u.voice = bnVoice!;
  u.rate = 0.92;
  u.onend = onEnd;
  u.onerror = onEnd;
  synth.speak(u);
  return () => { synth.cancel(); onEnd(); };
}

/** True when the phone has a Bangla voice; voices can load late, so callers re-check on 'voiceschanged'. */
export function hasBnVoice(): boolean {
  return canSpeak() && window.speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith('bn'));
}
