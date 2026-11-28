// Jeu de quiz « Verbes modaux » : 10 questions tirées d'un pool de 70+,
// 4 options, explication pédagogique après chaque réponse, XP au score.
// Les mauvaises réponses proposées sont les erreurs classiques du francophone
// (« she cans », « I can to go », « don't have to » ≠ « mustn't »…).

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { MODAL_QUIZ_POOL, MODAUX_TITLE_BY_ID, pickQuizQuestions } from '../data/modaux';
import { buildModalQuiz, type ModalQuizQuestion } from '../lib/modalQuiz';
import { store, useMboka } from '../lib/store';

/** XP : +3 par bonne réponse, +15 bonus si score parfait. */
const XP_PER_CORRECT = 3;
const XP_PERFECT_BONUS = 15;

export default function ModalQuizPage() {
  useMboka();
  const [session, setSession] = useState(0); // incrémente pour relancer une partie
  const questions = useMemo<ModalQuizQuestion[]>(
    () => buildModalQuiz(pickQuizQuestions(MODAL_QUIZ_POOL, 10), 10),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session],
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [xpEarned, setXpEarned] = useState<number | null>(null);
  const [isRecord, setIsRecord] = useState(false);

  const q = questions[index];
  const best = store.progress.modalQuizBest ?? 0;

  const answer = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    if (opt === q.answer) setCorrectCount((c) => c + 1);
  };

  const next = () => {
    setPicked(null);
    if (index === questions.length - 1) void finish(correctCount);
    else setIndex((i) => i + 1);
  };

  const finish = async (finalScore: number) => {
    const xp =
      finalScore * XP_PER_CORRECT + (finalScore === questions.length ? XP_PERFECT_BONUS : 0);
    setXpEarned(xp);
    await store.addXp(xp);
    const record = await store.recordModalQuizScore(finalScore);
    setIsRecord(record);
    setFinished(true);
  };

  const restart = () => {
    setSession((s) => s + 1);
    setIndex(0);
    setPicked(null);
    setCorrectCount(0);
    setFinished(false);
    setXpEarned(null);
    setIsRecord(false);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Barre supérieure */}
      <div className="sticky top-0 z-10 bg-sand/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 pb-2 pt-4">
          <Link
            to="/packs"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-50 text-stone-600 shadow-sm ring-1 ring-sand-200"
            aria-label="Retour aux packs"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-stone-900">Quiz — Verbes modaux</p>
            <p className="text-xs font-medium uppercase tracking-wide text-brand-700">
              {finished ? 'Résultats' : `Question ${index + 1} / ${questions.length}`}
            </p>
          </div>
          <span className="chip">
            <Trophy size={12} className="text-yellow-500" /> {best}/10
          </span>
        </div>
        <div className="h-1.5 bg-stone-200">
          <div
            className="h-full rounded-r bg-brand-600"
            style={{
              width: finished ? '100%' : `${(index / questions.length) * 100}%`,
            }}
          />
        </div>
      </div>

      <div className="flex-1 p-4 pb-8">
        {!finished && q && (
          <div className="step-in space-y-4">
            <div className="card">
              <span className="chip mb-2 !bg-violet-950/40 !text-violet-300">
                {MODAUX_TITLE_BY_ID[`m-${q.modal === 'may/might' ? 'may-might' : q.modal}`] ??
                  q.modal}
              </span>
              <h2 className="text-lg font-bold leading-snug text-stone-900">{q.prompt}</h2>
              <div className="mt-4 grid gap-2">
                {q.options.map((opt) => {
                  const isAnswer = opt === q.answer;
                  const isPicked = opt === picked;
                  const showStates = picked !== null;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => answer(opt)}
                      disabled={showStates}
                      className={`btn-outline !justify-start !py-3 text-left ${
                        showStates && isAnswer
                          ? '!border-success-500 !bg-success-50 !text-success-700'
                          : showStates && isPicked
                            ? '!border-red-400 !bg-red-950/40 !text-red-300'
                            : ''
                      }`}
                    >
                      {showStates && isAnswer && <CheckCircle2 size={16} className="shrink-0" />}
                      {showStates && isPicked && !isAnswer && <X size={16} className="shrink-0" />}
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {picked !== null && (
              <div
                className={`card ${picked === q.answer ? 'bg-success-50 !ring-success-200' : 'bg-red-950/40 !ring-red-800/70'}`}
              >
                <p
                  className={`flex items-center gap-2 font-bold ${
                    picked === q.answer ? 'text-success-700' : 'text-red-300'
                  }`}
                >
                  {picked === q.answer ? (
                    <>
                      <CheckCircle2 size={18} /> Bien joué !
                    </>
                  ) : (
                    <>
                      <X size={18} /> La bonne réponse : « {q.answer} »
                    </>
                  )}
                </p>
                <p className="mt-1 text-sm text-stone-700">{q.explain}</p>
                <button type="button" className="btn-primary mt-4 w-full" onClick={next}>
                  {index === questions.length - 1 ? 'Voir mon score' : 'Question suivante'}{' '}
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        )}

        {finished && (
          <div className="step-in flex flex-col items-center gap-4 pt-6 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-violet-900/50 text-violet-300">
              <GraduationCap size={40} />
            </span>
            <h2 className="text-2xl font-extrabold text-stone-900">
              {correctCount}/{questions.length} bonnes réponses
            </h2>
            {isRecord && correctCount > 0 && (
              <p className="flex items-center gap-1.5 text-sm font-bold text-yellow-300">
                <Sparkles size={16} /> Nouveau record personnel !
              </p>
            )}
            <div className="card w-full text-left">
              {xpEarned !== null && (
                <p className="text-sm font-semibold text-brand-700">+{xpEarned} XP gagnés</p>
              )}
              <p className="mt-1 text-sm text-stone-500">
                Meilleur score : <span className="font-bold text-stone-900">{best}/10</span>
                {correctCount === questions.length
                  ? ' — sans faute, tu maîtrises les modaux !'
                  : correctCount >= 7
                    ? ' — bon niveau, encore un effort pour le sans-faute.'
                    : ' — refais une partie et lis les explications : chaque erreur est un micro-cours.'}
              </p>
              <p className="mt-2 text-sm text-stone-500">
                Les explications rappellent la règle : après un modal, verbe sans « to » et sans «
                -s ». Révise les leçons du pack pour ancrer.
              </p>
            </div>
            <button type="button" className="btn-primary w-full" onClick={restart}>
              <RotateCcw size={16} /> Rejouer (10 nouvelles questions)
            </button>
            <Link to="/packs" className="btn-outline w-full">
              Retour aux packs
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
