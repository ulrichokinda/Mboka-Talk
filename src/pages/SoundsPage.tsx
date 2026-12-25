import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  Download,
  Ear,
  HardDrive,
  Loader2,
  Trash2,
} from 'lucide-react';
import { SOUND_GROUPS, SOUNDS, accentLabel, DEFAULT_ACCENT } from '../data/sounds';
import { CHAPTERS } from '../data/curriculum';
import {
  FICHE_STATUS_LABEL,
  chapterAudioPaths,
  ficheStatus,
  formatBytes,
} from '../lib/soundFiches';
import {
  chapterDownloadState,
  deleteChapterAudio,
  downloadChapterAudio,
  loadFichesAudioManifest,
  type ChapterDownloadState,
} from '../lib/soundDownloads';
import { store, useMboka } from '../lib/store';

const EMPTY_STATE: ChapterDownloadState = {
  cached: 0,
  total: 0,
  bytesCached: 0,
  bytesTotal: 0,
  ready: false,
};

// Chapitres qui portent au moins une fiche (calculés une fois).
const CHAPTER_GROUPS = CHAPTERS.map((chapter, index) => ({
  chapter,
  index,
  fiches: SOUNDS.filter((f) => f.chapitre === chapter.id),
})).filter((g) => g.fiches.length > 0);

/** Écran liste « Sons difficiles » : fiches groupées, progression, téléchargements. */
export default function SoundsPage() {
  useMboka();
  const mastered = SOUNDS.filter((f) => ficheStatus(store.progress, f.id) === 'mastered').length;
  const doing = SOUNDS.filter((f) => ficheStatus(store.progress, f.id) === 'doing').length;
  const dueReview = store
    .dueCards()
    .filter((c) => c.id.startsWith('sounditem:')).length;

  const [states, setStates] = useState<Record<string, ChapterDownloadState>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    await loadFichesAudioManifest();
    const entries = await Promise.all(
      CHAPTER_GROUPS.map(async (g) => {
        const paths = chapterAudioPaths(SOUNDS, g.chapter.id);
        const st = await chapterDownloadState(paths);
        return [g.chapter.id, st] as const;
      }),
    );
    setStates(Object.fromEntries(entries));
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function download(chapterId: string): Promise<void> {
    const paths = chapterAudioPaths(SOUNDS, chapterId);
    setBusy(chapterId);
    setMessage(null);
    setProgress({ done: 0, total: paths.length });
    const res = await downloadChapterAudio(paths, (done, total) => setProgress({ done, total }));
    await refresh();
    setBusy(null);
    setProgress(null);
    setMessage(
      res.failed === 0
        ? `Audios du chapitre téléchargés (${res.downloaded} fichiers). Ils se lisent hors-ligne.`
        : `${res.downloaded} fichiers téléchargés, ${res.failed} échec${res.failed > 1 ? 's' : ''}. Vérifie ta connexion puis réessaie.`,
    );
  }

  async function remove(chapterId: string): Promise<void> {
    const paths = chapterAudioPaths(SOUNDS, chapterId);
    setBusy(chapterId);
    setMessage(null);
    const removed = await deleteChapterAudio(paths);
    await refresh();
    setBusy(null);
    setMessage(
      removed > 0
        ? `Audios du chapitre supprimés (${removed} fichiers).`
        : 'Aucun fichier audio à supprimer pour ce chapitre.',
    );
  }

  const totalCached = Object.values(states).reduce((s, st) => s + st.bytesCached, 0);
  const totalBytes = Object.values(states).reduce((s, st) => s + st.bytesTotal, 0);

  return (
    <div className="space-y-5 p-4 pt-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wide text-brand-700">
          {accentLabel(DEFAULT_ACCENT)}
        </p>
        <h1 className="text-2xl font-extrabold text-stone-900">Sons difficiles</h1>
        <p className="text-sm text-stone-500">
          Les sons qui trahissent le francophone, travaillés à l’oreille. Audio préenregistré,
          sans IA, utilisable hors-ligne.
        </p>
      </div>

      {/* Résumé progression */}
      <div className="card !bg-brand-50/70 !ring-brand-200">
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
            <Ear size={16} className="text-brand-700" /> Ma progression
          </p>
          <span className="chip">
            {mastered}/{SOUNDS.length} maîtrisées
          </span>
        </div>
        <p className="mt-1 text-xs text-stone-500">
          {doing} fiche{doing > 1 ? 's' : ''} en cours · {SOUNDS.length - mastered - doing} non
          commencée{SOUNDS.length - mastered - doing > 1 ? 's' : ''} · {SOUNDS.length} fiches
          disponibles.
        </p>
        {dueReview > 0 && (
          <Link
            to="/review"
            className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-orange-50 px-3 py-2 text-xs font-bold text-orange-800 ring-1 ring-orange-200"
          >
            <span>
              🔥 {dueReview} mot{dueReview > 1 ? 's' : ''} / paire
              {dueReview > 1 ? 's' : ''} raté{dueReview > 1 ? 's' : ''} à revoir en révision
            </span>
            <ChevronRight size={15} />
          </Link>
        )}
      </div>

      {/* Téléchargement par chapitre */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-stone-500">
            <HardDrive size={14} /> Audios hors-ligne
          </h2>
          <span className="text-[11px] font-semibold text-stone-500">
            {formatBytes(totalCached)} / {formatBytes(totalBytes)} stockés
          </span>
        </div>
        <p className="px-1 text-xs text-stone-500">
          Télécharge les audios d’un chapitre pour les écouter sans connexion. Tu peux les
          supprimer à tout moment pour libérer de la place.
        </p>

        {message && (
          <p className="rounded-xl bg-brand-50 px-3 py-2 text-xs font-medium text-brand-900 ring-1 ring-brand-200">
            {message}
          </p>
        )}

        <div className="space-y-2">
          {CHAPTER_GROUPS.map(({ chapter, index, fiches }) => {
            const st = states[chapter.id] ?? EMPTY_STATE;
            const isBusy = busy === chapter.id;
            return (
              <div key={chapter.id} className="card !p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-stone-900">
                      Chapitre {index + 1} · {chapter.title}
                    </p>
                    <p className="text-xs text-stone-500">
                      {fiches.length} fiche{fiches.length > 1 ? 's' : ''} · {st.total || '…'}{' '}
                      audios · {st.bytesTotal ? formatBytes(st.bytesTotal) : '…'}
                    </p>
                  </div>
                  {st.ready ? (
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-success-600/15 px-2 py-0.5 text-[11px] font-bold text-success-700">
                      <CheckCircle2 size={12} /> Hors-ligne
                    </span>
                  ) : st.cached > 0 ? (
                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                      {st.cached}/{st.total}
                    </span>
                  ) : null}
                </div>

                {isBusy && progress && (
                  <div className="mt-2">
                    <div className="h-1.5 overflow-hidden rounded-full bg-sand-200">
                      <div
                        className="h-full rounded-full bg-brand-600 transition-all"
                        style={{ width: `${(progress.done / Math.max(1, progress.total)) * 100}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-stone-500">
                      Téléchargement… {progress.done}/{progress.total}
                    </p>
                  </div>
                )}

                <div className="mt-2 flex items-center gap-2">
                  {!st.ready && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void download(chapter.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-700 py-2 text-xs font-bold text-white transition active:scale-95 disabled:opacity-50"
                    >
                      {isBusy ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Download size={14} />
                      )}
                      {st.cached > 0 ? 'Compléter' : 'Télécharger'}
                      {st.bytesTotal ? ` (${formatBytes(st.bytesTotal)})` : ''}
                    </button>
                  )}
                  {st.cached > 0 && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void remove(chapter.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sand-100 px-3 py-2 text-xs font-bold text-stone-700 ring-1 ring-sand-200 transition active:scale-95 disabled:opacity-50"
                      aria-label={`Supprimer les audios du chapitre ${index + 1}`}
                    >
                      <Trash2 size={14} /> Supprimer
                      {st.bytesCached ? ` (${formatBytes(st.bytesCached)})` : ''}
                    </button>
                  )}
                  {st.ready && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void download(chapter.id)}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand-100 text-stone-500 ring-1 ring-sand-200 disabled:opacity-50"
                      aria-label={`Vérifier les audios du chapitre ${index + 1}`}
                    >
                      {isBusy ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={14} />
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Liste des fiches par groupe */}
      {SOUND_GROUPS.map((group) => {
        const fiches = SOUNDS.filter((f) => f.group === group.id);
        if (fiches.length === 0) return null;
        return (
          <section key={group.id} className="space-y-2">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500">
                {group.label}
              </h2>
              <span className="text-[11px] font-semibold text-stone-400">
                {fiches.length} fiche{fiches.length > 1 ? 's' : ''}
              </span>
            </div>
            <div className="space-y-2">
              {fiches.map((f) => {
                const status = ficheStatus(store.progress, f.id);
                const chapterIndex = CHAPTERS.findIndex((c) => c.id === f.chapitre) + 1;
                return (
                  <Link
                    key={f.id}
                    to={`/sound/${f.id}`}
                    className="card flex items-center gap-3 !p-3.5 transition hover:-translate-y-0.5"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        status === 'mastered'
                          ? 'bg-success-600 text-white'
                          : status === 'doing'
                            ? 'bg-amber-400 text-white'
                            : 'bg-brand-50 text-brand-700'
                      }`}
                    >
                      {status === 'mastered' ? <CheckCircle2 size={17} /> : <Ear size={16} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-stone-900">{f.title}</p>
                      <p className="text-xs text-stone-500">
                        {f.ipa} · Niveau {f.level} · Chapitre {chapterIndex}
                      </p>
                      <p
                        className={`text-[11px] font-semibold ${
                          status === 'mastered'
                            ? 'text-success-700'
                            : status === 'doing'
                              ? 'text-amber-700'
                              : 'text-stone-400'
                        }`}
                      >
                        {FICHE_STATUS_LABEL[status]} · mini-test {f.test.length} questions
                      </p>
                    </div>
                    <ChevronRight size={18} className="shrink-0 text-stone-300" />
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <p className="text-center text-[11px] text-stone-400">
        Accent de référence : {accentLabel(DEFAULT_ACCENT)}. Audio préenregistré, aucune IA.
      </p>
    </div>
  );
}
