// Page « Grammaire » (fiche §5.2) : le parcours progressif A1 → C2, les leçons
// par niveau (déblocage à 80 % du niveau précédent), le dictionnaire
// « anglais réel », les réflexes culturels et le jeu de quiz modaux.

import { Link } from 'react-router-dom';
import {
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  GraduationCap,
  Lock,
  MessageCircleQuestion,
  MessageSquare,
  Table2,
  Trophy,
  Wrench,
} from 'lucide-react';
import { GRAMMAR_LEVELS, levelColor } from '../data/grammar';
import { LESSONS_BY_ID } from '../data/lessons';
import { ALL_EXPRESSIONS } from '../data/realEnglish';
import { CULTURE_TIPS } from '../data/culture';
import { WRITING_TASKS } from '../data/writing';
import { CONJUGATION_TENSES } from '../data/conjugaison';
// Résumé chiffré léger : la page /toolbox (et ses données) est chargée à la
// demande, la carte ci-dessous n’a besoin que des compteurs.
import { TOOLBOX_SUMMARY } from '../data/toolboxSummary';
import { store, useMboka } from '../lib/store';

export default function GrammarPage() {
  useMboka();
  const best = store.progress.modalQuizBest ?? 0;
  const tbBest = store.progress.toolboxQuizBest ?? 0;
  const IRREGULAR_COUNT = 20; // fiche §9.1 — affiché dans la carte Conjugueur

  return (
    <div className="space-y-6 p-4 pt-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Grammaire</h1>
        <p className="text-sm text-stone-500">
          Un parcours progressif A1 → C2 : la règle derrière ce que tu pratiques déjà, sans jargon
          scolaire.
        </p>
      </div>

      {/* Parcours par niveaux */}
      {GRAMMAR_LEVELS.map((level, i) => {
        const done = store.grammarLevelDone(level.id);
        const total = level.lessonIds.length;
        const unlocked = store.isGrammarLevelUnlocked(i);
        const allDone = done === total;
        const color = levelColor(level.id);

        return (
          <section key={level.id} className="space-y-2">
            <div className="card overflow-hidden !p-0">
              {/* Bandeau du niveau */}
              <div
                className="p-4 text-white"
                style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-extrabold">{level.title}</h2>
                    <p className="mt-0.5 text-sm text-white/85">{level.subtitle}</p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
                    {allDone ? <Check size={20} /> : unlocked ? <BookOpen size={18} /> : <Lock size={18} />}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-white/20 px-2.5 py-1">
                    {done}/{total} leçons
                  </span>
                  {!unlocked && (
                    <span className="rounded-full bg-white/20 px-2.5 py-1">
                      Finis 80 % du niveau précédent
                    </span>
                  )}
                </div>
              </div>

              {/* Leçons du niveau */}
              <div className="divide-y divide-stone-100">
                {level.lessonIds.map((lessonId, j) => {
                  const lesson = LESSONS_BY_ID[lessonId];
                  if (!lesson) return null;
                  const lessonDone = store.isLessonDone(lessonId);
                  // Dans un niveau verrouillé, la 1re leçon reste visible (aperçu grisé).
                  const canOpen = unlocked;
                  if (!canOpen) {
                    return (
                      <div
                        key={lessonId}
                        className="flex items-center gap-3 px-4 py-3 opacity-50"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-bold text-stone-400">
                          {j + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-stone-400">
                            {lesson.title}
                          </p>
                          <p className="text-xs text-stone-400">{lesson.durationMin} min</p>
                        </div>
                        <Lock size={15} className="shrink-0 text-stone-300" />
                      </div>
                    );
                  }
                  return (
                    <Link
                      key={lessonId}
                      to={`/lesson/${lessonId}`}
                      className="flex items-center gap-3 px-4 py-3 transition hover:bg-sand-100"
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          lessonDone ? 'bg-success-600 text-white' : 'bg-violet-950/40 text-violet-300'
                        }`}
                      >
                        {lessonDone ? <Check size={16} /> : j + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-stone-900">
                          {lesson.title}
                        </p>
                        <p className="truncate text-xs text-stone-400">{lesson.goal}</p>
                      </div>
                      <ChevronRight size={18} className="shrink-0 text-stone-300" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}

      {/* Conjugueur (fiche §9) — consultation + entraînement, disponible dès le début */}
      <section className="space-y-2">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-stone-400">
          <Table2 size={15} className="text-brand-700" /> Conjugueur
        </h2>
        <Link
          to="/conjugaison"
          className="card flex items-center gap-3 !border-brand-200 !bg-brand-50/40 transition hover:shadow-md"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
            <Table2 size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">
              📋 Table de conjugaison{' '}
              <span className="rounded-full bg-brand-100 px-1.5 py-0.5 text-xs font-bold text-brand-700">
                GRATUIT
              </span>
            </p>
            <p className="text-sm text-stone-500">
              {CONJUGATION_TENSES.length} temps utiles, tableaux avec contractions, exemples des
              situations de l'app, {IRREGULAR_COUNT} verbes irréguliers.
            </p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-brand-400" />
        </Link>
      </section>

      {/* Boîte à outils (fiche §5.2) — références consultables hors-ligne */}
      <section className="space-y-2">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-stone-400">
          <Wrench size={15} className="text-sky-300" /> Boîte à outils
        </h2>
        <Link
          to="/toolbox"
          className="card flex items-center gap-3 !border-sky-800/60 !bg-sky-950/40 transition hover:shadow-md"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white">
            <Wrench size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">
              🧰 Phrases, adverbes, prépositions, verbes, adjectifs{' '}
              <span className="rounded-full bg-sky-900/50 px-1.5 py-0.5 text-xs font-bold text-sky-300">
                GRATUIT
              </span>
            </p>
            <p className="text-sm text-stone-500">
              {TOOLBOX_SUMMARY.phrases} phrases du quotidien + {TOOLBOX_SUMMARY.entries} mots classés
              par fonction, chaque fiche avec son exemple. Recherche hors-ligne.
            </p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-sky-400" />
        </Link>
      </section>

      {/* Anglais réel */}
      <section className="space-y-2">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-stone-400">
          <MessageCircleQuestion size={15} className="text-orange-500" /> Anglais réel — parlé
        </h2>
        <Link
          to="/real-english"
          className="card flex items-center gap-3 !border-orange-800/60 !bg-orange-950/40 transition hover:shadow-md"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
            <MessageCircleQuestion size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">
              🗣️ Dictionnaire « anglais réel »{' '}
              <span className="rounded-full bg-orange-900/50 px-1.5 py-0.5 text-xs font-bold text-orange-300">
                GRATUIT
              </span>
            </p>
            <p className="text-sm text-stone-500">
              What's up, no worries, got it… {ALL_EXPRESSIONS.length} expressions que les manuels
              n'écrivent pas.
            </p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-orange-400" />
        </Link>
      </section>

      {/* Réflexes culturels */}
      <section className="space-y-2">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-stone-400">
          <Compass size={15} className="text-teal-300" /> Réflexes culturels — US / UK
        </h2>
        <Link
          to="/culture"
          className="card flex items-center gap-3 !border-teal-800/60 !bg-teal-950/40 transition hover:shadow-md"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
            <Compass size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">
              🧭 {CULTURE_TIPS.length} réflexes utiles{' '}
              <span className="rounded-full bg-teal-900/50 px-1.5 py-0.5 text-xs font-bold text-teal-300">
                GRATUIT
              </span>
            </p>
            <p className="text-sm text-stone-500">
              Miles et km, dollars et livres, formel vs informel : ce qui change vraiment.
            </p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-teal-400" />
        </Link>
      </section>

      {/* Écrit guidé (fiche §6.2) — rubrique « Écrire en vrai » */}
      <section className="space-y-2">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-stone-400">
          <MessageSquare size={15} className="text-emerald-300" /> Écrire en vrai
        </h2>
        <Link
          to="/writing"
          className="card flex items-center gap-3 !border-emerald-800/60 !bg-emerald-950/50 transition hover:shadow-md"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
            <MessageSquare size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">
              ✍️ {WRITING_TASKS.length} missions SMS · WhatsApp · e-mail —{' '}
              <span className="rounded-full bg-emerald-900/50 px-1.5 py-0.5 text-xs font-bold text-emerald-300">
                GRATUIT
              </span>
            </p>
            <p className="text-sm text-stone-500">
              Confirmer, excuser, négocier par écrit : des messages réels, corrigés sans internet.
            </p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-emerald-400" />
        </Link>
      </section>

      {/* Jeu de quiz modaux */}
      <section className="space-y-2">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-stone-400">
          <GraduationCap size={15} className="text-violet-300" /> Jeux de quiz
        </h2>
        <Link
          to="/quiz/modaux"
          className="card flex items-center gap-3 !border-violet-800/60 !bg-violet-950/50 transition hover:shadow-md"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white">
            <GraduationCap size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">
              🎓 Quiz Verbes modaux —{' '}
              <span className="rounded-full bg-violet-900/50 px-1.5 py-0.5 text-xs font-bold text-violet-300">
                GRATUIT
              </span>
            </p>
            <p className="text-sm text-stone-500">
              « She cans » ou « she can » ? 10 questions pour vérifier les erreurs classiques.
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-violet-300">
              <Trophy size={11} /> Record : {best}/10
            </p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-violet-400" />
        </Link>

        <Link
          to="/quiz/toolbox"
          className="card flex items-center gap-3 !border-brand-200 !bg-brand-50/40 transition hover:shadow-md"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
            <Wrench size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-stone-900">
              🧰 Quiz « boîte à outils » —{' '}
              <span className="rounded-full bg-brand-100 px-1.5 py-0.5 text-xs font-bold text-brand-700">
                GRATUIT
              </span>
            </p>
            <p className="text-sm text-stone-500">
              {TOOLBOX_SUMMARY.quizPool} questions sur les fiches de la boîte à outils : chaque
              erreur envoie la fiche en révision.
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-brand-700">
              <Trophy size={11} /> Record : {tbBest}/10
            </p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-brand-400" />
        </Link>
      </section>
    </div>
  );
}
