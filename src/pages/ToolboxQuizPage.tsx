// Quiz « boîte à outils » : 10 questions tirées des 937 fiches (phrases utiles,
// adverbes, prépositions, verbes, adjectifs, BE/HAVE et leurs pièges).
// La promesse : la référence devient exercice. Chaque ERREUR envoie la fiche en
// révision espacée avec la même clé que le bouton « Réviser » de la page
// boîte à outils — jamais de doublon, la carte rejoint la file de révision.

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
import AudioButton from '../components/AudioButton';
import { buildToolboxQuiz, type ToolboxQuizQuestion } from '../lib/toolboxQuiz';
import { store, useMboka } from '../lib/store';

/** XP : +3 par bonne réponse, +15 bonus si score parfait (comme le quiz modaux). */
const XP_PER_CORRECT = 3;
const XP_PERFECT_BONUS = 15;

export default function ToolboxQuizPage() {
  useMboka();
  const [session, setSession] = useState(0); // incrémente pour relancer une partie
  const questions = useMemo<ToolboxQuizQuestion[]>(
    () => buildToolboxQuiz(10),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session],
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [addedCards, setAddedCards] = useState(0); // fiches envoyées en révision
  const [finished, setFinished] = useState(false);
  const [xpEarned, setXpEarned] = useState<number | null>(null);
  const [isRecord, setIsRecord] = useState(false);

  const q = questions[index];
  const best = store.progress.toolboxQuizBest ?? 0;

  const answer = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    if (opt === q.answer) {
      setCorrectCount((c) => c + 1);
    } else {
      // L'erreur devient un travail : la fiche part en révision espacée.
      void store
        .addExpressionCard({ id: q.cardId, en: q.en, fr: q.fr })
        .then(() => setAddedCards((n) => n + 1));
    }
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
    const record = await store.recordToolboxQuizScore(finalScore);
    setIsRecord(record);
    setFinished(true);
  };

  const restart = () => {
    setSession((s) => s + 1);
    setIndex(0);
    setPicked(null);
    setCorrectCount(0);
    setAddedCards(0);
    setFinished(false);
    setXpEarned(null);
    setIsRecord(false);
  };

  const showQuestionAudio = q.kind === 'en2fr'; // le prompt est en anglais

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Barre supérieure */}
      <div className="sticky top-0 z-10 bg-sand/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 pb-2 pt-4">
          <Link
            to="/toolbox"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-50 text-stone-600 shadow-sm ring-1 ring-sand-200"
            aria-label="Retour à la boîte à outils"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-stone-900">Quiz — Boîte à outils</p>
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
            style={{ width: finished ? '100%' : `${(index / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex-1 p-4 pb-8">
        {!finished && q && (
          <div className="step-in space-y-4">
            <div className="card">
              <div className="mb-2 flex items-center gap-2">
                <span className="chip !bg-violet-950/40 !text-violet-300">{q.source}</span>
                {showQuestionAudio && <AudioButton text={q.speakText} size={30} />}
              </div>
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
                className={`card ${
                  picked === q.answer ? 'bg-success-50 !ring-success-200' : 'bg-red-950/40 !ring-red-800/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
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
                  <AudioButton text={q.speakText} size={30} />
                </div>
                <p className="mt-1 whitespace-pre-line text-sm text-stone-700">{q.explain}</p>
                {picked !== q.answer && (
                  <p className="mt-2 text-xs font-semibold text-brand-700">
                    📌 Cette fiche part dans ta révision espacée — elle te reposera la question
                    demain.
                  </p>
                )}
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
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 text-brand-700">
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
              {addedCards > 0 ? (
                <p className="mt-1 text-sm text-stone-500">
                  <span className="font-bold text-stone-900">
                    {addedCards} fiche{addedCards > 1 ? 's' : ''}
                  </span>{' '}
                  {addedCards > 1 ? 'sont' : 'est'} partie{addedCards > 1 ? 's' : ''} en révision
                  espacée : elles te reviendront au bon moment pour passer de la consultation à la
                  mémoire.
                </p>
              ) : (
                <p className="mt-1 text-sm text-stone-500">
                  Sans faute — aucune fiche à réviser, le corpus n'a plus de secret pour toi.
                </p>
              )}
              <p className="mt-2 text-sm text-stone-500">
                Meilleur score : <span className="font-bold text-stone-900">{best}/10</span>
                {correctCount === questions.length
                  ? ' — parfait, tu maîtrises la boîte à outils !'
                  : correctCount >= 7
                    ? ' — bon niveau, refais une partie pour voir d’autres fiches.'
                    : ' — refais une partie : chaque question est une fiche de plus ancrée.'}
              </p>
            </div>
            <button type="button" className="btn-primary w-full" onClick={restart}>
              <RotateCcw size={16} /> Rejouer (10 nouvelles questions)
            </button>
            <Link to="/toolbox" className="btn-outline w-full">
              Retour à la boîte à outils
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
