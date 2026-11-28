// Page « Écoute » (fiche §6.1) : les dialogues réels à comprendre, groupés par
// univers (tronc commun + modules métiers). Chaque dialogue = 3-5 min, 3 écoutes.

import { Link } from 'react-router-dom';
import { Check, ChevronRight, Headphones, Lock } from 'lucide-react';
import { LISTENING } from '../data/listening';
import { PACKS_BY_ID } from '../data/lessons';
import { store, useMboka } from '../lib/store';
import { ArtListening } from '../components/Illustrations';

const LEVEL_LABEL: Record<string, string> = { a1: 'A1', a2: 'A2', b1: 'B1' };

export default function ListeningPage() {
  useMboka();

  // Groupe par pack de rattachement (ordre d'apparition dans LISTENING).
  const groups: { packId: string; items: typeof LISTENING }[] = [];
  for (const item of LISTENING) {
    const g = groups.find((x) => x.packId === item.packId);
    if (g) g.items.push(item);
    else groups.push({ packId: item.packId, items: [item] });
  }

  const doneCount = LISTENING.filter((e) => store.isListenDone(e.id)).length;

  return (
    <div className="space-y-6 p-4 pt-6">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900">
            <Headphones size={22} className="text-sky-300" /> Écoute progressive
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Des dialogues réels de 3 à 5 min : écoute, comprends, vérifie. La transcription reste
            cachée par défaut — ton oreille d'abord.
          </p>
          <p className="mt-1 text-xs font-semibold text-sky-300">
            {doneCount}/{LISTENING.length} dialogues travaillés
          </p>
        </div>
        <ArtListening className="h-24 w-28 shrink-0 opacity-90" />
      </div>

      {groups.map((g) => {
        const pack = PACKS_BY_ID[g.packId];
        return (
          <section key={g.packId} className="space-y-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-stone-400">
              {pack?.title ?? g.packId}
            </h2>
            <div className="card divide-y divide-stone-100 !p-0">
              {g.items.map((e) => {
                const done = store.isListenDone(e.id);
                return (
                  <Link
                    key={e.id}
                    to={`/listening/${e.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition hover:bg-sand-100"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        done ? 'bg-success-600 text-white' : 'bg-sky-950/40 text-sky-300'
                      }`}
                    >
                      {done ? <Check size={16} /> : <Headphones size={16} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-stone-900">{e.title}</p>
                      <p className="truncate text-xs text-stone-400">{e.scene}</p>
                    </div>
                    <span className="chip shrink-0 !bg-stone-100 !text-stone-500">
                      {LEVEL_LABEL[e.level]}
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-stone-300" />
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <div className="card border-dashed !border-sky-800/60 !bg-sky-950/50">
        <p className="text-sm font-semibold text-sky-300">💡 Comment travailler un dialogue</p>
        <p className="mt-1 text-sm text-sky-300/80">
          1. Écoute sans lire, réponds aux questions globales. 2. Réplique par réplique avec les
          questions ciblées. 3. Écoute aveugle pour vérifier. Active la transcription seulement si
          tu bloques (bouton 👁️ ou Réglages).
        </p>
      </div>

      {store.settings.unlockedPacks.length === 0 && (
        <p className="flex items-center gap-1.5 px-1 text-xs text-stone-400">
          <Lock size={12} /> Les dialogues des modules métiers restent accessibles : ils font
          entendre les situations du pack correspondant.
        </p>
      )}
    </div>
  );
}
