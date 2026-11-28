// Module « Apprendre par les chansons » (fiche §11).
//
// ⚠️ SEUL module qui nécessite une connexion (la vidéo est un flux YouTube,
// §11.1). Tout le reste — paroles clés, traduction, vocabulaire, QCM, SRS —
// est local et fonctionne hors-ligne.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  Music,
  Plus,
  Search,
  Timer,
  X,
} from 'lucide-react';
import { SONGS, SONG_BY_ID, SONG_GENRES, SONG_GENRE_LABEL } from '../data/songs';
import {
  activeLineIndex,
  formatClock,
  normalizeSongSpeed,
  parseYouTubeId,
  resolveLines,
  SONG_SPEEDS,
  youtubeSearchUrl,
} from '../lib/songs';
import { normalizeSongDifficulty, type SongDifficulty } from '../lib/karaoke';
import SongKaraoke, { type KaraokePlayer } from '../components/SongKaraoke';
import { checkTransform } from '../lib/conjugQuiz';
import type { SongTransform } from '../types';
import {
  createYouTubePlayer,
  loadYouTubeIframeApi,
  searchYouTubeVideoId,
  youtubeApiKey,
  YT_STATE,
  type YTPlayer,
} from '../lib/youtube';
import { store, useMboka } from '../lib/store';
import type { Song, SongLine, StoryQuestion } from '../types';

const GENRE_BADGE: Record<Song['genre'], string> = {
  gospel: 'bg-violet-900/50 text-violet-300',
  rap: 'bg-stone-200 text-stone-700',
  rnb: 'bg-rose-900/50 text-rose-300',
  populaire: 'bg-amber-900/50 text-amber-300',
};

export default function SongsPage() {
  useMboka();
  const { id } = useParams();
  const song = id ? SONG_BY_ID[id] : undefined;

  if (!song) return <SongList />;
  return <SongPlayer key={song.id} song={song} />;
}

/** Liste des chansons, groupées par genre (aucun verrou, §11.6). */
function SongList() {
  useMboka();
  return (
    <div className="space-y-4 p-4 pt-6">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900">
        <Music size={24} className="text-brand-700" /> Apprendre par les chansons
      </h1>
      <p className="text-sm text-stone-500">
        Gospel, rap, RnB et chants populaires : écoute la vidéo, suis les lignes clés, ralentis si
        besoin, puis travaille le vocabulaire. Les paroles et les quiz restent disponibles
        hors-ligne.
      </p>

      <div className="flex items-start gap-2 rounded-xl border border-amber-800/60 bg-amber-950/40 p-3">
        <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-300" />
        <p className="text-xs text-amber-300">
          <strong>Vidéo : connexion requise.</strong> C'est le seul module qui a besoin d'internet
          dans l'app — tout le reste fonctionne hors-ligne.
        </p>
      </div>

      {SONG_GENRES.map((genre) => {
        const songs = SONGS.filter((s) => s.genre === genre);
        if (songs.length === 0) return null;
        return (
          <div key={genre} className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
              {SONG_GENRE_LABEL[genre]}
            </p>
            {songs.map((song) => {
              const done = store.isSongDone(song.id);
              return (
                <Link
                  key={song.id}
                  to={`/songs/${song.id}`}
                  className="card flex items-start gap-3 transition hover:shadow-md"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      done ? 'bg-success-600 text-white' : 'bg-brand-50 text-brand-700'
                    }`}
                  >
                    <Music size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-stone-900">
                      {song.title} <span className="font-normal text-stone-500">— {song.artist}</span>
                      {done && <span className="text-xs font-bold text-success-600"> — travaillée ✓</span>}
                    </p>
                    <p className="text-sm text-stone-500">{song.intro}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs uppercase tracking-wide text-stone-300">
                      <span className={`rounded-full px-1.5 py-0.5 font-bold ${GENRE_BADGE[song.genre]}`}>
                        {song.level.toUpperCase()}
                      </span>
                      <span>{song.scene}</span>
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

/** Lecteur : vidéo YouTube, paroles clés synchronisées, vitesse, vocabulaire, QCM. */
function SongPlayer({ song }: { song: Song }) {
  useMboka();
  const [videoId, setVideoId] = useState<string | null>(() => store.songVideoId(song.id));
  const [searchState, setSearchState] = useState<'idle' | 'searching' | 'none'>('idle');
  const [linkValue, setLinkValue] = useState('');
  const [linkInvalid, setLinkInvalid] = useState(false);
  // Vitesse mémorisée d'une chanson à l'autre (§11.3) : réglage persistant.
  const [speed, setSpeed] = useState<number>(() =>
    normalizeSongSpeed(store.settings.songSpeed),
  );
  const [currentTime, setCurrentTime] = useState(0);
  const [ready, setReady] = useState(false);
  const [playerError, setPlayerError] = useState(false);
  const [showFr, setShowFr] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const [phase, setPhase] = useState<'listen' | 'karaoke' | 'quiz' | 'done'>('listen');
  // Difficulté du karaoké : c'est l'utilisateur qui décide, et son choix est
  // mémorisé d'une chanson à l'autre (§11.3).
  const [difficulty, setDifficulty] = useState<SongDifficulty>(() =>
    normalizeSongDifficulty(store.settings.songDifficulty),
  );
  const [wordPopup, setWordPopup] = useState<{ word: string; fr: string } | null>(null);

  const playerRef = useRef<YTPlayer | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef<HTMLDivElement | null>(null);
  const finalized = useRef(false);

  const lineOverrides = store.progress.songLineAt?.[song.id];
  const lines = useMemo(() => resolveLines(song, lineOverrides), [song, lineOverrides]);
  const active = activeLineIndex(lines, currentTime);
  const apiKey = youtubeApiKey();

  // 1. Résolution automatique de la vidéo (Data API v3) si aucune association.
  useEffect(() => {
    if (videoId || !apiKey) return;
    let cancelled = false;
    setSearchState('searching');
    void searchYouTubeVideoId(song.youtubeQuery, apiKey).then((found) => {
      if (cancelled) return;
      if (found) {
        void store.linkSongVideo(song.id, found);
        setVideoId(found);
        setSearchState('idle');
      } else {
        setSearchState('none');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [videoId, apiKey, song.id, song.youtubeQuery]);

  // 2. Création du lecteur IFrame une fois la vidéo connue.
  useEffect(() => {
    if (!videoId) return;
    const host = hostRef.current;
    if (!host) return;
    let destroyed = false;
    loadYouTubeIframeApi()
      .then(() => {
        if (destroyed || !hostRef.current) return;
        const mount = document.createElement('div');
        hostRef.current.appendChild(mount);
        try {
          playerRef.current = createYouTubePlayer(mount, videoId, {
            onReady: () => {
              if (!destroyed) setReady(true);
            },
            onStateChange: (e) => {
              if (e.data === YT_STATE.ended) setCurrentTime(playerRef.current?.getDuration() ?? 0);
            },
            onError: () => setPlayerError(true),
          });
        } catch {
          setPlayerError(true);
        }
      })
      .catch(() => setPlayerError(true));
    return () => {
      destroyed = true;
      try {
        playerRef.current?.destroy();
      } catch {
        /* déjà détruit */
      }
      playerRef.current = null;
    };
  }, [videoId]);

  // 3. Vitesse de lecture (§11.3) : appliquée au lecteur et mémorisée.
  useEffect(() => {
    if (ready) playerRef.current?.setPlaybackRate(speed);
  }, [speed, ready]);

  const changeSpeed = (s: number) => {
    setSpeed(s);
    void store.setSettings({ songSpeed: s });
  };

  // 4. Défilement synchronisé : on interroge getCurrentTime régulièrement.
  useEffect(() => {
    if (!ready) return;
    const timer = window.setInterval(() => {
      const p = playerRef.current;
      if (p) setCurrentTime(p.getCurrentTime());
    }, 300);
    return () => window.clearInterval(timer);
  }, [ready]);

  // 5. La ligne active reste visible.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [active]);

  /** Adaptateur du lecteur pour le karaoké (pause/reprise/position, §11.2). */
  const karaokePlayer = useMemo<KaraokePlayer | null>(() => {
    if (!ready) return null;
    return {
      pause: () => playerRef.current?.pauseVideo(),
      play: () => playerRef.current?.playVideo(),
      seek: (seconds: number) => playerRef.current?.seekTo(seconds, true),
      time: () => playerRef.current?.getCurrentTime() ?? 0,
      isPlaying: () => {
        const state = playerRef.current?.getPlayerState?.();
        return state === YT_STATE.playing;
      },
    };
  }, [ready]);

  /** Le choix de difficulté est persisté (réglage global, comme la vitesse). */
  const changeDifficulty = (d: SongDifficulty) => {
    setDifficulty(d);
    void store.setSettings({ songDifficulty: d });
  };

  const seekTo = (t: number) => {
    const p = playerRef.current;
    if (!p) return;
    p.seekTo(t, true);
    p.playVideo();
    setCurrentTime(t);
  };

  /** Recalage (§11.2) : la ligne commence maintenant → horodatage mémorisé hors-ligne. */
  const markLineNow = (line: SongLine) => {
    const p = playerRef.current;
    if (!p) return;
    const t = Math.max(0, Math.round(p.getCurrentTime()));
    void store.setSongLineAt(song.id, line.en, t);
    setCurrentTime(t);
  };

  const hasOverrides = Boolean(lineOverrides && Object.keys(lineOverrides).length > 0);

  const associate = (input: string) => {
    const id = parseYouTubeId(input);
    if (!id) {
      setLinkInvalid(true);
      return;
    }
    setLinkInvalid(false);
    setLinkValue('');
    setPlayerError(false);
    setSearchState('idle');
    void store.linkSongVideo(song.id, id);
    setVideoId(id);
  };

  const finish = async () => {
    if (finalized.current) return;
    finalized.current = true;
    await store.completeSong(song);
  };

  if (phase === 'done') {
    return (
      <div className="p-4 pt-6">
        <div className="card flex flex-col items-center gap-3 py-6 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
            <CheckCircle2 size={34} />
          </span>
          <h2 className="text-xl font-extrabold text-stone-900">Chanson travaillée !</h2>
          <p className="text-sm text-stone-500">
            « {song.title} » de {song.artist} entre dans ta mémoire : la carte d'ancrage est dans ta
            révision, les expressions que tu as choisies aussi.
          </p>
          <Link to="/songs" className="btn-primary mt-2 w-full">
            Autres chansons
          </Link>
        </div>
      </div>
    );
  }

  if (phase === 'karaoke') {
    return (
      <div className="space-y-4 p-4 pt-6">
        <button
          type="button"
          onClick={() => setPhase('listen')}
          className="inline-flex items-center gap-1 text-sm font-semibold text-stone-500"
        >
          <ArrowLeft size={16} /> {song.title}
        </button>
        <div>
          <h1 className="text-xl font-extrabold text-stone-900">Karaoké synchronisé</h1>
          <p className="text-sm text-stone-500">
            {song.title} — {song.artist} · {lines.length} lignes
          </p>
        </div>
        <SongKaraoke
          song={song}
          lines={lines}
          difficulty={difficulty}
          onDifficulty={changeDifficulty}
          currentTime={currentTime}
          player={karaokePlayer}
          best={store.songKaraokeBest(song.id)}
          onFail={() => void store.reinforceSong(song)}
          onDone={({ score, hits, fails }) => {
            void store.recordSongKaraokeScore(song.id, score);
            // XP : +3 par ligne réussie, +10 si aucune erreur — un échec ne rapporte rien.
            const xp = hits * 3 + (fails === 0 && hits > 0 ? 10 : 0);
            if (xp > 0) void store.addXp(xp);
            setPhase('quiz');
          }}
        />
      </div>
    );
  }

  if (phase === 'quiz') {
    return (
      <SongQuiz
        song={song}
        transforms={song.transforms}
        onDone={() => {
          void finish();
          setPhase('done');
        }}
      />
    );
  }

  return (
    <div className="space-y-4 p-4 pt-6">
      <Link to="/songs" className="inline-flex items-center gap-1 text-sm font-semibold text-stone-500">
        <ArrowLeft size={16} /> Chansons
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">{song.title}</h1>
        <p className="text-sm text-stone-500">
          {song.artist} · <span className="text-stone-400">{song.scene}</span>
        </p>
        <p className="mt-1 text-xs uppercase tracking-wide text-stone-300">
          {song.level.toUpperCase()} · {SONG_GENRE_LABEL[song.genre]} · {lines.length} lignes clés
        </p>
      </div>

      <p className="text-sm text-stone-600">{song.intro}</p>

      {/* Zone vidéo (connectée) */}
      {videoId ? (
        <div className="space-y-2">
          <div className="overflow-hidden rounded-2xl bg-black shadow-sm">
            <div ref={hostRef} className="aspect-video w-full [&_iframe]:h-full [&_iframe]:w-full" />
          </div>
          {playerError && (
            <p className="rounded-xl bg-red-950/40 p-3 text-xs text-red-300">
              Cette vidéo refuse la lecture intégrée. Associe une autre vidéo ci-dessous.
            </p>
          )}
          <p className="flex items-center gap-1.5 text-xs text-amber-300">
            <AlertTriangle size={13} /> Vidéo : connexion requise — le reste du module fonctionne
            hors-ligne.
          </p>

          {/* Vitesse de lecture */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-stone-400">Vitesse</span>
            {SONG_SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => changeSpeed(s)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  speed === s ? 'bg-brand-700 text-white' : 'bg-sand-100 text-stone-600'
                }`}
              >
                {s === 0.5 ? '0,5×' : s === 0.75 ? '0,75×' : '1×'}
              </button>
            ))}
            <span className="ml-auto text-xs tabular-nums text-stone-400">{formatClock(currentTime)}</span>
          </div>

          {/* Secours : associer une autre vidéo */}
          <VideoAssociate value={linkValue} invalid={linkInvalid} onChange={setLinkValue} onAssociate={associate} />
        </div>
      ) : (
        <div className="card space-y-3">
          {searchState === 'searching' ? (
            <p className="flex items-center gap-2 text-sm text-stone-500">
              <Search size={16} className="animate-pulse" /> Recherche de la vidéo…
            </p>
          ) : (
            <>
              <p className="text-sm text-stone-600">
                {searchState === 'none'
                  ? "Vidéo introuvable automatiquement. Colle son lien YouTube ci-dessous."
                  : 'Aucune clé de recherche configurée. Cherche la vidéo sur YouTube puis colle son lien.'}
              </p>
              <a
                href={youtubeSearchUrl(song.youtubeQuery)}
                target="_blank"
                rel="noreferrer"
                className="btn-outline w-full !py-2 text-xs"
              >
                <ExternalLink size={14} /> Chercher « {song.title} {song.artist} » sur YouTube
              </a>
              <VideoAssociate value={linkValue} invalid={linkInvalid} onChange={setLinkValue} onAssociate={associate} />
            </>
          )}
        </div>
      )}

      {/* Paroles clés synchronisées (§11.2) + recalage manuel des horodatages */}
      <div className="card space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-400">Lignes clés</p>
          <div className="flex gap-1.5">
            {videoId && (
              <button
                type="button"
                onClick={() => setAdjusting((v) => !v)}
                className={`btn-outline !p-2 ${adjusting ? '!border-brand-500 !text-brand-700' : ''}`}
                aria-label="Recaler les horodatages des lignes"
                aria-pressed={adjusting}
              >
                <Timer size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowFr((v) => !v)}
              className="btn-outline !p-2"
              aria-label="Afficher ou cacher la traduction"
            >
              {showFr ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        {adjusting && (
          <p className="flex items-center gap-2 rounded-xl bg-brand-50 p-2 text-xs text-brand-800">
            <Timer size={13} className="shrink-0" />
            <span className="flex-1">
              Recalage : quand une ligne commence, appuie sur « maintenant » — le réglage est
              mémorisé hors-ligne.
            </span>
            {hasOverrides && (
              <button
                type="button"
                onClick={() => void store.clearSongLineAt(song.id)}
                className="shrink-0 font-bold underline"
              >
                Réinitialiser
              </button>
            )}
          </p>
        )}
        <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
          {lines.map((line, i) => {
            const isActive = i === active;
            return (
              <div
                key={`${line.en}-${i}`}
                ref={isActive ? activeRef : undefined}
                className={`flex items-center gap-1 rounded-xl p-1 transition ${
                  isActive ? 'bg-brand-50 ring-1 ring-brand-200' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => seekTo(line.at)}
                  className={`min-w-0 flex-1 rounded-lg p-1 text-left ${
                    isActive ? '' : 'hover:bg-sand-100'
                  }`}
                >
                  <span className="flex items-baseline gap-2">
                    <span className="text-xs tabular-nums text-stone-300">
                      {formatClock(line.at)}
                    </span>
                    <span
                      className={`text-sm leading-snug ${
                        isActive ? 'font-bold text-brand-900' : 'font-medium text-stone-700'
                      }`}
                    >
                      {line.en}
                    </span>
                  </span>
                  {showFr && (
                    <span className="mt-0.5 block pl-8 text-xs text-stone-500">{line.fr}</span>
                  )}
                </button>
                {adjusting && (
                  <button
                    type="button"
                    onClick={() => markLineNow(line)}
                    className="btn-outline shrink-0 !px-2 !py-1 text-xs font-bold text-brand-700"
                  >
                    <Timer size={12} /> maintenant
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <p className="text-xs text-stone-300">{song.rights.note}</p>
      </div>

      {/* Expressions clés → révision */}
      <div className="card">
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
          Les expressions de cette chanson
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {song.glossary.map((g) => (
            <button
              key={g.en}
              type="button"
              onClick={() => setWordPopup({ word: g.en, fr: g.fr })}
              className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-semibold text-stone-700"
            >
              {g.en}
            </button>
          ))}
        </div>
      </div>

      {/* Karaoké synchronisé (esprit LingoClip / Sounter, §11.2) : la vidéo
          s'arrête sur chaque ligne, l'utilisateur choisit sa difficulté. */}
      <button
        type="button"
        className="btn-primary w-full"
        onClick={() => setPhase('karaoke')}
      >
        <Music size={16} /> Lancer le karaoké synchronisé
      </button>
      <p className="-mt-2 px-1 text-center text-xs text-stone-400">
        La chanson s’arrête sur chaque ligne — 4 niveaux de difficulté, au choix.
      </p>

      <button type="button" className="btn-outline w-full" onClick={() => setPhase('quiz')}>
        Travailler le vocabulaire <ArrowRight size={16} />
      </button>

      {wordPopup && (
        <div
          className="fixed inset-0 z-30 flex items-end justify-center bg-stone-900/40 p-4"
          onClick={() => setWordPopup(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="card w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <p className="text-lg font-extrabold text-brand-800">{wordPopup.word}</p>
              <button type="button" onClick={() => setWordPopup(null)} aria-label="Fermer">
                <X size={18} className="text-stone-400" />
              </button>
            </div>
            <p className="text-sm text-stone-700">{wordPopup.fr}</p>
            <button
              type="button"
              className="btn-outline mt-3 w-full !py-2 text-xs"
              onClick={() => {
                void store.addSongKeyword(song.id, wordPopup.word, wordPopup.fr);
                setWordPopup(null);
              }}
            >
              <Plus size={14} /> Ajouter à ma révision
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Saisie de secours : coller une url/id YouTube pour associer la vidéo (§11.1). */
function VideoAssociate({
  value,
  invalid,
  onChange,
  onAssociate,
}: {
  value: string;
  invalid: boolean;
  onChange: (v: string) => void;
  onAssociate: (v: string) => void;
}) {
  return (
    <div>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Coller un lien YouTube…"
          className="min-w-0 flex-1 rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs text-stone-700"
        />
        <button type="button" className="btn-outline !py-2 text-xs" onClick={() => onAssociate(value)}>
          <Link2 size={14} /> Associer
        </button>
      </div>
      {invalid && <p className="mt-1 text-xs text-red-500">Lien YouTube non reconnu.</p>}
    </div>
  );
}

/**
 * Entraînement complet (§11.4) : QCM de compréhension + transformations corrigées
 * localement (`checkTransform`, normalisation §6.2) — entrelacées 2 QCM / 1 transformation.
 */
function SongQuiz({
  song,
  transforms,
  onDone,
}: {
  song: Song;
  transforms?: SongTransform[];
  onDone: () => void;
}) {
  const queue = useMemo(() => {
    type Item = { kind: 'quiz'; q: StoryQuestion } | { kind: 'transform'; q: SongTransform };
    const quiz: Item[] = song.questions.map((q) => ({ kind: 'quiz' as const, q }));
    const trans: Item[] = (transforms ?? []).map((q) => ({ kind: 'transform' as const, q }));
    const mixed: Item[] = [];
    let qi = 0;
    let ti = 0;
    while (qi < quiz.length || ti < trans.length) {
      if (qi < quiz.length) mixed.push(quiz[qi++]);
      if (qi < quiz.length) mixed.push(quiz[qi++]);
      if (ti < trans.length) mixed.push(trans[ti++]);
    }
    return mixed;
  }, [song, transforms]);

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [okCount, setOkCount] = useState(0);
  const srsReinforced = useRef(false);
  const item = queue[index];

  // §11.4, miroir du conjugueur (§9.3) : un échec (QCM ou transformation) (re)met
  // la carte de la chanson dans la révision — une seule fois par session.
  const record = (ok: boolean) => {
    if (ok) {
      setOkCount((c) => c + 1);
    } else if (!srsReinforced.current) {
      srsReinforced.current = true;
      void store.reinforceSong(song);
    }
  };

  if (index >= queue.length) {
    const ratio = queue.length ? okCount / queue.length : 0;
    return (
      <div className="card flex flex-col items-center gap-3 py-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success-100 text-success-700">
          <CheckCircle2 size={34} />
        </span>
        <h2 className="text-xl font-extrabold text-stone-900">
          {okCount}/{queue.length}
        </h2>
        <p className="text-sm text-stone-500">
          {ratio >= 0.8
            ? 'Tu as tout suivi — la chanson est à toi.'
            : 'Réécoute la chanson quand tu veux : elle reste dans Chansons.'}
        </p>
        <button type="button" onClick={onDone} className="btn-primary mt-2 w-full">
          Terminer
        </button>
      </div>
    );
  }

  const next = () => {
    setPicked(null);
    setInput('');
    setChecked(false);
    setIndex((i) => i + 1);
  };

  return (
    <div className="space-y-4 p-4 pt-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
        Compréhension · {index + 1}/{queue.length}
      </p>
      <div className="card">
        {item?.kind === 'quiz' ? (
          <>
            <p className="font-semibold text-stone-900">{item.q.q}</p>
            <div className="mt-3 grid gap-2">
              {item.q.options.map((opt) => {
                const isAnswer = opt === item.q.answer;
                const isPicked = opt === picked;
                const show = picked !== null;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={show}
                    onClick={() => {
                      setPicked(opt);
                      record(isAnswer);
                    }}
                    className={`btn-outline !justify-start !py-3 text-left ${
                      show && isAnswer
                        ? '!border-success-500 !bg-success-50 !text-success-700'
                        : show && isPicked
                          ? '!border-red-400 !bg-red-950/40 !text-red-300'
                          : ''
                    }`}
                  >
                    {show && isAnswer && <CheckCircle2 size={16} className="shrink-0" />}
                    {show && isPicked && !isAnswer && <X size={16} className="shrink-0" />}
                    {opt}
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <div
                className={`mt-3 rounded-xl p-3 text-sm ${
                  picked === item.q.answer ? 'bg-success-50 text-success-700' : 'bg-red-950/40 text-red-300'
                }`}
              >
                {picked === item.q.answer ? '✅ ' : '❌ '}
                {item.q.explain}
                <button type="button" className="btn-primary mt-3 w-full" onClick={next}>
                  Suivant <ArrowRight size={16} />
                </button>
              </div>
            )}
          </>
        ) : item ? (
          <>
            <p className="text-xs font-bold uppercase tracking-wide text-brand-700">{item.q.task}</p>
            <p className="mt-1 font-semibold text-stone-900">{item.q.prompt}</p>
            <div className="mt-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Écris la phrase complète…"
                className="w-full rounded-xl border-2 border-sand-200 bg-sand-50 px-4 py-3 text-sm font-medium text-stone-900 outline-none focus:border-brand-500"
              />
              <button
                type="button"
                disabled={checked || !input.trim()}
                onClick={() => {
                  setChecked(true);
                  record(checkTransform(item.q, input));
                }}
                className="btn-primary mt-2 w-full disabled:opacity-40"
              >
                Vérifier
              </button>
              {checked && (
                <>
                  <div
                    className={`mt-3 rounded-xl p-3 text-sm ${
                      checkTransform(item.q, input)
                        ? 'bg-success-50 text-success-700'
                        : 'bg-red-950/40 text-red-300'
                    }`}
                  >
                    {checkTransform(item.q, input) ? '✅ Exact ! ' : '❌ La réponse : '}
                    {checkTransform(item.q, input) ? '' : `« ${item.q.answer} » — `}
                    {item.q.explain}
                  </div>
                  <button type="button" className="btn-primary mt-3 w-full" onClick={next}>
                    Suivant <ArrowRight size={16} />
                  </button>
                </>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
