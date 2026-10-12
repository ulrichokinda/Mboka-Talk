// Boîte à outils (fiche §5.2) : les références consultables hors-ligne —
// 400 phrases du quotidien, adverbes, prépositions, verbes groupés, adjectifs
// et les tables BE / HAVE. Ce n’est pas un parcours : on vient chercher une
// phrase ou un mot précis, puis on repart. Recherche plein texte locale, un
// seul groupe déplié à la fois (DOM léger sur un téléphone d’entrée de gamme),
// et chaque phrase peut rejoindre la révision espacée d’un tap.

import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronRight, GraduationCap, Plus, Search, Star, Wrench, X } from 'lucide-react';
import AudioButton from '../components/AudioButton';
import {
  ADJECTIVE_GROUPS,
  ADVERB_GROUPS,
  BE_HAVE_SECTIONS,
  PHRASE_THEMES,
  PREPOSITION_GROUPS,
  TOOLBOX_COUNTS,
  TOOLBOX_FAMILIES,
  VERB_GROUPS,
  searchToolbox,
  type ToolboxFamilyId,
} from '../data/toolbox';
import { store, useMboka } from '../lib/store';

export default function ToolboxPage() {
  useMboka();
  const { section } = useParams();
  const [family, setFamily] = useState<ToolboxFamilyId>(
    (TOOLBOX_FAMILIES.find((f) => f.id === section)?.id ?? 'phrases') as ToolboxFamilyId,
  );
  const [query, setQuery] = useState('');
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const searching = query.trim().length >= 2;
  const result = useMemo(() => searchToolbox(query), [query]);
  const current = TOOLBOX_FAMILIES.find((f) => f.id === family)!;

  const isSaved = (id: string) => store.cards.some((c) => c.id === `real:${id}`);
  const save = async (id: string, en: string, fr: string) => {
    await store.addExpressionCard({ id, en, fr });
    setJustAdded(id);
    setTimeout(() => setJustAdded(null), 1500);
  };

  /** Bouton « + » commun à toutes les familles. */
  const SaveButton = ({ id, en, fr }: { id: string; en: string; fr: string }) => {
    const saved = isSaved(id);
    return (
      <button
        type="button"
        onClick={() => (saved ? undefined : void save(id, en, fr))}
        disabled={saved}
        aria-label={saved ? 'Déjà dans ta révision' : 'Ajouter à ma révision'}
        className={`ml-auto flex shrink-0 items-center gap-1 self-start rounded-full px-2 py-1 text-[10px] font-bold transition ${
          saved ? 'bg-success-100 text-success-700' : 'bg-brand-50 text-brand-700 hover:bg-brand-100'
        }`}
      >
        {saved ? <Check size={12} /> : <Plus size={12} />}
        {justAdded === id ? 'Ajouté' : saved ? 'Dans ma révision' : 'Réviser'}
      </button>
    );
  };

  /** Bloc d’un groupe (thème de phrases ou groupe de mots) avec accordéon. */
  const Group = ({ id, title, subtitle, count, children }: {
    id: string;
    title: string;
    subtitle: string;
    count: number;
    children: React.ReactNode;
  }) => {
    const open = openGroup === id;
    return (
      <section className="card overflow-hidden !p-0">
        <button
          type="button"
          onClick={() => setOpenGroup(open ? null : id)}
          aria-expanded={open}
          className="flex w-full items-center gap-3 p-4 text-left"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-stone-900">{title}</p>
            <p className="truncate text-xs text-stone-500">{subtitle}</p>
          </div>
          <span className="shrink-0 rounded-full bg-sand-100 px-2 py-0.5 text-[10px] font-bold text-stone-500">
            {count}
          </span>
        </button>
        {open && <div className="border-t border-sand-200 bg-sand-50/60 p-3">{children}</div>}
      </section>
    );
  };

  /** Ligne d’une fiche : le mot, son sens, son mode d’emploi et son exemple. */
  const Entry = ({ id, en, fr, note, example, exampleFr }: {
    id: string;
    en: string;
    fr: string;
    note?: string;
    example?: string;
    exampleFr?: string;
  }) => (
    <div className="card !bg-white !p-3">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-bold text-stone-900">{en}</p>
          <p className="text-sm text-stone-600">{fr}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 self-start">
          {/* On écoute l’exemple (la phrase complète) : c’est la prononciation en contexte */}
          <AudioButton text={example ?? en} size={30} />
          <SaveButton id={id} en={en} fr={fr} />
        </div>
      </div>
      {note && <p className="mt-1.5 text-xs italic text-stone-500">💡 {note}</p>}
      {example && (
        <p className="mt-1.5 rounded-lg bg-sand-100 px-2.5 py-1.5 text-sm text-stone-800">
          {example}
          {exampleFr && <span className="mt-0.5 block text-xs text-stone-500">{exampleFr}</span>}
        </p>
      )}
    </div>
  );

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
            <p className="truncate text-sm font-bold text-stone-900">Boîte à outils</p>
            <p className="text-[11px] font-medium uppercase tracking-wide text-brand-700">
              {TOOLBOX_COUNTS.phrases + TOOLBOX_COUNTS.entries} fiches · hors-ligne
            </p>
          </div>
        </div>

        {/* Recherche : deux lettres suffisent, tous les accents sont ignorés. */}
        <div className="px-4 pb-3">
          <div className="flex items-center gap-2 rounded-full bg-sand-50 px-3 py-2 ring-1 ring-sand-200">
            <Search size={16} className="shrink-0 text-stone-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Chercher un mot, une phrase…"
              aria-label="Chercher dans la boîte à outils"
              className="min-w-0 flex-1 bg-transparent text-sm text-stone-900 outline-none placeholder:text-stone-400"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Effacer la recherche">
                <X size={16} className="text-stone-400" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-4 p-4 pb-10">
        {searching ? (
          <section className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
              {result.total === 0
                ? 'Aucun résultat'
                : `${result.hits.length}${result.total > result.hits.length ? ` sur ${result.total}` : ''} résultat${result.total > 1 ? 's' : ''}`}
            </p>
            {result.total === 0 && (
              <p className="card text-sm text-stone-500">
                Essaie un mot plus simple : « prix », « taxi », « often », « on », « bring ».
              </p>
            )}
            {result.hits.map((hit, i) => (
              <div key={`${hit.en}-${i}`} className="card !p-3">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-stone-900">{hit.en}</p>
                    <p className="text-sm text-stone-600">{hit.fr}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 self-start">
                    <AudioButton text={hit.example ?? hit.en} size={30} />
                    <SaveButton id={`tb-${i}-${hit.en}`} en={hit.en} fr={hit.fr} />
                  </div>
                </div>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-stone-300">
                  {hit.family} · {hit.group}
                </p>
                {hit.example && hit.example !== hit.en && (
                  <p className="mt-1.5 rounded-lg bg-sand-100 px-2.5 py-1.5 text-sm text-stone-800">
                    {hit.example}
                    {hit.exampleFr && (
                      <span className="mt-0.5 block text-xs text-stone-500">{hit.exampleFr}</span>
                    )}
                  </p>
                )}
              </div>
            ))}
          </section>
        ) : (
          <>
            {/* Familles */}
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {TOOLBOX_FAMILIES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFamily(f.id);
                    setOpenGroup(null);
                  }}
                  aria-pressed={family === f.id}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    family === f.id ? 'bg-brand-700 text-white' : 'bg-sand-100 text-stone-600'
                  }`}
                >
                  {f.emoji} {f.title}
                </button>
              ))}
            </div>

            <div className="card bg-brand-50/60 !ring-brand-200">
              <p className="flex items-start gap-2 text-sm text-brand-900">
                <Wrench size={15} className="mt-0.5 shrink-0 text-brand-700" />
                <span>
                  <strong>{current.title}</strong> — {current.subtitle}
                </span>
              </p>
              <p className="mt-1 pl-6 text-[11px] font-semibold uppercase tracking-wide text-brand-700">
                {current.count} {current.unit}
              </p>
            </div>

            {/* Quiz : la référence devient exercice — chaque erreur part en révision */}
            <Link
              to="/quiz/toolbox"
              className="card flex items-center gap-3 !border-violet-200 !bg-violet-50/40 transition hover:shadow-md"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white">
                <GraduationCap size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-stone-900">
                  🎓 Quiz — teste-toi{' '}
                  <span className="rounded-full bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-700">
                    GRATUIT
                  </span>
                </p>
                <p className="text-sm text-stone-500">
                  10 questions tirées des fiches : chaque erreur envoie la fiche en révision.
                </p>
              </div>                <ChevronRight size={18} className="shrink-0 text-violet-400" />
            </Link>

            {/* ---- 400 phrases utiles ---- */}
            {family === 'phrases' &&
              PHRASE_THEMES.map((theme) => (
                <Group
                  key={theme.id}
                  id={theme.id}
                  title={`${theme.emoji} ${theme.title}`}
                  subtitle={theme.subtitle}
                  count={theme.phrases.length}
                >
                  <div className="space-y-2">
                    {theme.phrases.map((p, i) => (
                      <Entry key={p.en} id={`tb-${theme.id}-${i}`} en={p.en} fr={p.fr} />
                    ))}
                  </div>
                </Group>
              ))}

            {/* ---- Adverbes, prépositions, verbes, adjectifs ---- */}
            {(
              [
                { id: 'adverbes', groups: ADVERB_GROUPS },
                { id: 'prepositions', groups: PREPOSITION_GROUPS },
                { id: 'verbes', groups: VERB_GROUPS },
                { id: 'adjectifs', groups: ADJECTIVE_GROUPS },
              ] as const
            )
              .filter((f) => f.id === family)
              .map(({ id, groups }) => (
                <div key={id} className="space-y-2">
                  {groups.map((group) => (
                    <Group
                      key={group.id}
                      id={group.id}
                      title={`${group.emoji} ${group.title}`}
                      subtitle={group.subtitle}
                      count={group.entries.length}
                    >
                      <div className="space-y-2">
                        {group.entries.map((e) => (
                          <Entry
                            key={e.en}
                            id={`tb-${group.id}-${e.en}`}
                            en={e.en}
                            fr={e.fr}
                            note={e.note}
                            example={e.example}
                            exampleFr={e.exampleFr}
                          />
                        ))}
                      </div>
                    </Group>
                  ))}
                </div>
              ))}

            {/* ---- TO BE / TO HAVE : sections + pièges du francophone ---- */}
            {family === 'behave' && (
              <>
                <div className="card !border-orange-200 !bg-orange-50/50">
                  <p className="text-sm text-stone-700">
                    <Star size={15} className="mr-1 inline text-orange-500" />
                    {TOOLBOX_COUNTS.beHave} exemples et{' '}
                    <strong>{TOOLBOX_COUNTS.beHaveTraps} erreurs classiques</strong> corrigées côte à
                    côte : ce que le français « a », l’anglais l’« est ».
                  </p>
                </div>
                {BE_HAVE_SECTIONS.map((s) => (
                  <Group
                    key={s.id}
                    id={s.id}
                    title={`${s.verb === 'be' ? '⭐ BE' : '⭐ HAVE'} — ${s.title.replace(/^(BE|HAVE) — /, '')}`}
                    subtitle={s.rule}
                    count={s.examples.length}
                  >
                    <div className="space-y-3">
                      <p className="text-sm text-stone-600">{s.explanation}</p>
                      <div className="space-y-2">
                        {s.examples.map((ex, i) => (
                          <Entry
                            key={ex.en}
                            id={`tb-${s.id}-${i}`}
                            en={ex.en}
                            fr={ex.fr}
                          />
                        ))}
                      </div>
                      {s.traps && s.traps.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
                            Pièges du français
                          </p>
                          {s.traps.map((trap) => (
                            <div key={trap.fr} className="card !bg-white !p-3">
                              <div className="flex items-start gap-2">
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-bold text-stone-900">{trap.fr}</p>
                                  <p className="mt-1 text-sm text-red-600">❌ {trap.wrong}</p>
                                  <p className="text-sm font-semibold text-success-700">
                                    ✅ {trap.right}
                                  </p>
                                </div>
                                {/* Écouter la bonne phrase : l’oreille retient mieux le correctif */}
                                <AudioButton text={trap.right} size={30} className="self-start" />
                              </div>
                              <p className="mt-1 text-xs text-stone-500">{trap.note}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </Group>
                ))}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
