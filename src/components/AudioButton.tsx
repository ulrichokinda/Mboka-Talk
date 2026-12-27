import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { playCoreAudio } from '../lib/coreAudio';

interface Props {
  text: string;
  size?: number;
  className?: string;
}

/** Bouton « écouter » : joue le texte en voix anglaise (fichier MP3 ou TTS). */
export default function AudioButton({ text, size = 34, className = '' }: Props) {
  const [playing, setPlaying] = useState(false);

  const play = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing) return;
    if (!playCoreAudio(text, { onEnd: () => setPlaying(false) })) return;
    setPlaying(true);
  };

  return (
    <button
      type="button"
      onClick={play}
      aria-label="Écouter la prononciation"
      title="Écouter"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${
        playing
          ? 'bg-white/30 text-white'
          : 'bg-brand-100 text-brand-800 hover:bg-brand-200'
      } ${className}`}
      style={{ width: size, height: size }}
    >
      {playing ? (
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sand-50 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sand-50" />
        </span>
      ) : (
        <Volume2 size={16} />
      )}
    </button>
  );
}
