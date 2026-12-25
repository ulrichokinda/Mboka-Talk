// Test de niveau initial (fiche §6.3) : proposé au premier lancement (écran
// optionnel — « Passer » toujours visible). 12 questions max (~4 min) :
// écoute (le plus discriminant) + vocabulaire utile + lecture rapide.
// Le résultat ORIENTE et ouvre le chapitre correspondant du parcours : il ne
// verrouille rien et reste modifiable en refaisant le test. Stocké dans
// progress.placement.

import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Award, CheckCircle2, Headphones, Sparkles, Volume2, X } from 'lucide-react';
import { buildPlacementTest, placementLevelLabel, scorePlacement } from '../lib/placement';
import { playSoundAudio } from '../lib/soundAudio';
import { SOUNDS_BY_ID } from '../data/sounds';
import { speak } from '../lib/tts';
import { LESSONS } from '../data/lessons';
import { CHAPTERS, chapterForPlacement } from '../data/curriculum';
import { store, useMboka } from '../lib/store';
import type { PlacementQuestion } from '../types';

const INTRO: Record<PlacementQuestion['kind'], string> = {
  listen: '🎧 Écoute',
  vocab: '📚 Vocabulaire',
  read: '✉️ Lecture',
};

export default function PlacementPage() {
  useMboka();
  const navigate = useNavigate();
  const [started, setStarted] = useState(false);
  // Le test est construit une seule fois au montage (lazy initializer).
  const [questions] = useState(() => buildPlacementTest());
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const answers = useRef<{ question: PlacementQuestion; ok: boolean }[]>([]);
  const [result, setResult] = useState<ReturnType<typeof scorePlacement> | null>(null);
  const [saved, setSaved] = useState(false);

  const q = questions[index];
  const total = Math.min(12, questions.length);

  const saveAndShow = async () => {
    const r = scorePlacement(answers.current);
    setResult(r);
    await store.savePlacement(r);
    setSaved(true);
  };

  const next = () => {
    setPicked(null);
    const asked = answers.current.length;
    // Adaptatif : après le calibrage (6), si < 4 bonnes → on s'arrête (A1 assuré).
    if (asked === 6 && answers.current.filter((a) => a.ok).length < 4) {
      void saveAndShow();
      return;
    }
    if (index + 1 >= questions.length) {
      void saveAndShow();
      return;
    }
    setIndex((i) => i + 1);
  };

  const answer = (opt: string) => {
    if (picked || !q) return;
    setPicked(opt);
    answers.current.push({ question: q, ok: opt === q.answer });
  };

  const playAudio = () => {
    if (!q?.audio) return;
    // Audio préenregistré de la fiche son si le mot y figure, sinon voix du téléphone.
    const fiche = q.audioFocus ? SOUNDS_BY_ID[q.audioFocus] : undefined;
    const word = fiche?.words.find((w) => w.en === q.audio);
    const pair = fiche?.pairs.find((p) => p.a === q.audio || p.b === q.audio);
    const path = word?.audio ?? (pair ? (pair.a === q.audio ? pair.audioA : pair.audioB) : undefined);
    if (path) {
      playSoundAudio(path, q.audio);
    } else {
      speak(q.audio, { rate: 0.85 });
    }
  };

  // ---- Écran d'intro ----
  if (!started && !result) {
    return (
      <div className="mx-auto max-w-md space-y-5 p-4 pt-10">
        <div className="card space-y-3 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
            <Headphones size={30} />
          </span>
          <h1 className="text-2xl font-extrabold text-stone-900">Petit test de niveau</h1>
          <p className="text-sm text-stone-500">
            4 minutes, 12 questions maximum : écoute, vocabulaire, lecture. Pas de note, pas de
            sanction — le résultat nous sert seulement à te proposer le bon parcours de départ.
          </p>
          <ul className="space-y-1.5 pt-1 text-left text-sm text-stone-600">
            <li className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success-600" /> Tu peux écouter chaque audio autant de fois que besoin.</li>
            <li className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success-600" /> Tu peux arrêter à tout moment (« Passer »).</li>
            <li className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success-600" /> Sans test, tu commences au niveau A1 — tout est ouvert dans tous les cas.</li>
          </ul>
          <button type="button" className="btn-primary w-full" onClick={() => { setStarted(true); playAudio(); }}>
            Commencer le test <ArrowRight size={16} />
          </button>
          <button
            type="button"
            className="w-full py-2 text-sm font-semibold text-stone-500"
            onClick={() => {
              void store.skipPlacement();
              navigate('/');
            }}
          >
            Passer — commencer directement
          </button>
        </div>
      </div>
    );
  }

  // ---- Résultat ----
  if (result) {
    const plan = saved ? store.startPlan(LESSONS) : null;
    const startChapterId = chapterForPlacement(result.level);
    const startChapter = CHAPTERS.find((c) => c.id === startChapterId);
    const startChapterNumber = startChapter ? CHAPTERS.indexOf(startChapter) + 1 : 1;
    return (
      <div className="mx-auto max-w-md space-y-5 p-4 pt-8">
        <div className="step-in card space-y-4 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
            <Sparkles size={30} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
              Ton niveau de départ suggéré
            </p>
            <h1 className="text-3xl font-extrabold text-stone-900">
              {result.level.toUpperCase()}
            </h1>
            <p className="mt-1 text-sm text-stone-500">{placementLevelLabel(result.level)}</p>
            <p className="mt-1 text-xs text-stone-400">
              {result.score}/{result.asked} réponses correctes
            </p>
          </div>
          {plan && (
            <div className="rounded-xl bg-sand-100 p-4 text-left">
              <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
                Ton plan de démarrage
              </p>
              <div className="mt-2 space-y-1.5">
                {plan.lessons.map((l) => (
                  <Link key={l.id} to={`/lesson/${l.id}`} className="flex items-center justify-between gap-2 rounded-lg bg-sand-50 px-3 py-2 text-sm font-semibold text-stone-800">
                    <span className="min-w-0 truncate">📘 {l.title}</span>
                    <span className="shrink-0 text-xs text-stone-400">{l.durationMin} min</span>
                  </Link>
                ))}
                {plan.sound && (
                  <Link to={`/sound/${plan.sound.id}`} className="flex items-center justify-between gap-2 rounded-lg bg-sand-50 px-3 py-2 text-sm font-semibold text-stone-800">
                    <span className="min-w-0 truncate">🎧 Son : {plan.sound.title}</span>
                    <span className="shrink-0 text-xs text-stone-400">5 min</span>
                  </Link>
                )}
                <Link to="/listening" className="flex items-center justify-between gap-2 rounded-lg bg-sand-50 px-3 py-2 text-sm font-semibold text-stone-800">
                  <span className="min-w-0 truncate">🗣️ Une écoute pour commencer</span>
                  <span className="shrink-0 text-xs text-stone-400">4 min</span>
                </Link>
              </div>
              <p className="mt-2 text-xs text-stone-400">
                Rien n'est bloqué : ouvre ce que tu veux, quand tu veux.
              </p>
            </div>
          )}
          <Link to="/parcours" className="btn-primary w-full">
            Commencer au chapitre {startChapterNumber}
            {startChapter ? ` · ${startChapter.title}` : ''} <ArrowRight size={16} />
          </Link>
          <Link to="/certificat" className="btn-outline w-full">
            <Award size={16} /> Mon certificat de niveau
          </Link>
        </div>
      </div>
    );
  }

  // ---- Question ----
  if (!q) return null;

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="sticky top-0 z-10 bg-sand/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 pb-2 pt-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-stone-900">Test de niveau</p>
            <p className="text-xs font-medium uppercase tracking-wide text-brand-700">
              Question {Math.min(index + 1, total)} / {total}
            </p>
          </div>
          <button
            type="button"
            className="py-1 text-xs font-semibold text-stone-400"
            onClick={() => void saveAndShow()}
          >
            Terminer maintenant
          </button>
        </div>
        <div className="h-1.5 bg-stone-200">
          <div className="h-full rounded-r bg-brand-600" style={{ width: `${(index / total) * 100}%` }} />
        </div>
      </div>

      <div className="flex-1 p-4 pb-8">
        <div className="step-in space-y-4">
          <div className="card">
            <span className="chip mb-2 !bg-brand-50 !text-brand-700">{INTRO[q.kind]}</span>
            {q.audio && (
              <div className="mb-3 flex justify-center">
                <button
                  type="button"
                  onClick={playAudio}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-700 text-white shadow transition active:scale-95"
                  aria-label="Écouter"
                >
                  <Volume2 size={24} />
                </button>
              </div>
            )}
            <h2 className="whitespace-pre-line text-lg font-bold leading-snug text-stone-900">{q.q}</h2>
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
            <div className={`card ${picked === q.answer ? 'bg-success-50 !ring-success-200' : 'bg-red-950/40 !ring-red-800/70'}`}>
              <p className={`flex items-center gap-2 font-bold ${picked === q.answer ? 'text-success-700' : 'text-red-300'}`}>
                {picked === q.answer ? <CheckCircle2 size={18} /> : <X size={18} />}
                {picked === q.answer ? 'Exact !' : `La bonne réponse : « ${q.answer} »`}
              </p>
              <p className="mt-1 text-sm text-stone-700">{q.explain}</p>
              <button type="button" className="btn-primary mt-4 w-full" onClick={next}>
                Suivant <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
