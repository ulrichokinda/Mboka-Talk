import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, PartyPopper, Play, X } from 'lucide-react';
import { LESSONS_BY_ID, PACKS_BY_ID } from '../data/lessons';
import { conjugationOfLesson } from '../data/conjugaison';
import { buildExercises, type Exercise } from '../lib/exercises';
import { store, useMboka, XP_LESSON } from '../lib/store';
import { speak } from '../lib/tts';
import AudioButton from '../components/AudioButton';
import type { Lesson } from '../types';

type SegmentKind = 'intro' | 'vocab' | 'phrases' | 'dialogue' | 'exercises' | 'done';

/** XP gagné par bonne réponse au test de fin de leçon. */
const EXERCISE_XP = 4;

function segmentTitle(kind: SegmentKind): string {
  switch (kind) {
    case 'intro':
      return 'Objectif de la leçon';
    case 'vocab':
      return 'Vocabulaire';
    case 'phrases':
      return 'Phrases clés';
    case 'dialogue':
      return 'Mise en situation';
    case 'exercises':
      return 'Petit test';
    case 'done':
      return 'Leçon terminée 🎉';
  }
}

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  useMboka();
  const lesson = id ? LESSONS_BY_ID[id] : undefined;

  if (!lesson) {
    return (
      <div className="p-6 text-center">
        <p className="text-stone-500">Leçon introuvable.</p>
        <Link to="/" className="btn-primary mt-4">
          Retour à l’accueil
        </Link>
      </div>
    );
  }

  return <LessonContent key={lesson.id} lesson={lesson} />;
}

function LessonContent({ lesson }: { lesson: Lesson }) {
  const segments: SegmentKind[] = useMemo(
    () => ['intro', 'vocab', 'phrases', 'dialogue', 'exercises', 'done'] as SegmentKind[],
    [],
  );
  const [index, setIndex] = useState(0);
  const [exercises] = useState(() => buildExercises(lesson, 6));
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [answered, setAnswered] = useState<null | { correct: boolean }>(null);
  const [correctCount, setCorrectCount] = useState(0);
  /** XP affiché sur le bilan — figé à la complétion (le store ne le déduit plus). */
  const [xpEarned, setXpEarned] = useState<number | null>(null);
  const finalized = useRef(false);

  const kind = segments[Math.min(index, segments.length - 1)];
  const pack = PACKS_BY_ID[lesson.packId];
  const paid = Boolean(pack.priceFcfa);
  const locked = paid && !store.isLessonUnlocked(lesson);
  // 1re leçon d'un pack payant : essai gratuit (leçon accessible, pack encore verrouillé)
  const freePreview = paid && !store.isPackUnlocked(pack.id) && !locked;

  const totalSteps = segments.length;
  const progress = (index / (totalSteps - 1)) * 100;

  // À l'arrivée sur l'écran final : marque la leçon comme terminée une seule fois.
  useEffect(() => {
    if (kind === 'done' && !finalized.current) {
      finalized.current = true;
      // XP (leçon + bonus exercices) uniquement à la première complétion :
      // rejouer une leçon déjà finie n'apporte plus rien.
      if (!store.isLessonDone(lesson.id)) {
        const bonus = correctCount * EXERCISE_XP;
        setXpEarned(XP_LESSON + bonus);
        void store.completeLesson(lesson, bonus);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  // TTS auto-joué une fois sur les segments audibles (si réglage activé).
  useEffect(() => {
    if (!store.settings.soundEnabled || !store.settings.autoPlay) return;
    if (kind === 'vocab' && lesson.vocab[0]) void speak(lesson.vocab[0].en);
    else if (kind === 'phrases' && lesson.phrases[0]) void speak(lesson.phrases[0].en);
    else if (kind === 'dialogue' && lesson.dialogue[0]) void speak(lesson.dialogue[0].en);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  if (locked) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-8 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-stone-200 text-stone-500">
          <Lock size={30} />
        </span>
        <h1 className="text-xl font-bold text-stone-900">Leçon verrouillée</h1>
        <p className="text-sm text-stone-500">
          Cette leçon fait partie du pack « {pack.title} ». L’abonnement mensuel ouvre tous les
          packs d’un coup — depuis l’onglet Packs.
        </p>
        <Link to="/packs" className="btn-primary">
          S’abonner — tous les packs
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Barre supérieure */}
      <div className="sticky top-0 z-10 bg-sand/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 pb-2 pt-4">
          <Link
            to="/"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-50 text-stone-600 shadow-sm ring-1 ring-sand-200"
            aria-label="Quitter la leçon"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-stone-900">{lesson.title}</p>
            <p className="text-[11px] font-medium uppercase tracking-wide text-brand-700">
              {segmentTitle(kind)}
            </p>
          </div>
          <span className="chip">{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 bg-stone-200">
          <div
            className="lesson-progress h-full rounded-r bg-brand-600"
            style={{ width: `${progress}%` }}
          />
        </div>
        {freePreview && (
          <div className="flex items-center justify-between gap-2 bg-brand-600 px-4 py-2 text-xs font-semibold text-white">
            <span>Leçon d’essai gratuite du pack « {pack.title} »</span>
            <Link to="/packs" className="shrink-0 underline underline-offset-2">
              S’abonner
            </Link>
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="flex-1 p-4 pb-8">
        {kind === 'intro' && <IntroStep lesson={lesson} />}
        {kind === 'vocab' && <VocabStep lesson={lesson} />}
        {kind === 'phrases' && <PhrasesStep lesson={lesson} />}
        {kind === 'dialogue' && <DialogueStep lesson={lesson} />}
        {kind === 'exercises' && (
          <ExercisesStep
            exercises={exercises}
            exerciseIdx={exerciseIdx}
            answered={answered}
            setAnswered={(a) => {
              if (a.correct) setCorrectCount((c) => c + 1);
              setAnswered(a);
            }}
            next={() => {
              setAnswered(null);
              setExerciseIdx((i) => i + 1);
            }}
            onFinish={() => setIndex(segments.length - 1)}
          />
        )}
        {kind === 'done' && (
          <DoneStep lesson={lesson} correctCount={correctCount} xpEarned={xpEarned} />
        )}

        {/* Bas de page */}
        <div className="mt-6">
          {kind !== 'exercises' && kind !== 'done' && (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                className="btn-outline"
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                disabled={index === 0}
              >
                <ArrowLeft size={16} /> Retour
              </button>
              <button
                type="button"
                className="btn-primary flex-1"
                onClick={() => setIndex((i) => i + 1)}
              >
                {kind === 'intro' ? 'Commencer' : 'Continuer'} <ArrowRight size={16} />
              </button>
            </div>
          )}
          {kind === 'done' && (
            <Link to="/" className="btn-primary w-full">
              Terminer <ArrowRight size={16} />
            </Link>
          )}
          {kind === 'exercises' && (
            <p className="pt-2 text-center text-xs text-stone-400">
              Avance dans le test pour finir la leçon.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Étapes
// ---------------------------------------------------------------------------

function IntroStep({ lesson }: { lesson: Lesson }) {
  return (
    <div className="step-in space-y-4">
      <div className="card">
        <h1 className="text-xl font-extrabold text-stone-900">{lesson.title}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="chip">⏱ {lesson.durationMin} min</span>
          <span className="chip">Leçon {lesson.order}</span>
        </div>
      </div>
      <div className="card">
        <p className="text-xs font-bold uppercase tracking-wide text-brand-700">Objectif</p>
        <p className="mt-1 font-semibold text-stone-900">{lesson.goal}</p>
      </div>
      <div className="card">
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
          Mise en situation
        </p>
        <p className="mt-1 text-sm leading-relaxed text-stone-700">{lesson.intro}</p>
      </div>
      {lesson.rule && (
        <div className="card bg-violet-50/70 !ring-violet-200">
          <p className="text-xs font-bold uppercase tracking-wide text-violet-700">
            {lesson.grammarLevel ? `La règle · ${lesson.grammarLevel.toUpperCase()}` : 'La règle'}
          </p>
          <p className="mt-1 text-sm font-semibold leading-relaxed text-violet-900">
            {lesson.rule}
          </p>
          {conjugationOfLesson(lesson.id) && (
            <Link
              to={`/conjugaison/${conjugationOfLesson(lesson.id)!.id}`}
              className="mt-2 flex items-center justify-between rounded-xl bg-white/70 px-3 py-2 text-xs font-bold text-violet-700"
            >
              <span>📋 Table de conjugaison de ce temps</span>
              <ArrowRight size={14} />
            </Link>
          )}
        </div>
      )}
      <div className="card bg-brand-50/70 !ring-brand-200">
        <p className="text-sm">
          💪 À la fin : <span className="font-semibold">{lesson.vocab.length} mots</span> et{' '}
          <span className="font-semibold">{lesson.phrases.length} phrases</span> ajoutés à ta
          révision personnelle.
        </p>
      </div>
    </div>
  );
}

function VocabStep({ lesson }: { lesson: Lesson }) {
  return (
    <div className="step-in space-y-2.5">
      {lesson.vocab.map((v, i) => (
        <div key={i} className="card flex items-start gap-3 !p-3.5">
          <span className="mt-1 text-xs font-bold text-stone-300">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="font-bold text-stone-900">{v.en}</p>
              <p className="text-sm text-stone-500">→ {v.fr}</p>
            </div>
            {v.example && (
              <p className="mt-1 text-sm italic text-stone-600">
                « {v.example} »{v.exampleFr ? ` — ${v.exampleFr}` : ''}
              </p>
            )}
          </div>
          <AudioButton text={v.en} />
        </div>
      ))}
    </div>
  );
}

function PhrasesStep({ lesson }: { lesson: Lesson }) {
  return (
    <div className="step-in space-y-2.5">
      <p className="px-1 text-sm text-stone-500">
        Les phrases à connaître par cœur. Écoute, répète à voix haute, puis continue.
      </p>
      {lesson.phrases.map((p, i) => (
        <div key={i} className="card flex items-start gap-3 !p-3.5">
          <div className="min-w-0 flex-1">
            <p className="font-bold text-stone-900">{p.en}</p>
            <p className="text-sm text-stone-500">{p.fr}</p>
          </div>
          <AudioButton text={p.en} />
        </div>
      ))}
      {lesson.tip && (
        <div className="card bg-amber-50/70 !ring-amber-200">
          <p className="text-sm">
            <span className="font-semibold text-amber-800">Astuce : </span>
            <span className="text-amber-900">{lesson.tip}</span>
          </p>
        </div>
      )}
    </div>
  );
}

function DialogueStep({ lesson }: { lesson: Lesson }) {
  return (
    <div className="step-in space-y-2.5">
      <p className="px-1 text-sm text-stone-500">
        Une scène réelle. Écoute chaque réplique et répète à voix haute.
      </p>
      {lesson.dialogue.map((line, i) => {
        const isA = line.who === 'A';
        const speaker = isA ? lesson.speakers.a : lesson.speakers.b;
        return (
          <div key={i} className={`flex ${isA ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] ${isA ? 'text-right' : 'text-left'}`}>
              <p className="mb-1 px-1 text-[10px] font-bold uppercase tracking-wide text-stone-400">
                {speaker}
              </p>
              <div
                className={`inline-flex items-start gap-2 rounded-2xl px-3.5 py-2.5 text-left ${
                  isA
                    ? 'rounded-br-sm bg-brand-700 text-white'
                    : 'rounded-bl-sm bg-sand-50 text-stone-900 ring-1 ring-sand-200'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold">{line.en}</p>
                  <p className={`text-xs ${isA ? 'text-white/75' : 'text-stone-500'}`}>{line.fr}</p>
                </div>
                <AudioButton text={line.en} size={30} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Test & bilan
// ---------------------------------------------------------------------------

function ExercisesStep({
  exercises,
  exerciseIdx,
  answered,
  setAnswered,
  next,
  onFinish,
}: {
  exercises: Exercise[];
  exerciseIdx: number;
  answered: null | { correct: boolean };
  setAnswered: (a: { correct: boolean }) => void;
  next: () => void;
  onFinish: () => void;
}) {
  const ex = exercises[exerciseIdx];
  const isLast = exerciseIdx === exercises.length - 1;

  // TTS auto sur les questions « écoute »
  useEffect(() => {
    if (ex?.kind === 'listen' && ex.audio && store.settings.soundEnabled && !answered) {
      const t = setTimeout(() => speak(ex.audio!), 250);
      return () => clearTimeout(t);
    }
  }, [ex, exerciseIdx, answered]);

  if (!ex) return null;

  return (
    <div className="step-in space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
          Question {exerciseIdx + 1} / {exercises.length}
        </p>
        <div className="flex gap-1">
          {exercises.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-6 rounded-full ${
                i < exerciseIdx
                  ? 'bg-brand-600'
                  : i === exerciseIdx
                    ? 'bg-brand-300'
                    : 'bg-stone-200'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="card">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-bold leading-snug text-stone-900">{ex.prompt}</h2>
          {ex.kind === 'listen' && ex.audio && <AudioButton text={ex.audio} size={40} />}
        </div>

        {answered === null ? (
          <div className="mt-4 grid gap-2">
            {ex.options.map((opt) => (
              <button
                key={opt}
                type="button"
                className="btn-outline !justify-start !py-3 text-left"
                onClick={() => setAnswered({ correct: opt === ex.answer })}
              >
                {opt}
              </button>
            ))}
          </div>
        ) : (
          <div
            className={`mt-4 rounded-lg p-4 ${answered.correct ? 'bg-success-50' : 'bg-red-50'}`}
          >
            <p
              className={`flex items-center gap-2 font-bold ${
                answered.correct ? 'text-success-700' : 'text-red-600'
              }`}
            >
              {answered.correct ? <CheckCircle2 size={18} /> : <X size={18} />}
              {answered.correct ? 'Bien joué !' : 'Pas tout à fait.'}
            </p>
            <p className="mt-1 text-sm text-stone-700">{ex.feedback}</p>
            <button
              type="button"
              className="btn-primary mt-4 w-full"
              onClick={isLast ? onFinish : next}
            >
              {isLast ? 'Voir mon bilan' : 'Question suivante'} <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function DoneStep({
  lesson,
  correctCount,
  xpEarned,
}: {
  lesson: Lesson;
  correctCount: number;
  xpEarned: number | null;
}) {
  return (
    <div className="step-in flex flex-col items-center gap-4 pt-6 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-success-100 text-success-700">
        <PartyPopper size={40} />
      </span>
      <h2 className="text-2xl font-extrabold text-stone-900">Leçon terminée !</h2>
      <div className="card w-full text-left">
        <p className="text-sm font-semibold text-stone-900">
          {lesson.title} — {correctCount}/{6} bonnes réponses
        </p>
        {xpEarned !== null && (
          <p className="mt-1 text-sm text-brand-700">
            +{xpEarned} XP · {lesson.vocab.length + lesson.phrases.length} nouvelles cartes dans ta
            révision personnelle
          </p>
        )}
        <p className="mt-2 text-sm text-stone-500">
          Tes nouvelles cartes sont prêtes : réviser maintenant ancre mieux. Ensuite, la répétition
          espacée te les rappellera au bon moment.
        </p>
      </div>
      <Link to="/review" className="btn-outline w-full">
        <Play size={16} /> Réviser maintenant
      </Link>
    </div>
  );
}
