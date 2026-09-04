// « Audio natif à réécouter » (V1 : sans reconnaissance vocale).
// On utilise la synthèse vocale du téléphone/browser en voix anglaise.
// Plus tard, on remplacera par de vrais fichiers audio compressés (Opus/MP3).

let cachedVoice: SpeechSynthesisVoice | null = null;
let voicesLoaded = false;

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  if (cachedVoice) return cachedVoice;
  if (!voicesLoaded) {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      voicesLoaded = true;
      const priority =
        voices.find((v) => /en[-_]G?B/.test(v.lang) && v.localService) ||
        voices.find((v) => /^en/i.test(v.lang) && v.localService) ||
        voices.find((v) => /^en/i.test(v.lang)) ||
        voices[0];
      cachedVoice = priority;
    }
  }
  return cachedVoice;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    voicesLoaded = false;
    cachedVoice = null;
    pickEnglishVoice();
  };
}

export const ttsAvailable = (): boolean =>
  typeof window !== 'undefined' && 'speechSynthesis' in window;

export interface SpeakOptions {
  rate?: number;
  onEnd?: () => void;
}

/** Joue la prononciation d'un texte en anglais. Retourne false si TTS indisponible. */
export function speak(text: string, { rate = 0.92, onEnd }: SpeakOptions = {}): boolean {
  if (!ttsAvailable()) return false;
  const synth = window.speechSynthesis;
  synth.cancel(); // coupe tout audio en cours, comme un lecteur
  const utter = new SpeechSynthesisUtterance(text);
  const voice = pickEnglishVoice();
  if (voice) utter.voice = voice;
  utter.lang = voice?.lang ?? 'en-US';
  utter.rate = rate;
  utter.pitch = 1;
  if (onEnd) {
    utter.onend = onEnd;
    utter.onerror = onEnd;
  }
  synth.speak(utter);
  return true;
}

/** Coupe la lecture en cours. */
export function stopSpeaking(): void {
  if (ttsAvailable()) window.speechSynthesis.cancel();
}
