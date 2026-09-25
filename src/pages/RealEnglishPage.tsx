// Page « Anglais réel » (fiche §5.3) : le dictionnaire des expressions que les
// anglophones utilisent vraiment. Chaque expression peut rejoindre la
// révision espacée (carte `real:` — fiche §5.5).

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, MessageCircleQuestion, Plus } from 'lucide-react';
import {
  ALL_EXPRESSIONS,
  REAL_ENGLISH,
  REGISTER_COLOR,
  REGISTER_LABEL,
} from '../data/realEnglish';
import { store, useMboka } from '../lib/store';

export default function RealEnglishPage() {
  useMboka();
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const isSaved = (id: string) => store.cards.some((c) => c.id === `real:${id}`);

  const save = async (id: string, en: string, fr: string) => {
    await store.addExpressionCard({ id, en, fr });
    setJustAdded(id);
    setTimeout(() => setJustAdded(null), 1600);
  };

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
            <p className="truncate text-sm font-bold text-stone-900">Anglais réel</p>
            <p className="text-[11px] font-medium uppercase tracking-wide text-brand-700">
              {ALL_EXPRESSIONS.length} expressions · ce que les manuels n'écrivent pas
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-6 p-4 pb-8">
        <div className="card bg-brand-50/60 !ring-brand-200">
          <p className="text-sm text-brand-900">
            <MessageCircleQuestion size={15} className="mr-1 inline text-brand-700" />
            Tu entends ces expressions tous les jours avec de vrais anglophones — mais aucun
            manuel ne les enseigne. Apprends-les comme des phrases toutes faites.
          </p>
        </div>

        {REAL_ENGLISH.map((group) => (
          <section key={group.id} className="space-y-2.5">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-stone-400">
              {group.emoji} {group.title}
            </h2>
            {group.expressions.map((e) => {
              const saved = isSaved(e.id);
              return (
                <div key={e.id} className="card space-y-2 !p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-stone-900">{e.en}</p>
                      {e.literal && (
                        <p className="text-xs italic text-stone-400">
                          littéralement : {e.literal}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${REGISTER_COLOR[e.register]}`}
                    >
                      {e.register}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-brand-700">→ {e.fr}</p>
                  <p className="text-xs text-stone-500">
                    <span className="font-semibold">Quand : </span>
                    {e.when}
                  </p>
                  <div className="rounded-xl bg-sand-50 px-3 py-2 ring-1 ring-sand-200">
                    <p className="text-sm font-semibold text-stone-900">« {e.example} »</p>
                    <p className="text-xs text-stone-500">{e.exampleFr}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[10px] text-stone-400">
                      {REGISTER_LABEL[e.register]}
                    </span>
                    {saved ? (
                      <span className="flex items-center gap-1 text-xs font-bold text-success-700">
                        <Check size={14} /> Dans ta révision
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn-outline !px-3 !py-1.5 text-xs"
                        onClick={() => void save(e.id, e.en, `${e.fr} — ${e.example}`)}
                      >
                        {justAdded === e.id ? (
                          <>
                            <Check size={13} /> Ajoutée !
                          </>
                        ) : (
                          <>
                            <Plus size={13} /> Réviser cette expression
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}
