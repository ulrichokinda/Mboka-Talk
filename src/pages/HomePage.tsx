import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Ear, Flame, Play, Repeat, Target, Zap } from 'lucide-react';
import { LESSONS, PACKS } from '../data/lessons';
import { SOUNDS } from '../data/sounds';
import { levelFromXp, store, useMboka } from '../lib/store';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 6) return 'Bonne nuit 🌙';
  if (h < 12) return 'Bonjour 👋';
  if (h < 18) return 'Bon après-midi ☀️';
  return 'Bonsoir 🌇';
}

export default function HomePage() {
  useMboka();
  const due = store.dueCards().length;
  const next = store.nextLesson(LESSONS);
  const completedCount = Object.keys(store.progress.completedLessons).length;
  const level = levelFromXp(store.progress.xp);

  return (
    <div className="space-y-5 p-4 pt-6">
      {/* En-tête */}
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm text-stone-500">{greeting()}</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
            Mboka <span className="text-brand-700">Talk</span>
          </h1>
          <p className="text-xs text-stone-500">Apprends l’anglais, même avec peu de connexion.</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className="chip">
            <Flame size={13} className="text-orange-500" />
            {store.progress.streak} jour{store.progress.streak > 1 ? 's' : ''}
          </span>
          <span className="chip">
            <Zap size={13} className="text-yellow-500" />
            {store.progress.xp} XP
          </span>
        </div>
      </header>

      {/* Carte « continuer » */}
      {next ? (
        <button
          type="button"
          onClick={() => {
            window.location.hash = `#/lesson/${next.id}`;
          }}
          className="card block w-full cursor-pointer text-left transition hover:shadow-md"
        >
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-700">
            <Play size={14} />
            Continuer
          </div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-stone-900">{next.title}</h2>
              <p className="mt-0.5 text-sm text-stone-500">{next.goal}</p>
              <div className="mt-2 flex items-center gap-2 text-xs text-stone-400">
                <span>{next.durationMin} min</span>
                <span>•</span>
                <span>
                  Leçon {next.order} du pack « {PACKS.find((p) => p.id === next.packId)?.title} »
                </span>
              </div>
            </div>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white shadow">
              <ArrowRight size={22} />
            </span>
          </div>
        </button>
      ) : (
        <div className="card">
          <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
            <Target size={18} className="text-brand-700" /> Bravo, leçons terminées !
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Toutes les leçons débloquées sont finies. Continue avec la révision pour ancrer ton
            vocabulaire.
          </p>
        </div>
      )}

      {/* Module Sons difficiles — gratuit */}
      <Link
        to="/packs"
        className="card flex items-center gap-3 !border-sky-200 !bg-sky-50/60 transition hover:shadow-md"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white">
          <Ear size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-stone-900">
            🎧 Sons difficiles —{' '}
            <span className="rounded-full bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-700">
              GRATUIT
            </span>
          </p>
          <p className="text-sm text-stone-500">
            ship/sheep, think/sink, le « h »… entraîne ton oreille, sans micro ni IA.
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-sky-700">
            {SOUNDS.filter((s) => store.isSoundDone(s.id)).length}/{SOUNDS.length} sons travaillés
          </p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-sky-400" />
      </Link>

      {/* Révision du jour */}
      <Link
        to="/review"
        className={`card flex items-center justify-between transition hover:shadow-md ${
          due > 0 ? 'ring-orange-200' : ''
        }`}
      >
        <div className="flex items-center gap-3">
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-full ${
              due > 0 ? 'bg-orange-100 text-orange-600' : 'bg-stone-100 text-stone-400'
            }`}
          >
            <Repeat size={22} />
          </span>
          <div>
            <p className="font-semibold text-stone-900">Révision du jour</p>
            <p className="text-sm text-stone-500">
              {due > 0 ? `${due} carte${due > 1 ? 's' : ''} à revoir` : 'Rien de dû — parfait !'}
            </p>
          </div>
        </div>
        {due > 0 && <ArrowRight size={18} className="text-stone-400" />}
      </Link>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card !p-3 text-center">
          <CalendarCheck size={18} className="mx-auto mb-1 text-brand-700" />
          <p className="text-lg font-extrabold text-stone-900">{completedCount}</p>
          <p className="text-[11px] text-stone-500">leçons finies</p>
        </div>
        <div className="card !p-3 text-center">
          <Zap size={18} className="mx-auto mb-1 text-yellow-500" />
          <p className="text-lg font-extrabold text-stone-900">{level.level}</p>
          <p className="text-[11px] text-stone-500">niveau</p>
        </div>
        <div className="card !p-3 text-center">
          <Target size={18} className="mx-auto mb-1 text-sky-600" />
          <p className="text-lg font-extrabold text-stone-900">{store.cards.length}</p>
          <p className="text-[11px] text-stone-500">mots appris</p>
        </div>
      </div>

      {/* Défi du jour (petit coup de pouce) */}
      <div className="card border-dashed !border-brand-300 !bg-brand-50/60">
        <p className="text-sm font-semibold text-brand-900">💡 Le secret qui marche</p>
        <p className="mt-1 text-sm text-brand-800/80">
          5 minutes chaque jour valent mieux qu’une heure par semaine. La répétition espacée s’en
          occupe : réviser un peu et souvent.
        </p>
      </div>

      <footer className="pb-2 pt-2 text-center text-[11px] text-stone-400">
        Mboka Talk — prototype V1 · 100% hors-ligne · données locales uniquement
      </footer>
    </div>
  );
}
