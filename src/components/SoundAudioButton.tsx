import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { playSoundAudio, stopSoundAudio } from '../lib/soundAudio';

interface Props {
  /** Chemin public du MP3 (ex. audio/sounds-fiches/o-court/son_..._gb.mp3) */
  path?: string;
  /** Texte lu (repli TTS + accessibilité) */
  text: string;
  size?: number;
  /** Texte affiché dans le bouton à la place de l'icône (ex. « Lent ») */
  label?: string;
  /** Style : principal (fond marque) ou secondaire */
  tone?: 'brand' | 'plain' | 'soft';
  className?: string;
}

/** Bouton « écouter » du module Sons difficiles (fichier préenregistré, repli TTS). */
export default function SoundAudioButton({
  path,
  text,
  size = 36,
  label,
  tone = 'brand',
  className = '',
}: Props) {
  const [playing, setPlaying] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stopSoundAudio();
    };
  }, []);

  const play = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing) {
      stopSoundAudio();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    const ok = playSoundAudio(path, text, {
      onEnd: () => {
        if (mounted.current) setPlaying(false);
      },
    });
    if (!ok) setPlaying(false);
  };

  const toneClass =
    tone === 'plain'
      ? 'bg-sand-100 text-stone-700 hover:bg-sand-200 ring-1 ring-sand-200'
      : tone === 'soft'
        ? 'bg-brand-50 text-brand-800 hover:bg-brand-100 ring-1 ring-brand-100'
        : 'bg-brand-700 text-white hover:bg-brand-800';

  const icon = playing ? (
    <span className="relative flex h-2.5 w-2.5">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-current" />
    </span>
  ) : (
    <Volume2 size={16} />
  );

  return (
    <button
      type="button"
      onClick={play}
      aria-label={playing ? `Arrêter ${text}` : `Écouter ${text}`}
      className={`flex shrink-0 items-center justify-center gap-1 rounded-full text-xs font-bold transition active:scale-90 ${toneClass} ${
        label ? 'min-h-9 px-3' : ''
      } ${className}`}
      style={label ? undefined : { width: size, height: size }}
    >
      {icon}
      {label && <span>{label}</span>}
    </button>
  );
}
