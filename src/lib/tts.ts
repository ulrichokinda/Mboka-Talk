// Prononciation anglaise.
//
// En APK Android, `window.speechSynthesis` n'existe pas dans le WebView : on
// passe par le moteur TTS du téléphone via @capacitor-community/text-to-speech.
// Sur le web (PWA), on garde la Web Speech API. Les MP3 préenregistrés restent
// prioritaires là où ils existent (soundAudio / listenAudio / storyAudio).

import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

const NATIVE = Capacitor.isNativePlatform();
const hasWebSpeech = (): boolean =>
  typeof window !== 'undefined' && 'speechSynthesis' in window;

// ---------------------------------------------------------------------------
// Web Speech (PWA)
// ---------------------------------------------------------------------------

let cachedVoice: SpeechSynthesisVoice | null = null;
let voicesLoaded = false;

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (!hasWebSpeech()) return null;
  if (cachedVoice) return cachedVoice;
  if (!voicesLoaded) {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      voicesLoaded = true;
      cachedVoice =
        voices.find((v) => /en[-_]G?B/.test(v.lang) && v.localService) ||
        voices.find((v) => /^en/i.test(v.lang) && v.localService) ||
        voices.find((v) => /^en/i.test(v.lang)) ||
        voices[0];
    }
  }
  return cachedVoice;
}

if (typeof window !== 'undefined' && hasWebSpeech()) {
  window.speechSynthesis.onvoiceschanged = () => {
    voicesLoaded = false;
    cachedVoice = null;
    pickEnglishVoice();
  };
}

// ---------------------------------------------------------------------------
// Voix native Android
// ---------------------------------------------------------------------------

/** Langue anglaise installée sur l'appareil (repli en-US). */
let langPromise: Promise<string> | null = null;
function englishLang(): Promise<string> {
  langPromise ??= TextToSpeech.getSupportedLanguages()
    .then(({ languages }) => {
      const english = (languages ?? []).filter((l) => /^en([-_]|$)/i.test(l));
      return english.find((l) => /^en[-_]GB$/i.test(l)) ?? english[0] ?? 'en-US';
    })
    .catch(() => 'en-US');
  return langPromise;
}

async function speakNative(text: string, rate: number, onEnd?: () => void): Promise<void> {
  try {
    // `queueStrategy` par défaut (Flush) coupe déjà la phrase précédente.
    await TextToSpeech.speak({ text, lang: await englishLang(), rate, pitch: 1, volume: 1 });
  } catch {
    // Moteur TTS indisponible : on n'empêche pas l'interface de continuer.
  } finally {
    onEnd?.();
  }
}

function speakWeb(text: string, rate: number, onEnd?: () => void): boolean {
  if (!hasWebSpeech()) return false;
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

// ---------------------------------------------------------------------------
// API publique
// ---------------------------------------------------------------------------

export interface SpeakOptions {
  rate?: number;
  onEnd?: () => void;
}

/** Joue la prononciation d'un texte en anglais. Retourne false si TTS indisponible. */
export function speak(text: string, { rate = 0.92, onEnd }: SpeakOptions = {}): boolean {
  if (!text.trim()) return false;
  if (NATIVE) {
    void speakNative(text, rate, onEnd);
    return true;
  }
  return speakWeb(text, rate, onEnd);
}

/** Coupe la lecture en cours. */
export function stopSpeaking(): void {
  if (NATIVE) void TextToSpeech.stop().catch(() => {});
  if (hasWebSpeech()) window.speechSynthesis.cancel();
}
