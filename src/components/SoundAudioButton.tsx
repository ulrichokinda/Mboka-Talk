import { useEffect, useReducer, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { loadSoundManifest, playSoundToken, subscribeSoundAudio } from '../lib/soundAudio';

interface Props {
  focusId: string;
  token: string;
  size?: number;
  className?: string;
  /** label du bouton (ex. le mot) si on veut un gros bouton texte */
  label?: string;
}

/**
 * Bouton « écouter » du module Sons difficiles : joue le fichier audio
 * préenregistré (offline) ou la synthèse vocale en repli.
 */
export default function SoundAudioButton({
  focusId,
  token,
  size = 36,
  className = '',
  label,
}: Props) {
  const [playing, setPlaying] = useState(false);
  const [, rerender] = useReducer((x: number) => x + 1, 0);

  useEffect(() => {
    const unsub = subscribeSoundAudio(rerender);
    void loadSoundManifest();
    return unsub;
  }, []);

  const play = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing) return;
    setPlaying(true);
    const ok = playSoundToken(focusId, token, {
      onEnd: () => setPlaying(false),
    });
    if (!ok) setPlaying(false);
  };

  const icon = playing ? (
    <span className="relative flex h-2.5 w-2.5">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sand-50 opacity-75" />
      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sand-50" />
    </span>
  ) : (
    <Volume2 size={16} />
  );

  return (
    <button
      type="button"
      onClick={play}
      aria-label={`Écouter ${token}`}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${
        playing ? 'bg-brand-700 text-white' : 'bg-brand-100 text-brand-800 hover:bg-brand-200'
      } ${className}`}
      style={{ width: size, height: size }}
    >
      {label ? <span className="text-xs font-bold">{label}</span> : icon}
    </button>
  );
}
