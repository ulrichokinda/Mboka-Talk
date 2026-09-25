// Page « Réflexes culturels » (fiche §5.4) : 1 fiche = 1 réflexe qui change un
// comportement réel — unités, monnaie, registres, malentendus classiques.

import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ExternalLink } from 'lucide-react';
import { CULTURE_TIPS } from '../data/culture';
import { LESSONS_BY_ID } from '../data/lessons';

export default function CulturePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="sticky top-0 z-10 bg-sand/95 backdrop-blur">
        <div className="flex items-center gap-3 px-4 pb-2 pt-4">
          <Link
            to="/grammar"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-50 text-stone-600 shadow-sm ring-1 ring-sand-200"
            aria-label="Retour à la grammaire"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-stone-900">Réflexes culturels</p>
            <p className="text-[11px] font-medium uppercase tracking-wide text-brand-700">
              US / UK · ce qui change vraiment pour toi
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-5 p-4 pb-8">
        <div className="card bg-brand-50/60 !ring-brand-200">
          <p className="text-sm text-brand-900">
            <Compass size={15} className="mr-1 inline text-brand-700" />
            Pas d'histoire ni de fêtes ici : seulement ce qui change un prix, une distance ou une
            formule dans ta vraie journée.
          </p>
        </div>

        {CULTURE_TIPS.map((tip) => (
          <section key={tip.id} className="card space-y-3 !p-4">
            <h2 className="flex items-center gap-2 font-bold text-stone-900">
              <span aria-hidden>{tip.emoji}</span> {tip.title}
            </h2>
            <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 ring-1 ring-brand-100">
              💡 {tip.takeaway}
            </p>
            <ul className="space-y-2">
              {tip.points.map((p, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                  <div className="min-w-0">
                    {p.en && <p className="text-sm font-semibold text-stone-900">{p.en}</p>}
                    <p className="text-xs text-stone-500">{p.fr}</p>
                  </div>
                </li>
              ))}
            </ul>
            {tip.related.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-sand-200 pt-2">
                <span className="text-[10px] font-bold uppercase tracking-wide text-stone-400">
                  Utile dans :
                </span>
                {tip.related.map((lessonId) => {
                  const lesson = LESSONS_BY_ID[lessonId];
                  if (!lesson) return null;
                  return (
                    <Link
                      key={lessonId}
                      to={`/lesson/${lessonId}`}
                      className="flex items-center gap-1 rounded-full bg-sand-100 px-2 py-0.5 text-[11px] font-semibold text-stone-600 transition hover:bg-sand-200"
                    >
                      {lesson.title} <ExternalLink size={10} />
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
