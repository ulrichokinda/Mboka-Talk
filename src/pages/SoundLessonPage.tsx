import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Check,
  CheckCircle2,
  Ear,
  Mic,
  PartyPopper,
  Repeat,
  X,
} from 'lucide-react';
import { SOUNDS_BY_ID } from '../data/sounds';
import { PACKS_BY_ID } from '../data/lessons';
import { buildSoundQuiz, type SoundQuizQuestion } from '../lib/soundQuiz';
import { playSoundToken } from '../lib/soundAudio';
import { store, useMboka, XP_SOUND } from '../lib/store';
import SoundAudioButton from '../components/SoundAudioButton';
import type { SoundFocus } from '../types';

type SegmentKind = 'intro' | 'listen' | 'quiz' | 'words' | 'shadow' | 'done';

function segmentTitle(kind: SegmentKind): string {
  switch (kind) {
    case 'intro':
      return 'Découverte';
    case 'listen':
      return 'Écoute la paire';
    case 'quiz':
      return 'Discrimination';
    case 'words':
      return 'Mots d’exemple';
    case 'shadow':
      return 'Shadowing';
    case 'done':
      return 'Son travaillé 🎉';
  }
}

export default function SoundLessonPage() {
  const { id } = useParams<{ id: string }>();
  useMboka();
  const focus = id ? SOUNDS_BY_ID[id] : undefined;

  if (!focus) {
    return (
      <div className="p-6 text-center">
        <p className="text-stone-500">Son introuvable.</p>
        <Link to="/packs" className="btn-primary mt-4">
          Retour aux packs
        </Link>
      </div>
    );
  }

  return <SoundContent key={focus.id} focus={focus} />;
}

function SoundContent({ focus }: { focus: SoundFocus }) {
  const segments = useMemo(
    () => ['intro', 'listen', 'quiz', 'words', 'shadow', 'done'] as SegmentKind[],
    [],
  );
  const [index, setIndex] = useState(0);
  const [quiz] = useState(() => buildSoundQuiz(focus, 5));
  const [quizIdx, setQuizIdx] = useState(0);
  const [answered, setAnswered] = useState<null | { correct: boolean }>(null);
  const [correctCount, setCorrectCount] = useState(0);
  /** lignes de shadowing cochées (auto-évaluation, sans IA) */
  const [shadowChecked, setShadowChecked] = useState<Set<string>>(new Set());
  const [xpEarned, setXpEarned] = useState<number | null>(null);
  const finalized = useRef(false);

  const kind = segments[Math.min(index, segments.length - 1)];
  const totalSteps = segments.length;
  const progress = (index / (totalSteps - 1)) * 100;

  // À l'arrivée sur le bilan : enregistre le son comme travaillé (XP une seule fois).
  useEffect(() => {
    if (kind === 'done' && !finalized.current) {
      finalized.current = true;
      if (!store.isSoundDone(focus.id)) {
        setXpEarned(XP_SOUND);
      }
      // Carte SRS « son » (fiche §5.5) : passe le focus en révision long terme
      // (créée aussi si le focus était déjà fait, pour les anciens utilisateurs).
      void store.completeSound(focus.id, {
        en: focus.pairs.map((p) => `${p.a} / ${p.b}`).join(', '),
        fr: `Sons difficiles — ${focus.title} : refais la discrimination à l'oreille.`,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Barre supérieure */}
      <div className="sticky top-0 z-10 bg-sand/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 pb-2 pt-4">
          <Link
            to="/packs"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-50 text-stone-600 shadow-sm ring-1 ring-sand-200"
            aria-label="Quitter le module sons"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-stone-900">{focus.title}</p>
            <p className="text-xs font-medium uppercase tracking-wide text-brand-700">
              {segmentTitle(kind)}
            </p>
          </div>
          <span className="chip">Gratuit</span>
        </div>
        <div className="h-1.5 bg-stone-200">
          <div
            className="lesson-progress h-full rounded-r bg-brand-600"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Contenu */}
      <div className="flex-1 p-4 pb-8">
        {kind === 'intro' && <IntroStep focus={focus} />}
        {kind === 'listen' && <ListenStep focus={focus} />}
        {kind === 'quiz' && (
          <QuizStep
            focus={focus}
            questions={quiz}
            idx={quizIdx}
            answered={answered}
            setAnswered={(a) => {
              if (a.correct) setCorrectCount((c) => c + 1);
              setAnswered(a);
            }}
            next={() => {
              setAnswered(null);
              setQuizIdx((i) => i + 1);
            }}
            // Après le quiz : mots d'exemple (index 3), puis shadowing, puis bilan
            onFinish={() => setIndex(3)}
          />
        )}
        {kind === 'words' && <WordsStep focus={focus} />}
        {kind === 'shadow' && (
          <ShadowStep
            focus={focus}
            checked={shadowChecked}
            toggle={(id) =>
              setShadowChecked((prev) => {
                const next = new Set(prev);
                if (next.has(id)) next.delete(id);
                else next.add(id);
                return next;
              })
            }
          />
        )}
        {kind === 'done' && (
          <DoneStep focus={focus} correctCount={correctCount} xpEarned={xpEarned} />
        )}

        {/* Bas de page */}
        <div className="mt-6">
          {kind !== 'quiz' && kind !== 'done' && (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                className="btn-outline"
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                disabled={index === 0}
              >
                <ArrowLeft size={16} /> Retour
              </button>
              {kind === 'shadow' && shadowChecked.size < focus.shadowing.length ? (
                <p className="flex-1 text-right text-xs text-stone-400">
                  Coche chaque phrase après l’avoir répétée ({shadowChecked.size}/
                  {focus.shadowing.length})
                </p>
              ) : (
                <button
                  type="button"
                  className="btn-primary flex-1"
                  onClick={() => setIndex((i) => i + 1)}
                >
                  {kind === 'intro' ? 'Commencer' : 'Continuer'} <ArrowRight size={16} />
                </button>
              )}
            </div>
          )}
          {kind === 'quiz' && (
            <p className="pt-2 text-center text-xs text-stone-400">
              Écoute et choisis le mot entendu. Sans micro, sans IA : juste ton oreille.
            </p>
          )}
          {kind === 'done' && (
            <Link to="/packs" className="btn-primary w-full">
              Un autre son <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Étapes
// ---------------------------------------------------------------------------

function difficultyDots(d: 1 | 2 | 3) {
  return [1, 2, 3].map((i) => (
    <span
      key={i}
      className={`h-1.5 w-4 rounded-full ${i <= d ? 'bg-brand-600' : 'bg-stone-200'}`}
    />
  ));
}

function IntroStep({ focus }: { focus: SoundFocus }) {
  return (
    <div className="step-in space-y-4">
      <div className="card">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-stone-900">{focus.title}</h1>
            <p className="mt-0.5 text-sm font-semibold text-brand-700">{focus.ipa}</p>
          </div>
          <span className="flex items-center gap-1">{difficultyDots(focus.difficulty)}</span>
        </div>
      </div>
      <div className="card">
        <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
          Pourquoi c’est dur
        </p>
        <p className="mt-1 text-sm leading-relaxed text-stone-700">{focus.why}</p>
      </div>
      <div className="card bg-amber-950/70 !ring-amber-800/70">
        <p className="text-sm">
          <span className="font-semibold text-amber-300">Astuce : </span>
          <span className="text-amber-300">{focus.tip}</span>
        </p>
      </div>
      {focus.jobs.length > 0 && (
        <div className="card bg-brand-50/60 !ring-brand-200">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
            Utile dans tes modules métiers
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {focus.jobs.map((packId) => {
              const pack = PACKS_BY_ID[packId];
              if (!pack) return null;
              return (
                <Link
                  key={packId}
                  to="/packs"
                  className="rounded-full bg-sand-50 px-2.5 py-1 text-xs font-semibold text-stone-700 ring-1 ring-sand-200"
                >
                  🧰 {pack.title}
                </Link>
              );
            })}
          </div>
        </div>
      )}
      <div className="card bg-brand-50/70 !ring-brand-200">
        <p className="flex items-center gap-2 text-sm">
          <Ear size={16} className="shrink-0 text-brand-700" />
          <span>
            Écoute, compare, puis répète : <span className="font-semibold">+15 XP</span> à la fin.
          </span>
        </p>
      </div>
    </div>
  );
}

function ListenStep({ focus }: { focus: SoundFocus }) {
  return (
    <div className="step-in space-y-3">
      <p className="px-1 text-sm text-stone-500">
        Écoute les deux mots de chaque paire, en alternance. Le son change{' '}
        <span className="font-semibold text-stone-700">à la fin du mot</span> — entraîne ton
        oreille.
      </p>
      {focus.pairs.map((pair) => (
        <div key={pair.id} className="card !p-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-50 py-3 text-sm font-bold text-stone-900 ring-1 ring-brand-100 transition active:scale-95"
              onClick={() => {
                void playSoundToken(focus.id, pair.a, {
                  onEnd: () => {
                    void playSoundToken(focus.id, pair.b);
                  },
                });
              }}
            >
              <AudioLines size={16} className="text-brand-700" /> A · {pair.a}
            </button>
            <button
              type="button"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sand-100 py-3 text-sm font-bold text-stone-900 ring-1 ring-sand-200 transition active:scale-95"
              onClick={() => {
                void playSoundToken(focus.id, pair.b, {
                  onEnd: () => {
                    void playSoundToken(focus.id, pair.a);
                  },
                });
              }}
            >
              <AudioLines size={16} className="text-stone-500" /> B · {pair.b}
            </button>
          </div>
          <div className="mt-3 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm text-stone-700">{pair.note}</p>
              {pair.job && <p className="mt-0.5 text-xs text-stone-400">{pair.job}</p>}
            </div>
            <div className="flex shrink-0 gap-1.5">
              <SoundAudioButton focusId={focus.id} token={pair.a} size={34} />
              <SoundAudioButton focusId={focus.id} token={pair.b} size={34} />
            </div>
          </div>
        </div>
      ))}
      <p className="px-1 pt-1 text-center text-xs text-stone-400">
        Astuce : ferme les yeux et écoute la paire plusieurs fois avant de passer au test.
      </p>
    </div>
  );
}

function QuizStep({
  focus,
  questions,
  idx,
  answered,
  setAnswered,
  next,
  onFinish,
}: {
  focus: SoundFocus;
  questions: SoundQuizQuestion[];
  idx: number;
  answered: null | { correct: boolean };
  setAnswered: (a: { correct: boolean }) => void;
  next: () => void;
  onFinish: () => void;
}) {
  const q = questions[idx];
  const isLast = idx === questions.length - 1;

  // Lecture automatique de la question d'écoute (si réglage activé)
  useEffect(() => {
    if (!q) return;
    if (!store.settings.soundEnabled || !store.settings.autoPlay) return;
    if (answered === null) {
      const t = setTimeout(() => {
        void playSoundToken(focus.id, q.audio);
      }, 300);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, idx, answered]);

  if (!q) return null;

  return (
    <div className="step-in space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
          Question {idx + 1} / {questions.length}
        </p>
        <div className="flex gap-1">
          {questions.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-6 rounded-full ${
                i < idx ? 'bg-brand-600' : i === idx ? 'bg-brand-300' : 'bg-stone-200'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold leading-snug text-stone-900">Qu’as-tu entendu ?</h2>
          <SoundAudioButton focusId={focus.id} token={q.audio} size={44} />
        </div>

        {answered === null ? (
          <div className="mt-4 grid grid-cols-2 gap-2">
            {q.options.map((opt) => (
              <button
                key={opt}
                type="button"
                className="btn-outline !justify-center !py-4 text-base font-bold"
                onClick={() => setAnswered({ correct: opt === q.answer })}
              >
                {opt}
              </button>
            ))}
          </div>
        ) : (
          <div
            className={`mt-4 rounded-lg p-4 ${answered.correct ? 'bg-success-50' : 'bg-red-950/40'}`}
          >
            <p
              className={`flex items-center gap-2 font-bold ${
                answered.correct ? 'text-success-700' : 'text-red-300'
              }`}
            >
              {answered.correct ? <CheckCircle2 size={18} /> : <X size={18} />}
              {answered.correct ? 'Bien joué !' : 'C’était : ' + q.answer}
            </p>
            <p className="mt-1 text-sm text-stone-700">{q.note}</p>
            {q.job && <p className="mt-1 text-xs text-stone-400">{q.job}</p>}
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                className="btn-outline flex-1"
                onClick={() => {
                  void playSoundToken(focus.id, q.audio);
                }}
              >
                <AudioLines size={16} /> Réécouter
              </button>
              <button
                type="button"
                className="btn-primary flex-1"
                onClick={isLast ? onFinish : next}
              >
                {isLast ? 'Voir mon bilan' : 'Question suivante'} <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function WordsStep({ focus }: { focus: SoundFocus }) {
  return (
    <div className="step-in space-y-2.5">
      <p className="px-1 text-sm text-stone-500">
        Des mots où ce son revient souvent, dans le contexte du travail. Écoute puis répète.
      </p>
      <div className="grid gap-2.5">
        {focus.words.map((w, i) => (
          <div key={i} className="card flex items-center gap-3 !p-3.5">
            <span className="text-xs font-bold text-stone-300">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-stone-900">{w.en}</p>
              <p className="text-sm text-stone-500">{w.fr}</p>
              {w.job && (
                <span className="mt-0.5 inline-block rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-500">
                  {w.job}
                </span>
              )}
            </div>
            <SoundAudioButton focusId={focus.id} token={w.en} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ShadowStep({
  focus,
  checked,
  toggle,
}: {
  focus: SoundFocus;
  checked: Set<string>;
  toggle: (id: string) => void;
}) {
  const total = focus.shadowing.length;
  const done = checked.size;
  return (
    <div className="step-in space-y-2.5">
      <div className="card bg-sky-950/70 !ring-sky-800/70">
        <p className="flex items-center gap-2 text-sm">
          <Mic size={16} className="shrink-0 text-sky-300" />
          <span>
            <span className="font-semibold">Shadowing :</span> écoute la phrase, puis répète-la{' '}
            <span className="font-semibold">à voix haute pour toi-même</span>. Aucune analyse vocale
            : c’est toi qui valides.
          </span>
        </p>
      </div>
      {focus.shadowing.map((line, i) => {
        const lineId = line.id ?? `${focus.id}-sh-${i}`;
        const isChecked = checked.has(lineId);
        return (
          <div
            key={lineId}
            className={`card !p-3.5 transition ${isChecked ? 'ring-brand-300' : ''}`}
          >
            <div className="flex items-start gap-3">
              <SoundAudioButton focusId={focus.id} token={line.en} size={38} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug text-stone-900">{line.en}</p>
                <p className="text-sm text-stone-500">{line.fr}</p>
                {line.job && (
                  <span className="mt-1 inline-block rounded-full bg-sky-900/50 px-2 py-0.5 text-xs font-semibold text-sky-300">
                    {line.job}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => toggle(lineId)}
                aria-pressed={isChecked}
                aria-label={`J’ai répété : ${line.en}`}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${
                  isChecked ? 'bg-success-600 text-white' : 'bg-stone-100 text-stone-400'
                }`}
              >
                <Check size={18} />
              </button>
            </div>
          </div>
        );
      })}
      <p className="px-1 text-center text-xs text-stone-400">
        {done}/{total} phrase{done > 1 ? 's' : ''} répétée{done > 1 ? 's' : ''} — coche après chaque
        répétition.
      </p>
    </div>
  );
}

function DoneStep({
  focus,
  correctCount,
  xpEarned,
}: {
  focus: SoundFocus;
  correctCount: number;
  xpEarned: number | null;
}) {
  return (
    <div className="step-in flex flex-col items-center gap-4 pt-6 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-success-100 text-success-700">
        <PartyPopper size={40} />
      </span>
      <h2 className="text-2xl font-extrabold text-stone-900">Son travaillé !</h2>
      <div className="card w-full text-left">
        <p className="text-sm font-semibold text-stone-900">
          {focus.title} — {correctCount}/5 bonnes réponses à l’écoute
        </p>
        {xpEarned !== null ? (
          <p className="mt-1 text-sm text-brand-700">+{xpEarned} XP gagnés</p>
        ) : (
          <p className="mt-1 text-sm text-stone-400">
            Déjà travaillé — bravo pour l’entraînement !
          </p>
        )}
        <p className="mt-2 text-sm text-stone-500">
          La discrimination s’améliore avec la répétition : reviens sur ce son dans quelques jours
          et réécoute les paires avant une journée de travail.
        </p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <Link to="/packs" className="btn-outline w-full">
          <Repeat size={16} /> Choisir un autre son
        </Link>
        <Link to="/review" className="btn-primary w-full">
          <Ear size={16} /> Réviser maintenant
        </Link>
      </div>
    </div>
  );
}
