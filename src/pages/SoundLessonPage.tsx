import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  CheckCircle2,
  ChevronRight,
  Ear,
  Flame,
  Mic,
  PartyPopper,
  Repeat,
  Sparkles,
  X,
} from 'lucide-react';
import { SOUNDS_BY_ID, accentLabel } from '../data/sounds';
import { CHAPTERS, CHAPTERS_BY_ID } from '../data/curriculum';
import {
  FICHE_STATUS_LABEL,
  ficheStatus,
  isFichePassed,
  scoreMessage,
  shuffledOptions,
} from '../lib/soundFiches';
import { playSoundAudio, stopSoundAudio } from '../lib/soundAudio';
import { store, useMboka, XP_SOUND } from '../lib/store';
import SoundAudioButton from '../components/SoundAudioButton';
import ShadowingRecorder from '../components/ShadowingRecorder';
import type { SoundFocus, SoundPair, SoundQcmQuestion } from '../types';

type Step = 'decouvrir' | 'paires' | 'qcm' | 'shadowing' | 'test' | 'done';

const STEPS: Step[] = ['decouvrir', 'paires', 'qcm', 'shadowing', 'test', 'done'];

const STEP_TITLE: Record<Step, string> = {
  decouvrir: 'La fiche',
  paires: 'Paires à écouter',
  qcm: 'QCM d’écoute',
  shadowing: 'Shadowing',
  test: 'Mini-test',
  done: 'Bilan',
};

/** Écran fiche d'un son : découverte, paires, QCM, shadowing, mini-test. */
export default function SoundLessonPage() {
  const { id } = useParams<{ id: string }>();
  useMboka();
  const focus = id ? SOUNDS_BY_ID[id] : undefined;

  if (!focus) {
    return (
      <div className="p-6 text-center">
        <p className="text-stone-500">Cette fiche son n’est pas encore disponible.</p>
        <Link to="/sounds" className="btn-primary mt-4">
          Toutes les fiches
        </Link>
      </div>
    );
  }

  return <FicheContent key={focus.id} focus={focus} />;
}

function FicheContent({ focus }: { focus: SoundFocus }) {
  const [step, setStep] = useState<Step>('decouvrir');
  const [testResult, setTestResult] = useState<{ score: number; passed: boolean } | null>(null);
  const [testAttempt, setTestAttempt] = useState(0);
  const [xpEarned, setXpEarned] = useState<number | null>(null);
  const status = ficheStatus(store.progress, focus.id);
  const stepIndex = STEPS.indexOf(step);
  const progress = (stepIndex / (STEPS.length - 1)) * 100;
  const chapter = CHAPTERS_BY_ID[focus.chapitre];
  const chapterNumber = CHAPTERS.findIndex((c) => c.id === focus.chapitre) + 1;
  const dueReview = store
    .dueCards()
    .filter((c) => c.id.startsWith(`sounditem:${focus.id}:`)).length;

  // Coupe l'audio quand on quitte la fiche ou change d'étape.
  useEffect(() => {
    return () => stopSoundAudio();
  }, [step]);

  async function startExercises(): Promise<void> {
    await store.recordSoundExercise(focus.id, { kind: 'pairs' });
    setStep('paires');
  }

  async function finishPairs(): Promise<void> {
    await store.recordSoundExercise(focus.id, { kind: 'pairs' });
    setStep('qcm');
  }

  async function addWrongToReview(wrong: SoundQcmQuestion[]): Promise<void> {
    if (wrong.length === 0) return;
    await store.addSoundReviewItems(
      focus.id,
      wrong.map((q) => ({
        id: q.id,
        word: q.answer,
        fr: `${q.explication} (son : ${focus.title})`,
      })),
    );
  }

  async function finishQcm(result: { score: number; wrong: SoundQcmQuestion[] }): Promise<void> {
    await addWrongToReview(result.wrong);
    await store.recordSoundExercise(focus.id, { kind: 'qcm', score: result.score });
    setStep('shadowing');
  }

  async function finishShadowing(): Promise<void> {
    await store.recordSoundExercise(focus.id, { kind: 'shadowing' });
    setStep('test');
  }

  async function finishTest(result: { score: number; wrong: SoundQcmQuestion[] }): Promise<void> {
    await addWrongToReview(result.wrong);
    const passed = isFichePassed(result.score, focus.test.length);
    if (passed) {
      const first = !store.isSoundDone(focus.id);
      await store.masterSoundFiche(focus.id, result.score, {
        en: focus.pairs.map((p) => `${p.a} / ${p.b}`).join(', '),
        fr: `Sons difficiles — ${focus.title} : refais la discrimination à l’oreille.`,
      });
      if (first) setXpEarned(XP_SOUND);
    } else {
      await store.recordSoundExercise(focus.id, { kind: 'test', score: result.score });
    }
    setTestResult({ score: result.score, passed });
  }

  function retryTest(): void {
    setTestResult(null);
    setTestAttempt((n) => n + 1);
  }

  const back = () => {
    if (stepIndex === 0 || step === 'done') return;
    setStep(STEPS[stepIndex - 1]);
    if (step === 'test') setTestResult(null);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Barre supérieure */}
      <div className="sticky top-0 z-10 bg-sand/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 pb-2 pt-4">
          {stepIndex === 0 ? (
            <Link
              to="/sounds"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand-50 text-stone-600 shadow-sm ring-1 ring-sand-200"
              aria-label="Retour aux sons difficiles"
            >
              <ArrowLeft size={18} />
            </Link>
          ) : (
            <button
              type="button"
              onClick={back}
              disabled={step === 'done'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand-50 text-stone-600 shadow-sm ring-1 ring-sand-200 disabled:opacity-40"
              aria-label="Étape précédente"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-stone-900">{focus.title}</p>
            <p className="text-xs font-medium uppercase tracking-wide text-brand-700">
              {STEP_TITLE[step]}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
              status === 'mastered'
                ? 'bg-success-600/15 text-success-700'
                : status === 'doing'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-stone-100 text-stone-500'
            }`}
          >
            {FICHE_STATUS_LABEL[status]}
          </span>
        </div>
        <div className="h-1.5 bg-stone-200">
          <div
            className="lesson-progress h-full rounded-r bg-brand-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Contenu */}
      <div className="flex-1 p-4 pb-8">
        {step === 'decouvrir' && (
          <DiscoverStep
            focus={focus}
            chapterNumber={chapterNumber}
            chapterTitle={chapter?.title}
            statusLabel={FICHE_STATUS_LABEL[status]}
            dueReview={dueReview}
            onStart={() => void startExercises()}
          />
        )}

        {step === 'paires' && (
          <PairsStep focus={focus} onNext={() => void finishPairs()} onBack={back} />
        )}

        {step === 'qcm' && (
          <QuizRunner
            key={`qcm-${focus.id}`}
            focusId={focus.id}
            title="QCM d’écoute — 5 questions"
            questions={focus.qcm}
            onComplete={(r) => void finishQcm(r)}
          />
        )}

        {step === 'shadowing' && (
          <ShadowingStep focus={focus} onNext={() => void finishShadowing()} onBack={back} />
        )}

        {step === 'test' && (
          <TestStep
            key={`test-${focus.id}-${testAttempt}`}
            focus={focus}
            result={testResult}
            onComplete={(r) => void finishTest(r)}
            onRetry={retryTest}
            onReviewPairs={() => {
              setTestResult(null);
              setStep('paires');
            }}
            onDone={() => setStep('done')}
            onBack={back}
          />
        )}

        {step === 'done' && (
          <DoneStep
            focus={focus}
            score={testResult?.score ?? 0}
            total={focus.test.length}
            xpEarned={xpEarned}
          />
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 1. Découverte : astuce, erreur, mots d'exemple
// ---------------------------------------------------------------------------

function DiscoverStep({
  focus,
  chapterNumber,
  chapterTitle,
  statusLabel,
  dueReview,
  onStart,
}: {
  focus: SoundFocus;
  chapterNumber: number;
  chapterTitle?: string;
  statusLabel: string;
  dueReview: number;
  onStart: () => void;
}) {
  const needed = Math.ceil(focus.test.length * 0.8);
  return (
    <div className="step-in space-y-4">
      <div className="card">
        <p className="text-[11px] font-bold uppercase tracking-wide text-brand-700">
          {accentLabel(focus.accent)} · Niveau {focus.level}
        </p>
        <h1 className="mt-0.5 text-xl font-extrabold leading-snug text-stone-900">
          {focus.title}
        </h1>
        <p className="mt-0.5 text-sm font-semibold text-brand-700">{focus.ipa}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-brand-800">
            Chapitre {chapterNumber}
            {chapterTitle ? ` · ${chapterTitle}` : ''}
          </span>
          <span className="rounded-full bg-stone-100 px-2.5 py-1 text-stone-600">
            {statusLabel}
          </span>
          <span className="rounded-full bg-stone-100 px-2.5 py-1 text-stone-600">
            {focus.pairs.length} paires · {focus.words.length} mots · {focus.shadowing.length}{' '}
            phrases
          </span>
        </div>
      </div>

      <div className="card !bg-amber-50 !ring-amber-200">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800">
          <Sparkles size={14} /> Astuce de bouche
        </p>
        <p className="mt-1 text-sm leading-relaxed text-stone-800">{focus.tip}</p>
      </div>

      <div className="card !bg-red-50 !ring-red-200">
        <p className="text-xs font-bold uppercase tracking-wide text-red-700">
          Erreur typique du francophone
        </p>
        <p className="mt-1 text-sm leading-relaxed text-stone-800">{focus.erreur}</p>
      </div>

      {dueReview > 0 && (
        <Link
          to="/review"
          className="card flex items-center gap-3 !bg-orange-50 !ring-orange-200 !p-3.5"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
            <Flame size={17} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-stone-900">
              {dueReview} mot{dueReview > 1 ? 's' : ''} de cette fiche à revoir
            </p>
            <p className="text-xs text-stone-500">Ils reviennent automatiquement en révision.</p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-orange-500" />
        </Link>
      )}

      <div className="space-y-2">
        <p className="px-1 text-xs font-bold uppercase tracking-wide text-stone-500">
          Mots d’exemple — écoute et répète
        </p>
        {focus.words.map((w, i) => (
          <div key={`${w.en}-${i}`} className="card flex items-center gap-3 !p-3.5">
            <span className="text-xs font-bold text-stone-300">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-stone-900">{w.en}</p>
              <p className="text-sm text-stone-500">{w.fr}</p>
              {w.job && (
                <span className="mt-0.5 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                  {w.job}
                </span>
              )}
            </div>
            <SoundAudioButton path={w.audio} text={w.en} />
          </div>
        ))}
      </div>

      <div className="card !bg-brand-50/70 !ring-brand-200">
        <p className="flex items-start gap-2 text-xs leading-snug text-stone-600">
          <Ear size={15} className="mt-0.5 shrink-0 text-brand-700" />
          <span>
            Parcours de la fiche : paires à écouter (lent / normal) → QCM d’écoute → shadowing
            avec ta voix → mini-test de {focus.test.length} questions ({needed} bonnes réponses pour
            valider). <span className="font-semibold">+{XP_SOUND} XP</span> à la première
            validation.
            Chaque exercice terminé compte pour ton streak.
          </span>
        </p>
      </div>

      <button type="button" onClick={onStart} className="btn-primary w-full">
        Commencer les exercices <ArrowRight size={16} />
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. Paires : écoute alternée, lent / normal, répétition
// ---------------------------------------------------------------------------

/** Joue une suite de sons l'un après l'autre (A → B, lent, ou répétition). */
function playSequence(steps: { path?: string; text: string }[]): void {
  const run = (i: number) => {
    if (i >= steps.length) return;
    playSoundAudio(steps[i].path, steps[i].text, { onEnd: () => run(i + 1) });
  };
  run(0);
}

function PairsStep({
  focus,
  onNext,
  onBack,
}: {
  focus: SoundFocus;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <div className="step-in space-y-3">
      <p className="px-1 text-sm text-stone-500">
        Écoute chaque paire en alternance. <span className="font-semibold text-stone-700">Lent</span>{' '}
        ralentit les deux mots, <span className="font-semibold text-stone-700">Répéter</span> les
        enchaîne deux fois. Ferme les yeux et écoute la différence.
      </p>
      {focus.pairs.map((pair) => (
        <PairCard key={pair.id} pair={pair} />
      ))}
      <div className="flex items-center justify-between gap-3 pt-2">
        <button type="button" className="btn-outline" onClick={onBack}>
          <ArrowLeft size={16} /> Retour
        </button>
        <button type="button" className="btn-primary flex-1" onClick={onNext}>
          Continuer vers le QCM <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

function PairCard({ pair }: { pair: SoundPair }) {
  const normal = [
    { path: pair.audioA, text: pair.a },
    { path: pair.audioB, text: pair.b },
  ];
  const lent = [
    { path: pair.audioALent ?? pair.audioA, text: pair.a },
    { path: pair.audioBLent ?? pair.audioB, text: pair.b },
  ];
  return (
    <div className="card !p-4">
      <div className="flex items-center gap-2">
        <SoundAudioButton
          path={pair.audioA}
          text={pair.a}
          label={`A · ${pair.a}`}
          tone="soft"
          className="flex-1 !justify-center !py-2.5"
        />
        <SoundAudioButton
          path={pair.audioB}
          text={pair.b}
          label={`B · ${pair.b}`}
          tone="plain"
          className="flex-1 !justify-center !py-2.5"
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => playSequence(normal)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-700 py-2.5 text-xs font-bold text-white transition active:scale-95"
        >
          <AudioLines size={15} /> Écouter A → B
        </button>
        <button
          type="button"
          onClick={() => playSequence(lent)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sand-100 px-3 py-2.5 text-xs font-bold text-stone-700 ring-1 ring-sand-200 transition active:scale-95"
        >
          🐢 Lent
        </button>
        <button
          type="button"
          onClick={() => playSequence([...normal, ...normal])}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sand-100 px-3 py-2.5 text-xs font-bold text-stone-700 ring-1 ring-sand-200 transition active:scale-95"
          aria-label={`Répéter la paire ${pair.a} / ${pair.b}`}
        >
          <Repeat size={14} /> Répéter
        </button>
      </div>
      <p className="mt-2 text-sm text-stone-700">{pair.note}</p>
      {pair.job && <p className="mt-0.5 text-xs text-stone-400">{pair.job}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. QCM d'écoute + mini-test (même moteur, 5 questions)
// ---------------------------------------------------------------------------

function QuizRunner({
  focusId,
  title,
  questions,
  onComplete,
}: {
  focusId: string;
  title: string;
  questions: SoundQcmQuestion[];
  onComplete: (r: { score: number; wrong: SoundQcmQuestion[] }) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<SoundQcmQuestion[]>([]);
  const [finished, setFinished] = useState(false);
  const q = questions[idx];
  const options = useMemo(
    () => (q ? shuffledOptions(q) : []),
    // Les options sont retirées à chaque nouvelle question.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [q?.id],
  );

  // Lecture automatique de l'audio (si activé dans les réglages).
  useEffect(() => {
    if (!q || selected !== null) return;
    if (!store.settings.soundEnabled || !store.settings.autoPlay) return;
    const t = setTimeout(() => playSoundAudio(q.audio, q.answer), 300);
    return () => clearTimeout(t);
  }, [q, selected]);

  if (!q) return null;

  if (finished) {
    return (
      <div className="step-in space-y-4">
        <div className="card text-center">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-400">{title}</p>
          <p className="mt-2 text-4xl font-extrabold text-stone-900">
            {score}
            <span className="text-lg font-semibold text-stone-400">/{questions.length}</span>
          </p>
          <p className="mt-1 text-sm font-semibold text-brand-700">
            {scoreMessage(score, questions.length)}
          </p>
        </div>
        {wrong.length > 0 && (
          <div className="card !bg-orange-50 !ring-orange-200">
            <p className="text-xs font-bold uppercase tracking-wide text-orange-700">
              Ajoutés à tes révisions
            </p>
            <ul className="mt-2 space-y-2">
              {wrong.map((w) => (
                <li key={w.id} className="text-sm text-stone-700">
                  <span className="font-bold text-stone-900">{w.answer}</span> — {w.explication}
                </li>
              ))}
            </ul>
          </div>
        )}
        <button
          type="button"
          className="btn-primary w-full"
          onClick={() => onComplete({ score, wrong })}
        >
          Continuer <ArrowRight size={16} />
        </button>
      </div>
    );
  }

  const isLast = idx === questions.length - 1;

  return (
    <div className="step-in space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
          {title} · question {idx + 1} / {questions.length}
        </p>
        <div className="flex gap-1" aria-hidden="true">
          {questions.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-5 rounded-full ${
                i < idx ? 'bg-brand-600' : i === idx ? 'bg-brand-300' : 'bg-stone-200'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold leading-snug text-stone-900">Qu’as-tu entendu ?</h2>
          <SoundAudioButton path={q.audio} text={q.answer} size={44} />
        </div>

        {selected === null ? (
          <div className="mt-4 grid grid-cols-2 gap-2">
            {options.map((opt) => (
              <button
                key={opt}
                type="button"
                className="btn-outline !justify-center !py-4 text-base font-bold"
                onClick={() => {
                  setSelected(opt);
                  if (opt === q.answer) setScore((s) => s + 1);
                  else setWrong((w) => [...w, q]);
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        ) : (
          <div
            className={`mt-4 rounded-xl p-4 ${
              selected === q.answer
                ? 'bg-success-50 ring-1 ring-success-200'
                : 'bg-red-50 ring-1 ring-red-200'
            }`}
          >
            <p
              className={`flex items-center gap-2 font-bold ${
                selected === q.answer ? 'text-success-700' : 'text-red-700'
              }`}
            >
              {selected === q.answer ? <CheckCircle2 size={18} /> : <X size={18} />}
              {selected === q.answer ? 'Bien joué !' : `C’était : ${q.answer}`}
            </p>
            <p className="mt-1 text-sm text-stone-700">{q.explication}</p>
            {q.metier && <p className="mt-1 text-xs text-stone-400">{q.metier}</p>}
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                className="btn-outline flex-1 !py-2.5 text-xs"
                onClick={() => playSoundAudio(q.audio, q.answer)}
              >
                <AudioLines size={15} /> Réécouter
              </button>
              <button
                type="button"
                className="btn-primary flex-1 !py-2.5 text-xs"
                onClick={() => {
                  if (isLast) {
                    setFinished(true);
                  } else {
                    setSelected(null);
                    setIdx((i) => i + 1);
                  }
                }}
              >
                {isLast ? 'Voir mon score' : 'Question suivante'} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-stone-400">
        Fiche {focusId} — écoute sans micro, sans IA : juste ton oreille.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. Shadowing : écouter, répéter, s'enregistrer en local (sans IA)
// ---------------------------------------------------------------------------

function ShadowingStep({
  focus,
  onNext,
  onBack,
}: {
  focus: SoundFocus;
  onNext: () => void;
  onBack: () => void;
}) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const toggle = (lineId: string) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(lineId)) next.delete(lineId);
      else next.add(lineId);
      return next;
    });

  return (
    <div className="step-in space-y-3">
      <div className="card !bg-sky-50 !ring-sky-200">
        <p className="flex items-start gap-2 text-sm text-sky-900">
          <Mic size={17} className="mt-0.5 shrink-0 text-sky-700" />
          <span>
            <span className="font-bold">Shadowing :</span> écoute la phrase (lent puis normal),
            répète-la à voix haute, puis compare avec ta propre voix. Aucune analyse automatique :
            c’est toi qui juges.
          </span>
        </p>
      </div>

      {focus.shadowing.map((line, i) => {
        const lineId = line.id ?? `${focus.id}-s${i + 1}`;
        const isChecked = checked.has(lineId);
        return (
          <div key={lineId} className={`card !p-3.5 ${isChecked ? '!ring-brand-300' : ''}`}>
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug text-stone-900">{line.en}</p>
                <p className="text-sm text-stone-500">{line.fr}</p>
                {line.job && (
                  <span className="mt-1 inline-block rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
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
                <CheckCircle2 size={18} />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <SoundAudioButton
                path={line.audio}
                text={line.en}
                label="Écouter"
                tone="brand"
              />
              <SoundAudioButton
                path={line.audioLent ?? line.audio}
                text={line.en}
                label="Lent"
                tone="plain"
              />
            </div>
            <ShadowingRecorder ficheId={focus.id} lineId={lineId} text={line.en} />
          </div>
        );
      })}

      <p className="px-1 text-center text-xs text-stone-400">
        {checked.size}/{focus.shadowing.length} phrase{checked.size > 1 ? 's' : ''} répétée
        {checked.size > 1 ? 's' : ''} — coche après chaque répétition (facultatif).
      </p>

      <div className="flex items-center justify-between gap-3">
        <button type="button" className="btn-outline" onClick={onBack}>
          <ArrowLeft size={16} /> Retour
        </button>
        <button type="button" className="btn-primary flex-1" onClick={onNext}>
          Passer au mini-test <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. Mini-test de fin de fiche (5 questions) → validation de la fiche
// ---------------------------------------------------------------------------

function TestStep({
  focus,
  result,
  onComplete,
  onRetry,
  onReviewPairs,
  onDone,
  onBack,
}: {
  focus: SoundFocus;
  result: { score: number; passed: boolean } | null;
  onComplete: (r: { score: number; wrong: SoundQcmQuestion[] }) => void;
  onRetry: () => void;
  onReviewPairs: () => void;
  onDone: () => void;
  onBack: () => void;
}) {
  const needed = Math.ceil(focus.test.length * 0.8);
  if (result) {
    return (
      <div className="step-in space-y-4">
        <div className="card text-center">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
            Mini-test — {focus.test.length} questions
          </p>
          <p className="mt-2 text-4xl font-extrabold text-stone-900">
            {result.score}
            <span className="text-lg font-semibold text-stone-400">/{focus.test.length}</span>
          </p>
          <p
            className={`mt-1 text-sm font-bold ${
              result.passed ? 'text-success-700' : 'text-amber-700'
            }`}
          >
            {result.passed
              ? 'Fiche validée ! Elle est maintenant maîtrisée.'
              : `Il faut ${needed} bonnes réponses sur ${focus.test.length} pour valider la fiche.`}
          </p>
          <p className="mt-2 text-sm text-stone-500">{scoreMessage(result.score, focus.test.length)}</p>
        </div>
        {result.passed ? (
          <button type="button" className="btn-primary w-full" onClick={onDone}>
            Voir mon bilan <ArrowRight size={16} />
          </button>
        ) : (
          <div className="space-y-2">
            <p className="rounded-xl bg-orange-50 px-3 py-2 text-xs font-medium text-orange-800 ring-1 ring-orange-200">
              Tes erreurs sont ajoutées à la révision espacée. Réécoute les paires, puis retente le
              mini-test : la fiche reste « en cours » tant qu’elle n’est pas validée.
            </p>
            <button type="button" className="btn-primary w-full" onClick={onRetry}>
              Refaire le mini-test <Repeat size={16} />
            </button>
            <button type="button" className="btn-outline w-full" onClick={onReviewPairs}>
              Réécouter les paires
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="card !bg-brand-50/70 !ring-brand-200 !p-3.5">
        <p className="text-xs font-semibold text-stone-600">
          Mini-test de fin de fiche : {focus.test.length} questions d’écoute. {needed} bonnes
          réponses valident la fiche et la passent en « maîtrisée ».
        </p>
      </div>
      <QuizRunner
        focusId={focus.id}
        title="Mini-test"
        questions={focus.test}
        onComplete={onComplete}
      />
      <button type="button" className="btn-outline w-full" onClick={onBack}>
        <ArrowLeft size={16} /> Retour au shadowing
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. Bilan
// ---------------------------------------------------------------------------

function DoneStep({
  focus,
  score,
  total,
  xpEarned,
}: {
  focus: SoundFocus;
  score: number;
  total: number;
  xpEarned: number | null;
}) {
  return (
    <div className="step-in flex flex-col items-center gap-4 pt-6 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-success-100 text-success-700">
        <PartyPopper size={40} />
      </span>
      <h2 className="text-2xl font-extrabold text-stone-900">Fiche maîtrisée !</h2>
      <div className="card w-full text-left">
        <p className="text-sm font-semibold text-stone-900">{focus.title}</p>
        <p className="mt-1 text-sm text-stone-600">
          Mini-test : {score}/{total} bonnes réponses
        </p>
        {xpEarned !== null ? (
          <p className="mt-1 text-sm font-bold text-brand-700">+{xpEarned} XP gagnés</p>
        ) : (
          <p className="mt-1 text-sm text-stone-400">
            Fiche déjà maîtrisée — bravo pour l’entraînement !
          </p>
        )}
        <p className="mt-2 text-sm text-stone-500">
          Les mots et paires ratés reviennent dans tes révisions. Reviens sur cette fiche dans
          quelques jours pour garder l’oreille.
        </p>
        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-orange-600">
          <Flame size={12} /> Activité du jour comptée pour ton streak.
        </p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <Link to="/review" className="btn-primary w-full">
          <Ear size={16} /> Réviser maintenant
        </Link>
        <Link to="/sounds" className="btn-outline w-full">
          <ArrowLeft size={16} /> Toutes les fiches
        </Link>
      </div>
    </div>
  );
}
