// Lecteur d'écoute (fiche §6.1) : 3 étapes — écoute libre (sans texte, questions
// globales), écoute segmentée (réplique par réplique + questions ciblées),
// écoute aveugle (réplique manquante). Transcription activable/désactivable.
// XP à la complétion + carte SRS « listen: » ; mots-clés ajoutables à la révision.

import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Eye, EyeOff, Headphones, Repeat, Volume2, X } from 'lucide-react';
import { LISTENING_BY_ID } from '../data/listening';
import {
  loadListenManifest,
  playListenLine,
  stopListenAudio,
} from '../lib/listenAudio';
import { speak } from '../lib/tts';
import { store, useMboka } from '../lib/store';
import type { ListenQuestion } from '../types';

type Step = 'free' | 'segmented' | 'blind' | 'done';

/** Mini QCM réutilisable (utilisée pour les 3 étapes). */
function QuestionCard({
  question,
  onAnswered,
}: {
  question: ListenQuestion;
  onAnswered: (ok: boolean) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const q = question;
  const answer = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    onAnswered(opt === q.answer);
  };
  return (
    <div className="card step-in">
      <p className="font-semibold text-stone-900">{q.q}</p>
      <div className="mt-3 grid gap-2">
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
      {picked !== null && (
        <div className={`mt-3 rounded-xl p-3 text-sm ${picked === q.answer ? 'bg-success-50 text-success-700' : 'bg-red-950/40 text-red-300'}`}>
          {picked === q.answer ? '✅ ' : '❌ '}
          {q.explain}
          <button type="button" className="btn-primary mt-3 w-full" onClick={() => onAnswered(picked === q.answer)}>
            Suivant <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function ListenLessonPage() {
  useMboka();
  const { id } = useParams();
  const exercise = id ? LISTENING_BY_ID[id] : undefined;

  const [step, setStep] = useState<Step>('free');
  const [qIndex, setQIndex] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  // La préférence persistée (Réglages) amorce le bouton 👁️ par session.
  const [showTranscript, setShowTranscript] = useState(store.settings.showTranscripts);
  const [blindMissing, setBlindMissing] = useState<number | null>(null);
  const finalized = useRef(false);

  // Compteur de bonnes réponses (free + segmented + blind).
  const stats = useRef({ ok: 0, total: 0 });

  useEffect(() => {
    void loadListenManifest();
    return () => stopListenAudio();
  }, []);

  if (!exercise) {
    return (
      <div className="p-4 pt-6">
        <p className="text-sm text-stone-500">Dialogue introuvable.</p>
        <Link to="/listening" className="btn-outline mt-4">Retour aux écoutes</Link>
      </div>
    );
  }

  // Données statiques du module : pas besoin de mémoïsation.
  const perLine = exercise.perLine ?? [];

  const playLine = (idx: number, then?: () => void) => {
    const line = exercise.lines[idx];
    if (!line) return;
    setPlaying(true);
    const ok = playListenLine(exercise.id, line.en, {
      onEnd: () => {
        setPlaying(false);
        then?.();
      },
    });
    if (!ok) setPlaying(false);
  };

  const countAnswer = (ok: boolean) => {
    stats.current.total += 1;
    if (ok) stats.current.ok += 1;
  };

  // ---- Étape 1 : écoute libre (2-3 questions globales) ----
  const freeQuestions = exercise.global;
  const freeDone = qIndex >= freeQuestions.length;

  // ---- Étape 2 : écoute segmentée ----
  const segQuestions = perLine;
  const segDone = lineIndex >= exercise.lines.length && qIndex >= segQuestions.length;

  // ---- Étape 3 : écoute aveugle ----
  // Une réplique « info » : priorité à une réplique ciblée par perLine, sinon le milieu.
  const blindTarget = perLine[0]?.lineIndex ?? Math.floor(exercise.lines.length / 2);

  const finish = async () => {
    if (finalized.current) return;
    finalized.current = true;
    const ratio = stats.current.total > 0 ? stats.current.ok / stats.current.total : 0;
    await store.completeListen(exercise, ratio >= 0.8);
  };

  const nextAfterFree = () => {
    setQIndex((i) => i + 1);
    if (qIndex + 1 >= freeQuestions.length) {
      setStep('segmented');
      setQIndex(0);
      setLineIndex(0);
    }
  };

  const advanceSegmented = () => {
    // S'il reste une question ciblée pour la réplique courante, la poser d'abord.
    const q = segQuestions.find((x) => x.lineIndex === lineIndex);
    if (q && qIndex === 0) {
      setQIndex(1);
      return;
    }
    if (lineIndex + 1 >= exercise.lines.length) {
      setStep('blind');
      setQIndex(0);
    } else {
      setLineIndex((i) => i + 1);
      setQIndex(0);
    }
  };

  const header = (
    <div className="sticky top-0 z-10 bg-sand/95 backdrop-blur">
      <div className="flex items-center gap-3 px-4 pb-2 pt-4">
        <Link
          to="/listening"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-50 text-stone-600 shadow-sm ring-1 ring-sand-200"
          aria-label="Retour aux écoutes"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-stone-900">{exercise.title}</p>
          <p className="text-xs font-medium uppercase tracking-wide text-sky-300">
            {step === 'free' && '1re écoute — sans texte'}
            {step === 'segmented' && '2e écoute — réplique par réplique'}
            {step === 'blind' && '3e écoute — aveugle'}
            {step === 'done' && 'Bilan'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowTranscript((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-50 text-stone-600 shadow-sm ring-1 ring-sand-200"
          aria-label={showTranscript ? 'Cacher la transcription' : 'Afficher la transcription'}
        >
          {showTranscript ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
      </div>
      <div className="h-1.5 bg-stone-200">
        <div
          className="h-full rounded-r bg-sky-600"
          style={{
            width:
              step === 'free'
                ? `${(Math.min(qIndex, freeQuestions.length) / freeQuestions.length) * 33}%`
                : step === 'segmented'
                  ? `${33 + (lineIndex / exercise.lines.length) * 34}%`
                  : '100%',
          }}
        />
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      {header}
      <div className="flex-1 space-y-4 p-4 pb-8">
        {/* Mise en situation */}
        <p className="text-sm italic text-stone-500">{exercise.scene}</p>

        {step === 'free' && !freeDone && (
          <>
            <div className="card flex flex-col items-center gap-3 py-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-300">
                Écoute le dialogue en entier
              </p>
              <button
                type="button"
                className="flex h-16 w-16 items-center justify-center rounded-full bg-sky-600 text-white shadow-lg transition active:scale-95"
                onClick={() => playLine(0)}
                aria-label="Écouter le dialogue"
              >
                {playing ? <span className="animate-pulse text-sm font-bold">♪</span> : <Volume2 size={28} />}
              </button>
              <p className="text-xs text-stone-400">
                {playing ? 'Lecture…' : 'Appuie pour écouter (répète librement)'}
              </p>
            </div>
            <QuestionCard
              key={`free-${qIndex}`}
              question={freeQuestions[qIndex]}
              onAnswered={(ok) => {
                countAnswer(ok);
                nextAfterFree();
              }}
            />
          </>
        )}

        {step === 'segmented' && !segDone && (
          <>
            <div className="card space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-300">
                Réplique {Math.min(lineIndex + 1, exercise.lines.length)} / {exercise.lines.length}
              </p>
              {exercise.lines.slice(0, Math.min(lineIndex + 1, exercise.lines.length)).map((line, i) => (
                <div key={i} className={`flex items-start gap-2 ${i < lineIndex ? 'opacity-60' : ''}`}>
                  <span className="mt-0.5 shrink-0 rounded-full bg-sand-200 px-2 py-0.5 text-xs font-bold text-stone-600">
                    {line.name ?? (line.who === 'A' ? 'A' : 'B')}
                  </span>
                  {i < lineIndex ? (
                    <p className="min-w-0 text-sm text-stone-600">
                      {showTranscript ? line.en : '🔊 …'}
                    </p>
                  ) : (
                    <button
                      type="button"
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-sky-950/40 p-3 text-left"
                      onClick={() => playLine(lineIndex)}
                    >
                      <Volume2 size={18} className="shrink-0 text-sky-300" />
                      <span className="min-w-0 text-sm font-medium text-stone-800">
                        {showTranscript ? line.en : 'Appuie pour écouter'}
                      </span>
                      {showTranscript && <span className="sr-only">{line.fr}</span>}
                    </button>
                  )}
                </div>
              ))}
              {showTranscript && exercise.lines[lineIndex] && (
                <p className="rounded-xl bg-sand-100 p-3 text-sm italic text-stone-600">
                  {exercise.lines[lineIndex].fr}
                </p>
              )}
              <button type="button" className="btn-outline w-full" onClick={() => playLine(lineIndex)}>
                <Repeat size={16} /> Répéter la réplique
              </button>
            </div>

            {(() => {
              const q = segQuestions.find((x) => x.lineIndex === lineIndex);
              if (q && qIndex > 0) {
                return (
                  <QuestionCard
                    key={`seg-${lineIndex}`}
                    question={q}
                    onAnswered={(ok) => {
                      countAnswer(ok);
                      advanceSegmented();
                    }}
                  />
                );
              }
              return (
                <button type="button" className="btn-primary w-full" onClick={advanceSegmented}>
                  Réplique suivante <ArrowRight size={16} />
                </button>
              );
            })()}
          </>
        )}

        {step === 'blind' && (
          <>
            <div className="card flex flex-col items-center gap-3 py-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-300">
                Écoute aveugle — retrouve la réplique manquante
              </p>
              <p className="text-center text-sm text-stone-500">
                Le dialogue rejoue sans texte. Une réplique est muette : choisis ce que tu as entendu.
              </p>
              <button
                type="button"
                className="btn-outline"
                onClick={() => playLine(0)}
                disabled={playing}
              >
                <Headphones size={16} /> {playing ? 'Lecture…' : 'Rejouer le dialogue'}
              </button>
            </div>
            {blindMissing === null ? (
              <p className="text-center text-sm text-stone-400">Écoute d'abord le dialogue.</p>
            ) : (
              <QuestionCard
                question={
                  perLine.find((x) => x.lineIndex === blindTarget) ?? {
                    q: `Quelle réplique as-tu entendue à la position ${blindTarget + 1} ?`,
                    options: exercise.lines
                      .filter((_, i) => i !== blindTarget)
                      .slice(0, 3)
                      .map((l) => l.en)
                      .concat(exercise.lines[blindTarget].en),
                    answer: exercise.lines[blindTarget].en,
                    explain: `« ${exercise.lines[blindTarget].en} » — ${exercise.lines[blindTarget].fr}`,
                  }
                }
                onAnswered={(ok) => {
                  countAnswer(ok);
                  void finish();
                  setStep('done');
                }}
              />
            )}
            <button
              type="button"
              className="btn-outline w-full"
              onClick={() => {
                setBlindMissing(blindTarget);
                playLine(blindTarget);
              }}
            >
              <Volume2 size={16} /> Écouter la réplique mystère
            </button>
          </>
        )}

        {step === 'done' && (
          <div className="step-in flex flex-col items-center gap-4 pt-4 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-sky-900/50 text-sky-300">
              <Check size={40} />
            </span>
            <h2 className="text-2xl font-extrabold text-stone-900">Dialogue travaillé !</h2>
            <div className="card w-full text-left">
              <p className="text-sm font-semibold text-sky-300">+10 XP</p>
              <p className="mt-1 text-sm text-stone-500">
                {stats.current.ok}/{Math.max(stats.current.total, 1)} réponses correctes.
                {stats.current.ok / Math.max(stats.current.total, 1) >= 0.8
                  ? ' Ton oreille progresse vite !'
                  : ' Reviens écouter ce dialogue dans quelques jours.'}
              </p>
              {exercise.keywords && exercise.keywords.length > 0 && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
                    À ajouter à ta révision
                  </p>
                  {exercise.keywords.map((k) => (
                    <button
                      key={k.en}
                      type="button"
                      className="btn-outline w-full !justify-start"
                      onClick={() => void store.addListenKeyword(exercise.id, k.en, k.fr)}
                    >
                      <Volume2 size={14} onClick={(ev) => { ev.stopPropagation(); speak(k.en); }} />
                      <span className="min-w-0 flex-1 text-left">
                        <span className="font-semibold">{k.en}</span> — {k.fr}
                      </span>
                      <Check size={14} className="shrink-0 text-success-600" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex w-full gap-2">
              <Link to="/listening" className="btn-outline flex-1">Autres écoutes</Link>
              <Link to="/" className="btn-primary flex-1">Accueil</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
