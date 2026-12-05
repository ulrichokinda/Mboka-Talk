// Page « Grammaire » (fiche §5.2) : le parcours progressif A1 → C2 et les leçons
// par niveau (déblocage à 80 % du niveau précédent).
//
// Le conjugueur, la boîte à outils, l'anglais réel, les réflexes culturels et les
// jeux de quiz sont désormais des cartes de l'accueil : ils ne sont plus ici.

import { Link } from 'react-router-dom';
import { BookOpen, Check, ChevronRight, Lock, MessageSquare } from 'lucide-react';
import { GRAMMAR_LEVELS, levelColor } from '../data/grammar';
import { LESSONS_BY_ID } from '../data/lessons';
import { WRITING_TASKS } from '../data/writing';
import { store, useMboka } from '../lib/store';

export default function GrammarPage() {
  useMboka();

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

              {/* Leçons du niveau — une carte par leçon */}
              <div className="grid grid-cols-2 gap-2 p-3">
                {level.lessonIds.map((lessonId, j) => {
                  const lesson = LESSONS_BY_ID[lessonId];
                  if (!lesson) return null;
                  const lessonDone = store.isLessonDone(lessonId);
                  // Dans un niveau verrouillé, les leçons restent visibles (aperçu grisé).
                  const card = (
                    <>
                      <div className="flex items-center justify-between">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                            lessonDone
                              ? 'bg-success-600 text-white'
                              : 'bg-sand-200 text-stone-700'
                          }`}
                        >
                          {lessonDone ? <Check size={14} /> : j + 1}
                        </span>
                        {unlocked ? (
                          <ChevronRight size={15} className="text-stone-300" />
                        ) : (
                          <Lock size={14} className="text-stone-300" />
                        )}
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-stone-900">
                        {lesson.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-snug text-stone-400">
                        {lesson.goal}
                      </p>
                      <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                        {lesson.durationMin} min
                      </p>
                    </>
                  );
                  if (!unlocked) {
                    return (
                      <div
                        key={lessonId}
                        aria-disabled="true"
                        className="flex flex-col rounded-xl bg-sand-100/60 p-3 opacity-50 ring-1 ring-sand-200/60"
                      >
                        {card}
                      </div>
                    );
                  }
                  return (
                    <Link
                      key={lessonId}
                      to={`/lesson/${lessonId}`}
                      className="flex flex-col rounded-xl bg-sand-100 p-3 ring-1 ring-sand-200/70 transition hover:bg-sand-200/60 hover:ring-brand-400/50"
                    >
                      {card}
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}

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
              ✍️ {WRITING_TASKS.length} missions SMS · WhatsApp · e-mail
            </p>
            <p className="text-sm text-stone-500">
              Confirmer, excuser, négocier par écrit : des messages réels, corrigés sans internet.
            </p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-emerald-400" />
        </Link>
      </section>
    </div>
  );
}
