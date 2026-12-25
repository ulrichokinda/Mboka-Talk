import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Repeat } from 'lucide-react';
import { store, useMboka } from '../lib/store';
import { sortReviewQueue } from '../lib/srs';
import { speak } from '../lib/tts';
import AudioButton from '../components/AudioButton';
import type { SrsCard } from '../types';

export default function ReviewPage() {
  useMboka();
  const [queue, setQueue] = useState<SrsCard[]>([]);
  const [pos, setPos] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);
  const [stats, setStats] = useState({ ok: 0, again: 0, fail: 0 });
  // Verrou anti double-tap : évite de noter deux fois la même carte.
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);

  // Charge la file au premier rendu de la page.
  useEffect(() => {
    setQueue(sortReviewQueue(store.dueCards()));
    setPos(0);
    setRevealed(false);
    setDone(false);
    setStats({ ok: 0, again: 0, fail: 0 });
  }, []);

  const card = queue[pos];

  async function rate(grade: 'fail' | 'again' | 'ok') {
    if (!card || busy.current) return;
    busy.current = true;
    setSaving(true);
    try {
      await store.rateCard(card.id, grade);
      setStats((s) => ({ ...s, [grade]: s[grade] + 1 }));
      if (pos + 1 >= queue.length) {
        setDone(true);
      } else {
        setPos((p) => p + 1);
        setRevealed(false);
      }
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  // Joue l'audio à chaque nouvelle carte (si activé).
  useEffect(() => {
    if (card && store.settings.soundEnabled) {
      const t = setTimeout(() => speak(card.en), 200);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.id]);

  if (queue.length === 0) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-8 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success-100 text-success-700">
          <Check size={30} />
        </span>
        <h1 className="text-xl font-bold text-stone-900">Rien à réviser !</h1>
        <p className="text-sm text-stone-500">
          {store.cards.length > 0
            ? 'Reviens demain : tes cartes seront prêtes au bon moment.'
            : 'Termine d’abord une leçon pour créer tes cartes de révision.'}
        </p>
        <Link to="/" className="btn-primary">
          <ArrowLeft size={16} /> Retour à l’accueil
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-8 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-success-100 text-success-700">
          <Repeat size={38} />
        </span>
        <h1 className="text-xl font-extrabold text-stone-900">Séance terminée !</h1>
        <p className="text-sm text-stone-500">
          {stats.ok} réussies · {stats.again} presque · {stats.fail} à retravailler
        </p>
        <Link to="/" className="btn-primary">
          Retour à l’accueil
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col p-4">
      <header className="flex items-center justify-between pb-3 pt-2">
        <h1 className="text-lg font-extrabold text-stone-900">Révision</h1>
        <span className="chip">
          {pos + 1} / {queue.length}
        </span>
      </header>

      {/* Carte */}
      <div className="flex flex-1 flex-col justify-center">
        <div
          className="card flex flex-col items-center gap-4 py-10 text-center"
          onClick={() => !revealed && setRevealed(true)}
        >
          <div className="flex items-center gap-2">
            <span className="chip">
              {card.kind === 'vocab'
                ? 'Vocabulaire'
                : card.kind === 'sound'
                  ? 'Son difficile'
                  : card.kind === 'rule'
                    ? 'Règle'
                    : 'Phrase'}
            </span>
            <span className="chip">Boîte {card.box + 1}</span>
          </div>
          <div
            onClick={(e) => {
              e.stopPropagation();
              speak(card.en);
            }}
            className="mt-1 cursor-pointer"
            role="button"
            aria-label="Écouter la carte"
          >
            <AudioButton text={card.en} size={44} />
          </div>
          <p className={`text-xl font-bold ${revealed ? 'text-stone-900' : 'text-stone-900'}`}>
            {card.en}
          </p>

          {revealed ? (
            <div className="step-in w-full space-y-2">
              <p className="text-lg font-semibold text-brand-800">{card.fr}</p>
              {card.example && (
                <p className="text-sm italic text-stone-500">
                  « {card.example} »{card.exampleFr ? ` — ${card.exampleFr}` : ''}
                </p>
              )}
              <p className="pt-1 text-xs text-stone-400">
                {card.reviews} révision{card.reviews > 1 ? 's' : ''} ·{' '}
                {card.box === 0 ? 'nouvelle carte' : `boîte ${card.box + 1}`}
              </p>
            </div>
          ) : (
            <p className="text-sm text-stone-400">Touche la carte pour voir la traduction.</p>
          )}
        </div>

        {/* Boutons de notation */}
        {revealed ? (
          <div className="step-in mt-4 grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={saving}
              className="btn !bg-red-500 !text-white hover:!bg-red-600"
              onClick={() => rate('fail')}
            >
              Raté
            </button>
            <button
              type="button"
              disabled={saving}
              className="btn !bg-amber-400 !text-white hover:!bg-amber-500"
              onClick={() => rate('again')}
            >
              Presque
            </button>
            <button
              type="button"
              disabled={saving}
              className="btn !bg-success-600 !text-white hover:!bg-success-700"
              onClick={() => rate('ok')}
            >
              <Check size={16} /> Bien
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn-primary mt-4 w-full"
            onClick={() => setRevealed(true)}
          >
            Voir la réponse <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
