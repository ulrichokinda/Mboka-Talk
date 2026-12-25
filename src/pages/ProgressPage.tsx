import { Link } from 'react-router-dom';
import { CalendarCheck, Ear, Flame, RefreshCw, Target, Zap } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { SOUNDS } from '../data/sounds';
import { ficheStatus } from '../lib/soundFiches';
import { CHAPTERS } from '../data/curriculum';
import { levelFromXp, store, useMboka } from '../lib/store';
import { todayKey, formatShortDate } from '../lib/dates';
import { buildDashboard, dashboardLevelLabel } from '../lib/dashboard';
import { learningMetrics } from '../lib/metrics';
import { buildAchievements, nextAchievement } from '../lib/achievements';

/** Ligne du bloc « santé de l'apprentissage » (mesure locale). */
function MetricRow({
  ok,
  label,
  value,
  wide,
}: {
  ok: boolean;
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={`rounded-xl bg-sand-100 px-3 py-2 ${wide ? 'col-span-2' : ''}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">{label}</p>
      <p className={`mt-0.5 text-sm font-bold ${ok ? 'text-success-700' : 'text-stone-500'}`}>
        {value}
      </p>
    </div>
  );
}

export default function ProgressPage() {
  useMboka();
  const p = store.progress;
  const level = levelFromXp(p.xp);
  const doneCount = Object.keys(p.completedLessons).length;
  const dueCount = store.dueCards().length;
  const totalCards = store.cards.length;
  // Mesure locale (aucun envoi) : activation, rétention J7, chapitres, abonnement.
  const achievements = buildAchievements({
    progress: p,
    words: store.cards.filter((c) => c.box >= 1).length,
    chaptersPassed: CHAPTERS.filter(
      (c) => store.isChapterPassed(c.id) || store.chapterCertificateFor(c.id) !== null,
    ).length,
  });
  const nextBadge = nextAchievement(achievements);
  const earnedBadges = achievements.filter((a) => a.earned).length;
  const metrics = learningMetrics({
    progress: p,
    chaptersTotal: CHAPTERS.length,
    subscribed: store.hasActiveSubscription(),
  });

  // Semaine glissante (7 derniers jours) pour la mini-calendar heatmap
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    days.push(todayKey(new Date(Date.now() - i * 86_400_000)));
  }

  async function handleReset() {
    if (window.confirm('Effacer toute ta progression ? Cette action est définitive.')) {
      await store.resetAll();
    }
  }

  return (
    <div className="space-y-4 p-4 pt-6">
      <h1 className="text-2xl font-extrabold text-stone-900">Ma progression</h1>

      {/* Tableau de bord (fiche §7.2) : 4 chiffres + courbe 14 j + phrase de contexte */}
      <DashboardBlock />

      {/* Badges : des paliers visibles, une raison de finir ---------------- */}
      <div className="card space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-sm font-bold text-stone-900">Mes badges</p>
          <p className="text-[11px] font-semibold text-stone-400">
            {earnedBadges}/{achievements.length}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {achievements.map((a) => (
            <div
              key={a.id}
              title={a.detail}
              className={`rounded-xl px-2 py-2 text-center ring-1 ${
                a.earned
                  ? 'bg-brand-50 ring-brand-300'
                  : 'bg-sand-100 opacity-55 ring-sand-200'
              }`}
            >
              <span className="text-xl" aria-hidden="true">
                {a.earned ? a.emoji : '🔒'}
              </span>
              <p className="mt-0.5 text-[11px] font-bold leading-tight text-stone-800">{a.title}</p>
              <p className="text-[10px] leading-tight text-stone-400">{a.detail}</p>
            </div>
          ))}
        </div>
        {nextBadge && (
          <p className="rounded-xl bg-sand-100 px-3 py-2 text-xs text-stone-600">
            🎯 Prochain badge : <strong>{nextBadge.title}</strong> — {nextBadge.detail.toLowerCase()}.
          </p>
        )}
      </div>

      {/* Santé de l'apprentissage : 4 indicateurs lisibles sur l'appareil */}
      <div className="card space-y-2">
        <p className="text-sm font-bold text-stone-900">Santé de l’apprentissage</p>
        <div className="grid grid-cols-2 gap-2">
          <MetricRow
            ok={metrics.activated}
            label="Activation"
            value={metrics.activated ? 'Démarré' : 'Pas encore'}
          />
          <MetricRow
            ok={metrics.retainedJ7}
            label="Rétention J7 (cohorte)"
            value={metrics.retainedJ7 ? 'Revenu entre J+7 et J+13' : 'Pas revenu à J+7'}
          />
          <MetricRow
            ok={metrics.activeLast7Days}
            label="7 derniers jours (glissant)"
            value={
              metrics.activeLast7Days
                ? `${metrics.activeDaysLast7} jour${metrics.activeDaysLast7 > 1 ? 's' : ''} actif${metrics.activeDaysLast7 > 1 ? 's' : ''}`
                : 'Aucune activité'
            }
          />
          <MetricRow
            ok={metrics.chaptersPassed > 0}
            label="Chapitres validés"
            value={`${metrics.chaptersPassed}/${metrics.chaptersTotal}`}
          />
          <MetricRow
            ok={metrics.subscribed}
            label="Abonnement"
            value={metrics.subscribed ? 'Actif' : 'Gratuit'}
            wide
          />
        </div>
        <p className="text-[11px] text-stone-400">
          Mesures locales, calculées sur cet appareil — aucun envoi.
        </p>
      </div>

      {/* Carte niveau */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">Niveau</p>
            <p className="text-3xl font-extrabold text-stone-900">{level.level}</p>
          </div>
          <Zap size={28} className="text-yellow-500" />
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-stone-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700"
            style={{ width: `${Math.min(100, (level.into / level.needed) * 100)}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-stone-400">
          {level.into}/{level.needed} XP vers le niveau {level.level + 1}
        </p>
      </div>

      {/* Stats clés */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card !p-4">
          <Flame size={20} className="text-orange-500" />
          <p className="mt-1.5 text-2xl font-extrabold text-stone-900">{p.streak}</p>
          <p className="text-xs text-stone-500">jours de suite</p>
        </div>
        <div className="card !p-4">
          <CalendarCheck size={20} className="text-brand-700" />
          <p className="mt-1.5 text-2xl font-extrabold text-stone-900">{doneCount}</p>
          <p className="text-xs text-stone-500">leçons terminées</p>
        </div>
        <div className="card !p-4">
          <Target size={20} className="text-sky-300" />
          <p className="mt-1.5 text-2xl font-extrabold text-stone-900">{totalCards}</p>
          <p className="text-xs text-stone-500">cartes en révision</p>
        </div>
        <div className="card !p-4">
          <Zap size={20} className="text-yellow-500" />
          <p className="mt-1.5 text-2xl font-extrabold text-stone-900">{dueCount}</p>
          <p className="text-xs text-stone-500">cartes dues</p>
        </div>
        <div className="card !p-4">
          <Ear size={20} className="text-sky-300" />
          <p className="mt-1.5 text-2xl font-extrabold text-stone-900">
            {SOUNDS.filter((s) => ficheStatus(p, s.id) === 'mastered').length}
            <span className="text-sm text-stone-300">/{SOUNDS.length}</span>
          </p>
          <p className="text-xs text-stone-500">fiches sons maîtrisées</p>
        </div>
      </div>

      {/* Activité des 7 derniers jours */}
      <div className="card">
        <p className="mb-3 text-sm font-bold text-stone-900">Activité récente</p>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((day) => {
            const count = p.activity[day] ?? 0;
            const isToday = day === todayKey();
            const intensity =
              count === 0
                ? 'bg-stone-100'
                : count <= 2
                  ? 'bg-brand-200'
                  : count <= 5
                    ? 'bg-brand-400'
                    : 'bg-brand-600';
            const label = `${formatShortDate(day)} — ${count} action${count > 1 ? 's' : ''}`;
            return (
              <div key={day} className="flex flex-col items-center gap-1">
                <div
                  className={`h-8 w-full rounded-lg ${intensity} ${isToday ? 'ring-2 ring-stone-400' : ''}`}
                  title={label}
                />
                <span className="text-xs text-stone-400">{formatShortDate(day)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Leçons terminées */}
      <div className="card">
        <p className="mb-2 text-sm font-bold text-stone-900">Leçons terminées</p>
        {LESSONS.map((l) => {
          const doneAt = p.completedLessons[l.id];
          return (
            <div
              key={l.id}
              className="flex items-center justify-between border-b border-stone-100 py-2.5 last:border-0"
            >
              <div>
                <p
                  className={`text-sm font-semibold ${doneAt ? 'text-stone-900' : 'text-stone-400'}`}
                >
                  {l.title}
                </p>
                <p className="text-xs text-stone-400">
                  {doneAt
                    ? `Terminée le ${formatShortDate(todayKey(new Date(doneAt)))}`
                    : 'Pas encore faite'}
                </p>
              </div>
              {doneAt ? (
                <Link to={`/lesson/${l.id}`} className="text-xs font-semibold text-brand-700">
                  Revoir
                </Link>
              ) : (
                <Link to={`/lesson/${l.id}`} className="text-xs font-semibold text-stone-400">
                  Commencer
                </Link>
              )}
            </div>
          );
        })}
      </div>

      {/* Réinitialisation */}
      <button
        type="button"
        onClick={handleReset}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-sand-200 bg-sand-50 py-3 text-sm font-semibold text-stone-400 hover:text-red-300"
      >
        <RefreshCw size={16} /> Réinitialiser ma progression
      </button>
    </div>
  );
}

/**
 * Tableau de bord de progression (fiche §7.2) : 4 indicateurs grands, une
 * mini-courbe d'activité 14 jours en barres CSS, une phrase de contexte.
 * Clarté, pas de gamification : pas de badge, pas de classement.
 */
function DashboardBlock() {
  const stats = buildDashboard(store.progress, store.cards, LESSONS);
  const maxActivity = Math.max(1, ...stats.activity14.map((d) => d.count));
  return (
    <div className="card bg-gradient-to-br from-brand-50 to-sand-50">
      <p className="text-xs font-bold uppercase tracking-wide text-stone-400">Ta progression</p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat value={stats.words} label="mots appris" />
        <Stat value={stats.lessons} label={`leçons finies / ${stats.lessonsTotal}`} />
        <Stat value={stats.streak} label={stats.streakBest > stats.streak ? `jours de suite (record ${stats.streakBest})` : 'jours de suite'} />
        <div>
          <p className="text-xl font-extrabold leading-tight text-stone-900">
            {stats.level.toUpperCase()}
          </p>
          <p className="text-xs leading-tight text-stone-500">{dashboardLevelLabel(stats.level)}</p>
        </div>
      </div>
      {/* Activité 14 jours : 14 barres CSS, zéro librairie */}
      <div className="mt-4 flex h-10 items-end gap-1">
        {stats.activity14.map(({ day, count }) => {
          const isToday = day === todayKey();
          return (
            <div
              key={day}
              title={`${formatShortDate(day)} — ${count} action${count > 1 ? 's' : ''}`}
              className={`flex-1 rounded-t ${
                count === 0 ? 'bg-stone-200/60' : 'bg-brand-500'
              } ${isToday ? 'ring-2 ring-brand-700' : ''}`}
              style={{ height: `${Math.max(8, Math.round((count / maxActivity) * 100))}%` }}
            />
          );
        })}
      </div>
      <p className="mt-1 text-xs text-stone-400">14 derniers jours</p>
      {stats.contextSentence && (
        <p className="mt-3 rounded-xl bg-sand-100 p-3 text-sm text-stone-600">
          {stats.contextSentence}
        </p>
      )}
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <p className="text-xl font-extrabold leading-tight text-stone-900">{value}</p>
      <p className="text-xs leading-tight text-stone-500">{label}</p>
    </div>
  );
}
