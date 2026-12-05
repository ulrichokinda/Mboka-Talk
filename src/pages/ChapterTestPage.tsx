import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Crown,
  Lock,
  RotateCcw,
  Share2,
  ShieldCheck,
  Trophy,
  XCircle,
} from 'lucide-react';
import { CHAPTERS, CHAPTERS_BY_ID, chapterForPlacement } from '../data/curriculum';
import { LESSONS_BY_ID } from '../data/lessons';
import { store, useMboka } from '../lib/store';
import {
  buildChapterTest,
  chapterStats,
  chapterTestPassMark,
  chapterUnlocked,
  requiredChapter,
} from '../lib/curriculum';
import {
  DEFAULT_CERTIFICATE_NAME,
  buildChapterCertificate,
  chapterCertificateExpiry,
  chapterCertificateParams,
  chapterCertificateShareMessage,
  formatCertificateCode,
} from '../lib/certificate';
import { formatCertificateDay } from '../lib/certificateCard';
import { whatsappShareUrl } from '../lib/referrals';

/**
 * Test de passage d'un chapitre : 8 questions tirées du vocabulaire du
 * chapitre, les mêmes pour tout le monde, sans serveur. Réussi (80 %) → le
 * chapitre est validé et le suivant s'ouvre même si toutes les unités ne sont
 * pas faites.
 */
export default function ChapterTestPage() {
  useMboka();
  const { chapterId } = useParams<{ chapterId: string }>();
  const chapter = chapterId ? CHAPTERS_BY_ID[chapterId] : undefined;

  // Chaque tentative tire un jeu différent (même difficulté, même nombre de
  // questions) : on ne peut pas réussir en apprenant les 8 réponses par cœur.
  const [attempt, setAttempt] = useState(0);
  const questions = useMemo(
    () =>
      chapter ? buildChapterTest(chapter, LESSONS_BY_ID, undefined, undefined, attempt) : [],
    [chapter, attempt],
  );
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);

  if (!chapter) {
    return (
      <div className="space-y-3 p-6 text-center">
        <p className="text-stone-500">Ce chapitre n’existe pas.</p>
        <Link to="/parcours" className="btn-primary">
          Retour au parcours
        </Link>
      </div>
    );
  }

  const unlocked = chapterUnlocked(
    chapter,
    CHAPTERS,
    LESSONS_BY_ID,
    (id) => store.isLessonDone(id),
    (id) => store.isChapterPassed(id),
    store.progress.placement ? chapterForPlacement(store.progress.placement.level) : undefined,
  );
  const paidLocked = chapter.access === 'paid' && !store.hasActiveSubscription();

  // Capturé après la garde : les fonctions déclarées plus bas ne bénéficient
  // pas du rétrécissement de type de `chapter`.
  const chapterKey = chapter.id;
  const chapterTitle = chapter.title;
  const chapterLevel = chapter.level;
  const stats = chapterStats(chapter, LESSONS_BY_ID, (id) => store.isLessonDone(id));
  const score = questions.filter((q) => answers[q.id] === q.answer).length;
  const passMark = chapterTestPassMark(questions.length);
  const passed = score >= passMark;
  const chapterIndex = CHAPTERS.findIndex((c) => c.id === chapter.id);
  const nextChapter = CHAPTERS[chapterIndex + 1];
  const required = requiredChapter(chapter, CHAPTERS);
  const requiredNumber = required ? CHAPTERS.findIndex((c) => c.id === required.id) + 1 : 0;

  function choose(option: string): void {
    const question = questions[index];
    if (!question) return;
    const nextAnswers = { ...answers, [question.id]: option };
    setAnswers(nextAnswers);
    if (index + 1 >= questions.length) {
      const correct = questions.filter((q) => nextAnswers[q.id] === q.answer).length;
      setFinished(true);
      if (correct >= passMark) {
        // Certificat conservé tout de suite : l'écran de fin n'est plus le seul
        // endroit où il existe (liste « Mes certificats », lien partageable).
        void store.saveChapterCertificate(
          buildChapterCertificate({
            chapterId: chapterKey,
            chapterTitle,
            level: chapterLevel,
            unitsDone: stats.done,
            unitsTotal: stats.total,
            name: store.account?.displayName || DEFAULT_CERTIFICATE_NAME,
          }),
        );
        void store.markChapterPassed(chapterKey);
      }
    } else {
      setIndex(index + 1);
    }
  }

  function retry(): void {
    setAnswers({});
    setIndex(0);
    setFinished(false);
    setAttempt((n) => n + 1);
  }

  if (!unlocked) {
    return (
      <div className="space-y-3 p-6 text-center">
        <Lock size={28} className="mx-auto text-stone-400" />
        <p className="text-sm text-stone-600">
          Ce chapitre est encore fermé : termine le chapitre {requiredNumber} à 80 %.
        </p>
        <Link to="/parcours" className="btn-primary">
          Retour au parcours
        </Link>
      </div>
    );
  }

  if (paidLocked) {
    return (
      <div className="space-y-3 p-6 text-center">
        <Crown size={28} className="mx-auto text-brand-600" />
        <p className="text-sm text-stone-600">
          Le test de passage de ce chapitre est réservé aux abonnés.
        </p>
        <Link to="/packs" className="btn-primary">
          S’abonner
        </Link>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="space-y-3 p-6 text-center">
        <p className="text-stone-500">Pas encore assez de vocabulaire pour ce test.</p>
        <Link to="/parcours" className="btn-primary">
          Retour au parcours
        </Link>
      </div>
    );
  }

  if (finished) {
    // Certificat de chapitre : seulement après réussite, et calculé localement
    // avec la même mécanique que le certificat de niveau (code vérifiable).
    const certificate = buildChapterCertificate({
      chapterId: chapterKey,
      chapterTitle,
      level: chapterLevel,
      unitsDone: stats.done,
      unitsTotal: stats.total,
      name: store.account?.displayName || DEFAULT_CERTIFICATE_NAME,
    });
    const verifyTo = `/certificat/${certificate.id}?${chapterCertificateParams(certificate).toString()}`;

    return (
      <div className="space-y-4 p-4 pt-6">
        <div className="card space-y-3 text-center">
          <span
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
              passed ? 'bg-success-600/15 text-success-700' : 'bg-amber-100 text-amber-700'
            }`}
          >
            {passed ? <Trophy size={30} /> : <XCircle size={30} />}
          </span>
          <h1 className="text-xl font-extrabold text-stone-900">
            {passed ? 'Chapitre validé !' : 'Presque…'}
          </h1>
          <p className="text-sm text-stone-500">
            {score}/{questions.length} bonnes réponses — il en faut {passMark}.
          </p>
          {passed ? (
            <p className="text-sm text-stone-500">
              « {chapter.title} » est marqué comme validé. Le chapitre suivant est ouvert.
            </p>
          ) : (
                          <p className="text-sm text-stone-500">
                Revois les unités du chapitre, puis retente : un nouveau jeu de questions
                t’attend, même difficulté.
              </p>
          )}

          {passed && (
            <div className="rounded-2xl bg-sand-100 p-3 text-left ring-1 ring-sand-200">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-stone-400">
                <Award size={13} /> Certificat du chapitre
              </p>
              <p className="mt-1 text-sm font-bold text-stone-900">
                {chapter.title} · niveau {certificate.level}
              </p>
              <p className="text-xs text-stone-500">
                {certificate.unitsDone}/{certificate.unitsTotal} unités validées ·{' '}
                {formatCertificateDay(certificate.date)}
              </p>
              {certificate.unitsDone < certificate.unitsTotal && (
                <p className="text-[11px] text-stone-400">
                  Chapitre validé par le test de passage (les unités restantes restent ouvertes).
                </p>
              )}
              <p className="mt-2 font-mono text-xl font-extrabold tracking-widest text-brand-800">
                {formatCertificateCode(certificate.id)}
              </p>
              <p className="text-[11px] text-stone-400">
                Code vérifiable, valable jusqu’au{' '}
                {formatCertificateDay(chapterCertificateExpiry(certificate))}.
              </p>
            </div>
          )}

          <div className="flex flex-col gap-2">
            {passed && nextChapter && (
              <Link to={`/parcours/${nextChapter.id}/test`} className="btn-primary w-full">
                <CheckCircle2 size={16} /> Chapitre suivant : {nextChapter.title}
              </Link>
            )}
            {passed && !nextChapter && (
              <p className="rounded-xl bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-900">
                Dernier chapitre du parcours — bravo !
              </p>
            )}
            {passed && (
              <button
                type="button"
                onClick={() =>
                  window.open(
                    whatsappShareUrl(chapterCertificateShareMessage(certificate)),
                    '_blank',
                    'noopener',
                  )
                }
                className="btn-outline w-full"
              >
                <Share2 size={15} /> Partager sur WhatsApp
              </button>
            )}
            {passed && (
              <Link to={verifyTo} className="btn-ghost w-full !py-2 text-xs">
                <ShieldCheck size={14} /> Vérifier ce certificat
              </Link>
            )}
            {passed && (
              <Link to="/certificats" className="btn-ghost w-full !py-2 text-xs">
                <Award size={14} /> Voir mes certificats
              </Link>
            )}
            <button type="button" onClick={retry} className="btn-outline w-full">
              <RotateCcw size={15} /> Refaire le test
            </button>
            <Link to="/parcours" className="btn-ghost w-full">
              Retour au parcours
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[index];

  return (
    <div className="space-y-4 p-4 pt-6">
      <Link to="/parcours" className="flex items-center gap-1 text-xs font-semibold text-stone-500">
        <ArrowLeft size={14} /> Parcours
      </Link>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-wide text-stone-400">
          Test du chapitre {chapterIndex + 1} · {chapter.title}
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand-200">
          <div
            className="h-2 rounded-full bg-brand-600 transition-all"
            style={{ width: `${((index + 1) / questions.length) * 100}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-stone-400">
          Question {index + 1} sur {questions.length} · réussite à {passMark}/{questions.length}
        </p>
      </div>

      <div className="card space-y-3">
        <p className="text-base font-bold text-stone-900">{question.prompt}</p>
        <div className="space-y-2">
          {question.options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => choose(option)}
              className="w-full rounded-xl bg-sand-100 px-4 py-3 text-left text-sm font-semibold text-stone-800 ring-1 ring-sand-200 transition hover:bg-brand-50 hover:ring-brand-300"
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
