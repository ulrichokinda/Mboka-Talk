import { useEffect, useRef, useState } from 'react';
import { Mic, Play, RotateCcw, Square, Trash2 } from 'lucide-react';
import {
  deleteRecording,
  loadRecording,
  recordingKey,
  saveRecording,
} from '../lib/soundRecordings';

interface Props {
  ficheId: string;
  lineId: string;
  /** Texte de la phrase (pour les libellés accessibles) */
  text: string;
}

type RecState = 'idle' | 'recording' | 'saving';

/**
 * Enregistrement local de la voix (shadowing, sans IA) :
 * 1. l'utilisateur autorise le micro (message clair, permission du navigateur) ;
 * 2. il enregistre sa répétition ;
 * 3. il réécoute sa voix à côté du modèle, puis recommence ou supprime.
 * Le clip reste sur le téléphone (IndexedDB), rien n'est envoyé.
 */
export default function ShadowingRecorder({ ficheId, lineId, text }: Props) {
  const key = recordingKey(ficheId, lineId);
  const [clip, setClip] = useState<Blob | null>(null);
  const [state, setState] = useState<RecState>('idle');
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    void loadRecording(key).then((b) => {
      if (mounted.current) setClip(b);
    });
    return () => {
      mounted.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioRef.current?.pause();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, [key]);

  function stopTracks(): void {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  async function startRecording(): Promise<void> {
    setError(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setError(
        'Le micro n’est pas disponible sur cet appareil ou ce navigateur. Écoute le modèle et répète à voix haute.',
      );
      return;
    }
    try {
      // Demande de permission : le navigateur affiche sa propre fenêtre.
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stopTracks();
        if (timerRef.current) clearTimeout(timerRef.current);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size === 0) {
          setState('idle');
          setError('Rien n’a été enregistré. Réessaie en parlant un peu plus fort.');
          return;
        }
        setState('saving');
        void saveRecording(key, blob).then(() => {
          if (!mounted.current) return;
          setClip(blob);
          setState('idle');
        });
      };
      recorder.start();
      setState('recording');
      // Sécurité : arrêt automatique après 20 s (pas de fichier géant).
      timerRef.current = setTimeout(() => {
        if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
      }, 20_000);
    } catch (e) {
      const name = (e as { name?: string }).name;
      setError(
        name === 'NotAllowedError'
          ? 'Micro refusé. Autorise le micro pour Mboka Talk dans les réglages du navigateur ou du téléphone, puis réessaie.'
          : 'Impossible d’ouvrir le micro. Vérifie qu’il n’est pas utilisé par une autre application.',
      );
      setState('idle');
      stopTracks();
    }
  }

  function stopRecording(): void {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
  }

  function playClip(): void {
    if (!clip) return;
    if (playing) {
      audioRef.current?.pause();
      setPlaying(false);
      return;
    }
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(clip);
    urlRef.current = url;
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlaying(true);
    audio.onended = () => setPlaying(false);
    audio.onerror = () => setPlaying(false);
    void audio.play().catch(() => setPlaying(false));
  }

  async function removeClip(): Promise<void> {
    audioRef.current?.pause();
    setPlaying(false);
    setClip(null);
    await deleteRecording(key);
  }

  const hasClip = clip !== null;

  return (
    <div className="mt-3 rounded-xl bg-sand-50 p-3 ring-1 ring-sand-200">
      <p className="text-[11px] leading-snug text-stone-500">
        <span className="font-semibold text-stone-700">Ta voix, en local :</span> rien n’est envoyé
        sur Internet. L’enregistrement reste sur ton téléphone et tu peux le supprimer.
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        {state === 'recording' ? (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-2 text-xs font-bold text-white transition active:scale-95"
          >
            <Square size={13} /> Arrêter l’enregistrement
          </button>
        ) : (
          <button
            type="button"
            disabled={state === 'saving'}
            onClick={() => void startRecording()}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-700 px-3 py-2 text-xs font-bold text-white transition active:scale-95 disabled:opacity-50"
            aria-label={`Enregistrer ma voix pour : ${text}`}
          >
            <Mic size={14} />
            {state === 'saving' ? 'Enregistrement…' : hasClip ? 'Refaire' : 'Autoriser le micro et m’enregistrer'}
          </button>
        )}

        {hasClip && state !== 'recording' && (
          <>
            <button
              type="button"
              onClick={playClip}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-bold text-stone-700 ring-1 ring-sand-200 transition active:scale-95"
              aria-label={`Écouter ma voix pour : ${text}`}
            >
              {playing ? <Square size={13} /> : <Play size={13} />}
              {playing ? 'Arrêter' : 'Écouter ma voix'}
            </button>
            <button
              type="button"
              onClick={() => void removeClip()}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-stone-400 transition hover:bg-red-50 hover:text-red-600"
              aria-label={`Supprimer mon enregistrement pour : ${text}`}
            >
              <Trash2 size={15} />
            </button>
          </>
        )}
        {state === 'recording' && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" /> Enregistrement en
            cours…
          </span>
        )}
      </div>

      {hasClip && (
        <p className="mt-2 flex items-center gap-1 text-[11px] text-stone-400">
          <RotateCcw size={11} /> Compare : écoute le modèle ci-dessus, puis ta voix.
        </p>
      )}
      {error && (
        <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-2 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200">
          {error}
        </p>
      )}
    </div>
  );
}
