// Prononciation anglaise.
//
// En APK Android, `window.speechSynthesis` n'existe pas dans le WebView : on
// passe par le moteur TTS du téléphone via @capacitor-community/text-to-speech.
// Sur le web (PWA), on garde la Web Speech API. Les MP3 préenregistrés restent
// prioritaires là où ils existent (soundAudio / listenAudio / storyAudio).
//
// Netteté : avant de parler, le texte est nettoyé (emoji, markdown, « & ») et
// découpé en phrases courtes. Un seul énoncé géant donne un débit haché et
// avale la fin des mots ; des phrases séparées se prononcent proprement, et le
// moteur ne coupe plus le dernier mot.

import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { speechRate } from './speechRate';

const NATIVE = Capacitor.isNativePlatform();
const hasWebSpeech = (): boolean =>
  typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Débit de base, avant la vitesse choisie dans les réglages (un peu posé). */
export const BASE_RATE = 0.98;

/** Longueur maximale d'un énoncé : au-delà, la fin des mots se perd. */
const MAX_CHUNK = 180;

// ---------------------------------------------------------------------------
// Préparation du texte
// ---------------------------------------------------------------------------

/**
 * Nettoie un texte pour la synthèse : retire emoji et markdown, dit « and »
 * pour « & », et termine par une ponctuation — sans quoi certains moteurs
 * coupent la dernière syllabe.
 */
export function normalizeForSpeech(text: string): string {
  const cleaned = text
    .replace(/[\p{Extended_Pictographic}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/gu, ' ')
    .replace(/[*_`#>|~]+/g, ' ')
    .replace(/\s*&\s*/g, ' and ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  return /[.!?;:,]$/.test(cleaned) ? cleaned : `${cleaned}.`;
}

/** Découpe un énoncé trop long (virgules puis espaces), sans casser un mot. */
function splitLong(text: string, max: number): string[] {
  const parts: string[] = [];
  let rest = text;
  while (rest.length > max) {
    const window = rest.slice(0, max);
    const cut = Math.max(window.lastIndexOf(', '), window.lastIndexOf(' '));
    const at = cut > 40 ? cut + 1 : max;
    parts.push(rest.slice(0, at).trim());
    rest = rest.slice(at).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

/**
 * Phrases à prononcer, dans l'ordre : groupes de phrases courtes (≤ 180
 * caractères), pour un débit net et une fin de mot toujours audible.
 */
export function speechChunks(text: string, max = MAX_CHUNK): string[] {
  const clean = normalizeForSpeech(text);
  if (!clean) return [];
  const sentences = clean.match(/[^.!?;:]+[.!?;:]*/g) ?? [clean];
  const chunks: string[] = [];
  let current = '';
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;
    if (!current) {
      current = sentence;
    } else if (`${current} ${sentence}`.length <= max) {
      current = `${current} ${sentence}`;
    } else {
      chunks.push(current);
      current = sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks.flatMap((chunk) => (chunk.length <= max ? [chunk] : splitLong(chunk, max)));
}

// ---------------------------------------------------------------------------
// Web Speech (PWA)
// ---------------------------------------------------------------------------

let cachedVoice: SpeechSynthesisVoice | null = null;
let voicesLoaded = false;

/** Voix réputées les plus nettes, par ordre de préférence. */
const PREFERRED_VOICE =
  /google uk english female|google us english|microsoft .*(natural|online)|samantha|karen|daniel|serena|aria|jenny|guy/i;

/**
 * Meilleure voix anglaise disponible : voix « naturelle » connue d'abord, puis
 * anglais britannique local, puis n'importe quel anglais local, puis le reste.
 */
function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (!hasWebSpeech()) return null;
  if (cachedVoice) return cachedVoice;
  if (!voicesLoaded) {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      voicesLoaded = true;
      const english = voices.filter((v) => /^en/i.test(v.lang));
      cachedVoice =
        english.find((v) => PREFERRED_VOICE.test(v.name)) ||
        english.find((v) => /en[-_]GB/i.test(v.lang) && v.localService) ||
        english.find((v) => v.localService) ||
        english[0] ||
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

/** Langue anglaise installée sur l'appareil (repli en-GB, plus proche du programme). */
let langPromise: Promise<string> | null = null;
function englishLang(): Promise<string> {
  langPromise ??= TextToSpeech.getSupportedLanguages()
    .then(({ languages }) => {
      const english = (languages ?? []).filter((l) => /^en([-_]|$)/i.test(l));
      return english.find((l) => /^en[-_]GB$/i.test(l)) ?? english[0] ?? 'en-GB';
    })
    .catch(() => 'en-GB');
  return langPromise;
}

async function speakNative(text: string, baseRate: number, onEnd?: () => void): Promise<void> {
  try {
    // `queueStrategy` par défaut (Flush) coupe déjà la phrase précédente.
    await TextToSpeech.speak({
      text: normalizeForSpeech(text),
      lang: await englishLang(),
      rate: speechRate(baseRate),
      pitch: 1,
      volume: 1,
    });
  } catch {
    // Moteur TTS indisponible : on n'empêche pas l'interface de continuer.
  } finally {
    onEnd?.();
  }
}

function speakWeb(text: string, baseRate: number, onEnd?: () => void): boolean {
  if (!hasWebSpeech()) return false;
  const synth = window.speechSynthesis;
  const chunks = speechChunks(text);
  if (chunks.length === 0) return false;
  synth.cancel(); // coupe tout audio en cours, comme un lecteur
  const voice = pickEnglishVoice();
  const rate = speechRate(baseRate);
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    onEnd?.();
  };
  // Chrome ignore parfois un speak() lancé dans la même tâche qu'un cancel() :
  // on laisse au moteur le temps d'oublier la lecture annulée.
  window.setTimeout(() => {
    chunks.forEach((chunk, i) => {
      const utter = new SpeechSynthesisUtterance(chunk);
      if (voice) utter.voice = voice;
      utter.lang = voice?.lang ?? 'en-GB';
      utter.rate = rate;
      utter.pitch = 1;
      utter.volume = 1;
      if (i === chunks.length - 1) {
        utter.onend = finish;
        utter.onerror = finish;
      }
      synth.speak(utter);
    });
  }, 60);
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
export function speak(text: string, { rate = BASE_RATE, onEnd }: SpeakOptions = {}): boolean {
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
