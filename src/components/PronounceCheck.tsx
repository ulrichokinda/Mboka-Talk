import { useEffect, useRef, useState } from 'react';
import { Mic, RotateCcw } from 'lucide-react';
import { speak } from '../lib/tts';
import { matchSpoken } from '../lib/conversations';

// Types minimaux de la reconnaissance vocale du navigateur (Chrome / Android).
interface SpeechResultLike {
  results: { 0: { 0: { transcript: string } } };
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechResultLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type RecognitionCtor = new () => SpeechRecognitionLike;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * « Répète à voix haute » : le bouton micro écoute la phrase et dit si elle
 * ressemble à la phrase modèle. Si l'appareil n'a pas de reconnaissance
 * vocale (WebView Android, navigateur ancien), on n'affiche qu'une invitation
 * à répéter après l'audio — jamais de blocage.
 */
export default function PronounceCheck({ expected }: { expected: string }) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState<'ok' | 'close' | null>(null);
  const [heard, setHeard] = useState('');
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setSupported(recognitionCtor() !== null);
    return () => {
      try {
        recRef.current?.stop();
      } catch {
        /* rien à arrêter */
      }
    };
  }, []);

  useEffect(() => {
    setResult(null);
    setHeard('');
  }, [expected]);

  const listen = () => {
    if (listening) return;
    const Ctor = recognitionCtor();
    if (!Ctor) {
      setSupported(false);
      return;
    }
    try {
      const rec = new Ctor();
      recRef.current = rec;
      rec.lang = 'en-GB';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.continuous = false;
      rec.onresult = (event) => {
        const text = event.results[0][0].transcript ?? '';
        setHeard(text);
        setResult(matchSpoken(expected, text) ? 'ok' : 'close');
      };
      rec.onerror = () => {
        setListening(false);
      };
      rec.onend = () => {
        setListening(false);
      };
      setResult(null);
      setHeard('');
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div className="rounded-xl bg-sand-100 p-3">
      <p className="text-[11px] font-semibold text-stone-500">À voix haute</p>
      <p className="mt-0.5 text-sm font-semibold leading-snug text-stone-800">{expected}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => speak(expected)}
          className="rounded-lg bg-brand-100 px-2.5 py-1.5 text-xs font-bold text-brand-800 active:scale-95"
        >
          🔊 Écouter
        </button>
        {supported && (
          <button
            type="button"
            onClick={listen}
            disabled={listening}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold active:scale-95 ${
              listening ? 'bg-red-700 text-white' : 'bg-brand-700 text-white'
            }`}
          >
            {listening ? <RotateCcw size={13} className="animate-spin" /> : <Mic size={13} />}
            {listening ? 'J’écoute…' : 'Je répète'}
          </button>
        )}
      </div>
      {!supported && (
        <p className="mt-2 text-[11px] leading-snug text-stone-400">
          Lis la phrase à voix haute, puis compare-toi à l’audio.
        </p>
      )}
      {result === 'ok' && (
        <p className="mt-2 text-xs font-bold text-emerald-700">Bien ! On t’a compris.</p>
      )}
      {result === 'close' && (
        <p className="mt-2 text-xs leading-snug text-amber-700">
          Presque ! J’ai entendu « {heard} ». Réécoute et essaie encore.
        </p>
      )}
    </div>
  );
}
