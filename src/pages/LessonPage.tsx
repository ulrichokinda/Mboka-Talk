// Page de leçon — parcours « méthode Wlingua » (fiche §5) :
//
//   objectif → petits blocs de vocabulaire, chacun SUIVI d'exercices sur les
//   mots qu'on vient de voir → phrases (écoute, ordre, trous) → dialogue →
//   révision finale mélangée → bilan.
//
// Toutes les consignes passent par tp() : elles changent de langue avec le
// réglage d'interface (français / lingala), sans laisser une seule phrase en
// dur. Le contenu anglais à apprendre reste en anglais, toujours accompagné de
// sa traduction française.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Ear,
  ArrowRight,
  CheckCircle2,
  Lock,
  Play,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { LESSONS_BY_ID, PACKS_BY_ID } from '../data/lessons';
import { conjugationOfLesson } from '../data/conjugaison';
import {
  buildLessonPath,
  checkPractice,
  isPractice,
  practiceCount,
  type LessonPathStep,
  type PracticeStep,
  type TeachStep,
} from '../lib/lessonPath';
import { tp } from '../lib/i18n';
import { store, useMboka, XP_LESSON } from '../lib/store';
import { speak } from '../lib/tts';
import AudioButton from '../components/AudioButton';
import { soundsForLesson } from '../lib/soundLinks';
import { ArtTrophy } from '../components/Illustrations';
import type { Lesson } from '../types';

/** XP gagné par bonne réponse du parcours. */
const EXERCISE_XP = 4;

function stepTitle(step: LessonPathStep): string {
  switch (step.kind) {
    case 'goal':
      return tp('lesson.step.goal');
    case 'teach':
      return step.block === 'vocab'
        ? tp('lesson.step.vocab')
        : step.block === 'phrases'
          ? tp('lesson.step.phrases')
          : tp('lesson.step.dialogue');
    case 'done':
      return tp('lesson.done.title');
    default:
      return step.review ? tp('lesson.step.review') : tp('lesson.step.practice');
  }
}

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  useMboka();
  const lesson = id ? LESSONS_BY_ID[id] : undefined;

  if (!lesson) {
    return (
      <div className="p-6 text-center">
        <p className="text-stone-500">{tp('lesson.notFound')}</p>
        <Link to="/" className="btn-primary mt-4">
          {tp('lesson.home')}
        </Link>
      </div>
    );
  }

  return <LessonContent key={lesson.id} lesson={lesson} />;
}

function LessonContent({ lesson }: { lesson: Lesson }) {
  useMboka();
  const path = useMemo(() => buildLessonPath(lesson), [lesson]);
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  /** XP affiché sur le bilan — figé à la complétion (le store ne le déduit plus). */
  const [xpEarned, setXpEarned] = useState<number | null>(null);
  const finalized = useRef(false);

  const step = path[Math.min(index, path.length - 1)];
  const totalQuestions = useMemo(() => practiceCount(path), [path]);
  const questionNo = useMemo(
    () => path.slice(0, index + 1).filter(isPractice).length,
    [path, index],
  );

  const pack = PACKS_BY_ID[lesson.packId];
  const paid = Boolean(pack.priceFcfa);
  const locked = paid && !store.isLessonUnlocked(lesson);
  // 1re leçon d'un pack payant : essai gratuit (leçon accessible, pack verrouillé)
  const freePreview = paid && !store.isPackUnlocked(pack.id) && !locked;

  const progress = path.length > 1 ? (index / (path.length - 1)) * 100 : 0;

  const goNext = useCallback(
    () => setIndex((i) => Math.min(i + 1, path.length - 1)),
    [path.length],
  );
  const goBack = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  // À l'arrivée sur l'écran final : marque la leçon comme terminée une seule fois.
  useEffect(() => {
    if (step.kind !== 'done' || finalized.current) return;
    finalized.current = true;
    if (!store.isLessonDone(lesson.id)) {
      const bonus = correctCount * EXERCISE_XP;
      setXpEarned(XP_LESSON + bonus);
      void store.completeLesson(lesson, bonus);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.kind]);

  if (locked) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-8 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-stone-200 text-stone-500">
          <Lock size={30} />
        </span>
        <h1 className="text-xl font-bold text-stone-900">{tp('lesson.locked.title')}</h1>
        <p className="text-sm text-stone-500">{tp('lesson.locked.desc', { pack: pack.title })}</p>
        <Link to="/packs" className="btn-primary">
          {tp('lesson.locked.cta')}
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
            aria-label={tp('lesson.quit')}
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-stone-900">{lesson.title}</p>
            <p className="text-xs font-medium uppercase tracking-wide text-brand-700">
              {stepTitle(step)}
            </p>
          </div>
          <span className="chip">{tp('lesson.progress', { pct: Math.round(progress) })}</span>
        </div>
        <div className="h-1.5 bg-stone-200">
          <div
            className="lesson-progress h-full rounded-r bg-brand-600"
            style={{ width: `${progress}%` }}
          />
        </div>
        {freePreview && (
          <div className="flex items-center justify-between gap-2 bg-brand-600 px-4 py-2 text-xs font-semibold text-white">
            <span>{tp('lesson.preview', { pack: pack.title })}</span>
            <Link to="/packs" className="shrink-0 underline underline-offset-2">
              {tp('lesson.preview.cta')}
            </Link>
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="flex-1 p-4 pb-8">
        {step.kind === 'goal' && <GoalView lesson={lesson} />}
        {step.kind === 'teach' && <TeachView step={step} lesson={lesson} />}
        {step.kind === 'done' && (
          <DoneView
            lesson={lesson}
            correctCount={correctCount}
            total={totalQuestions}
            xpEarned={xpEarned}
          />
        )}
        {isPractice(step) && (
          <PracticeView
            key={step.id}
            step={step}
            number={questionNo}
            total={totalQuestions}
            onAnswered={(correct) => {
              if (correct) setCorrectCount((c) => c + 1);
            }}
            onNext={goNext}
          />
        )}

        {/* Bas de page : les étapes d'explication avancent d'un bouton, les
            questions gèrent elles-mêmes « Vérifier » puis « Continuer ». */}
        <div className="mt-6">
          {(step.kind === 'goal' || step.kind === 'teach') && (
            <div className="flex items-center justify-between gap-3">
              <button type="button" className="btn-outline" onClick={goBack} disabled={index === 0}>
                <ArrowLeft size={16} /> {tp('lesson.back')}
              </button>
              <button type="button" className="btn-primary flex-1" onClick={goNext}>
                {step.kind === 'goal' ? tp('lesson.start') : tp('lesson.continue')}{' '}
                <ArrowRight size={16} />
              </button>
            </div>
          )}
          {step.kind === 'done' && (
            <Link to="/" className="btn-primary w-full">
              {tp('lesson.done.home')} <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Objectif
// ---------------------------------------------------------------------------

function GoalView({ lesson }: { lesson: Lesson }) {
  const linkedSounds = soundsForLesson(lesson.id);
  return (
    <div className="step-in space-y-4">
      <div className="card">
        <h1 className="text-xl font-extrabold text-stone-900">{lesson.title}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="chip">⏱ {tp('lesson.duration', { min: lesson.durationMin })}</span>
          <span className="chip">
            {tp('lesson.goalLabel')} · {lesson.order}
          </span>
        </div>
      </div>
      <div className="card">
        <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
          {tp('lesson.goalLabel')}
        </p>
        <p className="mt-1 font-semibold text-stone-900">{lesson.goal}</p>
      </div>
      <div className="card">
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
          {tp('lesson.situationLabel')}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-stone-700">{lesson.intro}</p>
      </div>
      {lesson.rule && (
        <div className="card bg-violet-950/70 !ring-violet-800/70">
          <p className="text-xs font-bold uppercase tracking-wide text-violet-300">
            {lesson.grammarLevel
              ? `${tp('lesson.rule')} · ${lesson.grammarLevel.toUpperCase()}`
              : tp('lesson.rule')}
          </p>
          <p className="mt-1 text-sm font-semibold leading-relaxed text-violet-300">
            {lesson.rule}
          </p>
          {conjugationOfLesson(lesson.id) && (
            <Link
              to={`/conjugaison/${conjugationOfLesson(lesson.id)!.id}`}
              className="mt-2 flex items-center justify-between rounded-xl bg-sand-100 px-3 py-2 text-xs font-bold text-violet-300"
            >
              <span>📋 {tp('lesson.ruleTable')}</span>
              <ArrowRight size={14} />
            </Link>
          )}
        </div>
      )}
      <div className="card bg-brand-50/70 !ring-brand-200">
        <p className="text-sm">
          {tp('lesson.cardCount', {
            words: lesson.vocab.length,
            phrases: lesson.phrases.length,
          })}
        </p>
      </div>
      {linkedSounds.length > 0 && (
        <div className="card space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-400">
            <Ear size={13} /> Sons difficiles liés à cette leçon
          </p>
          {linkedSounds.map((fiche) => (
            <Link
              key={fiche.id}
              to={`/sound/${fiche.id}`}
              className="flex items-center justify-between gap-2 text-sm font-semibold text-brand-700"
            >
              <span>{fiche.title}</span>
              <ArrowRight size={14} className="shrink-0 text-stone-300" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Blocs d'explication (vocabulaire, phrases, dialogue)
// ---------------------------------------------------------------------------

function TeachView({ step, lesson }: { step: TeachStep; lesson: Lesson }) {
  return (
    <div className="step-in space-y-2.5">
      {step.total > 1 && (
        <p className="px-1 text-xs font-semibold uppercase tracking-wide text-stone-400">
          {tp('lesson.block', { part: step.part, total: step.total })}
        </p>
      )}

      {step.block === 'vocab' &&
        (step.vocab ?? []).map((v, i) => (
          <div key={`${v.en}-${i}`} className="card flex items-start gap-3 !p-3.5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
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

      {step.block === 'phrases' && (
        <>
          {(step.phrases ?? []).map((p, i) => (
            <div key={`${p.en}-${i}`} className="card flex items-start gap-3 !p-3.5">
              <div className="min-w-0 flex-1">
                {p.image && (
                  <img
                    src={p.image}
                    alt={p.imageAlt ?? p.en}
                    loading="lazy"
                    className="mb-2.5 w-full rounded-xl object-cover ring-1 ring-sand-200"
                  />
                )}
                <p className="font-bold text-stone-900">{p.en}</p>
                <p className="text-sm text-stone-500">{p.fr}</p>
              </div>
              <AudioButton text={p.en} />
            </div>
          ))}
          {lesson.tip && (
            <div className="card bg-amber-950/70 !ring-amber-800/70">
              <p className="text-sm">
                <span className="font-semibold text-amber-300">{tp('lesson.tip')} : </span>
                <span className="text-amber-300">{lesson.tip}</span>
              </p>
            </div>
          )}
        </>
      )}

      {step.block === 'dialogue' &&
        (step.dialogue ?? []).map((line, i) => {
          const isA = line.who === 'A';
          const speaker = isA ? lesson.speakers.a : lesson.speakers.b;
          return (
            <div key={i} className={`flex ${isA ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] ${isA ? 'text-right' : 'text-left'}`}>
                <p className="mb-1 px-1 text-xs font-bold uppercase tracking-wide text-stone-400">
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
                    <p className={`text-xs ${isA ? 'text-white/75' : 'text-stone-500'}`}>
                      {line.fr}
                    </p>
                  </div>
                  <AudioButton text={line.en} size={30} />
                </div>
              </div>
            </div>
          );
        })}

      {step.block === 'dialogue' && step.rule && (
        <div className="card bg-violet-950/70 !ring-violet-800/70">
          <p className="text-xs font-bold uppercase tracking-wide text-violet-300">
            {tp('lesson.rule')}
          </p>
          <p className="mt-1 text-sm font-semibold leading-relaxed text-violet-300">{step.rule}</p>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Questions (5 formats)
// ---------------------------------------------------------------------------

function PracticeView({
  step,
  number,
  total,
  onAnswered,
  onNext,
}: {
  step: PracticeStep;
  number: number;
  total: number;
  onAnswered: (correct: boolean) => void;
  onNext: () => void;
}) {
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<number[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);

  const submit = useCallback(
    (value: string | string[]) => {
      if (checked) return;
      if (typeof value === 'string') setPicked(value);
      const ok = checkPractice(step, value);
      setChecked(true);
      setCorrect(ok);
      onAnswered(ok);
    },
    [checked, onAnswered, step],
  );

  // Écoute : la phrase est jouée automatiquement à l'arrivée sur la question.
  useEffect(() => {
    if (step.kind !== 'listen' || !step.audio) return;
    if (!store.settings.soundEnabled || checked) return;
    const timer = window.setTimeout(() => speak(step.audio!), 250);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.id]);

  const words = step.words ?? [];
  const bank = words.map((word, i) => ({ word, i })).filter(({ i }) => !chosen.includes(i));
  const ready = step.kind === 'order' ? chosen.length === words.length : text.trim().length > 0;

  return (
    <div className="step-in space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
          {tp('lesson.question', { n: number, total })}
        </p>
        {step.review && (
          <span className="rounded-full bg-violet-900/50 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-violet-300">
            {tp('lesson.step.review')}
          </span>
        )}
      </div>

      <div className="card">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold leading-snug text-stone-900">
            {tp(step.prompt.key, step.prompt.params)}
          </h2>
          {step.audio && <AudioButton text={step.audio} size={40} />}
        </div>

        {step.kind === 'listen' && (
          <button
            type="button"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-50 py-3 font-bold text-brand-800 ring-1 ring-brand-200"
            onClick={() => speak(step.audio!, { rate: 0.85 })}
          >
            <Volume2 size={18} /> {tp('lesson.replay')}
          </button>
        )}

        {/* Choix multiple / écoute / trous : un appui = une réponse */}
        {(step.kind === 'choice' || step.kind === 'listen' || step.kind === 'blank') && (
          <div className="mt-4 grid gap-2">
            {(step.options ?? []).map((opt) => {
              const isAnswer = opt === step.answer;
              const isWrongPick = checked && opt === picked && !isAnswer;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={checked}
                  className={`btn-outline !justify-start !py-3 text-left ${
                    checked && isAnswer
                      ? '!border-success-500 !bg-success-50 !text-success-700'
                      : isWrongPick
                        ? '!border-red-400 !bg-red-950/40 !text-red-300'
                        : checked
                          ? 'opacity-60'
                          : ''
                  }`}
                  onClick={() => submit(opt)}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {/* Saisie libre */}
        {step.kind === 'type' && (
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (ready) submit(text);
            }}
          >
            <input
              autoFocus
              value={text}
              disabled={checked}
              onChange={(e) => setText(e.target.value)}
              placeholder={tp('lesson.input.placeholder')}
              aria-label={tp('lesson.input.placeholder')}
              className="min-w-0 flex-1 rounded-xl border border-sand-200 bg-sand-50 px-3 py-2.5 text-sm font-semibold text-stone-900 outline-none focus:border-brand-500"
            />
            <button type="submit" className="btn-primary" disabled={!ready || checked}>
              {tp('lesson.check')}
            </button>
          </form>
        )}

        {/* Remise en ordre */}
        {step.kind === 'order' && (
          <div className="mt-4 space-y-3">
            <div className="flex min-h-12 flex-wrap gap-2 rounded-xl border border-dashed border-sand-300 bg-sand-50 p-2">
              {chosen.length === 0 && (
                <span className="px-1 py-1 text-xs text-stone-400">
                  {tp('lesson.order.placeholder')}
                </span>
              )}
              {chosen.map((wordIndex, pos) => (
                <button
                  key={`${wordIndex}-${pos}`}
                  type="button"
                  disabled={checked}
                  className="rounded-lg bg-brand-700 px-2.5 py-1.5 text-sm font-semibold text-white"
                  onClick={() => setChosen((c) => c.filter((_, i) => i !== pos))}
                >
                  {words[wordIndex]}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {bank.map(({ word, i }) => (
                <button
                  key={`${word}-${i}`}
                  type="button"
                  disabled={checked}
                  className="rounded-lg bg-sand-50 px-2.5 py-1.5 text-sm font-semibold text-stone-800 ring-1 ring-sand-200"
                  onClick={() => setChosen((c) => [...c, i])}
                >
                  {word}
                </button>
              ))}
            </div>
            {!checked && (
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setChosen([])}
                  disabled={chosen.length === 0}
                >
                  <RotateCcw size={15} /> {tp('lesson.reset')}
                </button>
                <button
                  type="button"
                  className="btn-primary flex-1"
                  disabled={!ready}
                  onClick={() => submit(chosen.map((i) => words[i]))}
                >
                  {tp('lesson.check')}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Retour : toujours la bonne réponse + l'explication bilingue */}
        {checked && (
          <div
            className={`mt-4 rounded-lg p-4 ${correct ? 'bg-success-50' : 'bg-red-950/40'}`}
          >
            <p
              className={`flex items-center gap-2 font-bold ${
                correct ? 'text-success-700' : 'text-red-300'
              }`}
            >
              {correct ? <CheckCircle2 size={18} /> : <X size={18} />}
              {correct ? tp('lesson.correct') : tp('lesson.wrong')}
            </p>
            {!correct && (
              <p className="mt-1 text-sm font-semibold text-stone-800">
                {tp('lesson.answerIs', { answer: step.answer })}
              </p>
            )}
            <p className="mt-1 text-sm text-stone-700">
              {tp(step.feedback.key, step.feedback.params)}
            </p>
            <button type="button" className="btn-primary mt-4 w-full" onClick={onNext}>
              {tp('lesson.continue')} <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Bilan
// ---------------------------------------------------------------------------

function DoneView({
  lesson,
  correctCount,
  total,
  xpEarned,
}: {
  lesson: Lesson;
  correctCount: number;
  total: number;
  xpEarned: number | null;
}) {
  return (
    <div className="step-in flex flex-col items-center gap-4 pt-6 text-center">
      {/* Illustration de réussite : parlante même sans lire le bilan. */}
      <ArtTrophy className="h-36 w-56 anim-pop" />
      <h2 className="text-2xl font-extrabold text-stone-900">{tp('lesson.done.title')}</h2>
      <div className="card w-full text-left">
        <p className="text-sm font-semibold text-stone-900">
          {lesson.title} — {tp('lesson.done.score', { correct: correctCount, total })}
        </p>
        {xpEarned !== null && (
          <p className="mt-1 text-sm text-brand-700">
            {tp('lesson.done.xp', {
              xp: xpEarned,
              cards: lesson.vocab.length + lesson.phrases.length,
            })}
          </p>
        )}
        <p className="mt-2 text-sm text-stone-500">{tp('lesson.done.hint')}</p>
      </div>
      <Link to="/review" className="btn-outline w-full">
        <Play size={16} /> {tp('lesson.done.review')}
      </Link>
    </div>
  );
}
