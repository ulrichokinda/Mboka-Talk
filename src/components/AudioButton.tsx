import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { speak, ttsAvailable } from '../lib/tts';

interface Props {
  text: string;
  size?: number;
  className?: string;
}

/** Bouton « réécouter » : joue la phrase en voix anglaise (repli silencieux si TTS absent). */
export default function AudioButton({ text, size = 34, className = '' }: Props) {
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(!ttsAvailable());

  useEffect(() => {
    setMissing(!ttsAvailable());
  }, []);

  const play = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing) return;
    const ok = speak(text, { onEnd: () => setPlaying(false) });
    if (!ok) {
      setMissing(true);
    } else {
      setPlaying(true);
    }
  };

  const icon = playing ? (
    <span className="relative flex h-2.5 w-2.5">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
    </span>
  ) : missing ? (
    <VolumeX size={16} />
  ) : (
    <Volume2 size={16} />
  );

  return (
    <button
      type="button"
      onClick={play}
      aria-label="Écouter la prononciation"
      title={missing ? 'Audio indisponible sur cet appareil' : 'Écouter'}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${
        playing
          ? 'bg-white/30 text-white'
          : missing
            ? 'bg-stone-200 text-stone-400'
            : 'bg-brand-100 text-brand-800 hover:bg-brand-200'
      } ${className}`}
      style={playing ? { width: size, height: size } : { width: size, height: size }}
    >
      {icon}
    </button>
  );
}
