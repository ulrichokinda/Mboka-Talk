// Karaoké synchronisé d'une chanson (fiche §11.2/§11.3) — l'esprit LingoClip /
// Sounter : la vidéo joue, le karaoké suit mot à mot, et la lecture S'ARRÊTE sur
// la ligne à compléter. L'utilisateur choisit lui-même sa difficulté (4 paliers,
// du choix multiple à la traduction), à tout moment.
//
// Ce que fait ce composant :
//  - il reçoit le temps courant du lecteur YouTube (prop `currentTime`) ;
//  - quand le temps entre dans une ligne non encore traitée, il MET LA VIDÉO EN
//    PAUSE et affiche la ligne à trous (1 à 3 mots masqués selon le palier) ;
//  - la ligne est corrigée localement (normalisation §6.2) : réussie = points et
//    la vidéo reprend après la phrase ; ratée = la bonne réponse s'affiche, la
//    carte de la chanson repart en révision (§11.4) ;
//  - les mots déjà chantés sont surlignés au prorata de leur longueur, donc le
//    karaoké reste synchrone sans horodatage par mot (§11.2 point 1).
//
// Aucun réseau n'est requis ici : seule la vidéo l'exige. Sans lecteur (hors-ligne
// ou vidéo indisponible), le karaoké fonctionne à la main : « Écouter la ligne »
// (synthèse vocale) puis réponse — les mots masqués et le score sont identiques.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Music2, Pause, Play, RotateCcw, Trophy, Volume2, X } from 'lucide-react';
import type { Song, SongLine } from '../types';
import {
  accuracy,
  activeWordIndex,
  blankChoices,
  blankSeed,
  buildKaraoke,
  checkBlank,
  difficultyDef,
  initialKaraokeScore,
  scoreFail,
  scoreHit,
  scoreReplay,
  SONG_DIFFICULTIES,
  songWords,
  type KaraokeLine,
  type KaraokeScoreState,
  type SongDifficulty,
} from '../lib/karaoke';
import { activeLineIndex, formatClock } from '../lib/songs';
import { speak } from '../lib/tts';

/** Contrôles du lecteur dont le karaoké a besoin (sous-ensemble, testable à part). */
export interface KaraokePlayer {
  pause(): void;
  play(): void;
  seek(seconds: number): void;
  time(): number;
  /** État du lecteur (1 = en lecture), utile pour reprendre au bon moment */
  isPlaying?(): boolean;
}

interface Props {
  song: Song;
  lines: SongLine[];
  difficulty: SongDifficulty;
  onDifficulty: (d: SongDifficulty) => void;
  /** Temps courant du lecteur (secondes), mis à jour par la page */
  currentTime: number;
  /** Lecteur vidéo, ou null si la vidéo n'est pas disponible (mode hors-ligne) */
  player: KaraokePlayer | null;
  /** Meilleur score personnel de la chanson */
  best: number;
  /** Une ligne ratée : la carte de la chanson repart en révision (§11.4) */
  onFail: () => void;
  /** Fin de la session : score, réussites, erreurs */
  onDone: (result: { score: number; hits: number; fails: number; accuracy: number }) => void;
}

export default function SongKaraoke({
  song,
  lines,
  difficulty,
  onDifficulty,
  currentTime,
  player,
  best,
  onFail,
  onDone,
}: Props) {
  const karaoke = useMemo(() => buildKaraoke(song, lines, difficulty), [song, lines, difficulty]);
  const words = useMemo(() => songWords(song, lines), [song, lines]);

  const [started, setStarted] = useState(false);
  const [lineIndex, setLineIndex] = useState<number | null>(null);
  const [given, setGiven] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [ok, setOk] = useState(false);
  const [score, setScore] = useState<KaraokeScoreState>(initialKaraokeScore);
  const [finished, setFinished] = useState(false);
  /** Lignes déjà traitées : on ne remet pas la vidéo en pause deux fois dessus. */
  const handled = useRef<Set<number>>(new Set());
  const activeRef = useRef<HTMLDivElement | null>(null);

  const current: KaraokeLine | null = lineIndex === null ? null : karaoke[lineIndex] ?? null;

  /** Ouvre une ligne : met la vidéo en pause et prépare les champs de réponse. */
  const openLine = useCallback(
    (index: number) => {
      const line = karaoke[index];
      if (!line) return;
      player?.pause();
      setLineIndex(index);
      setGiven(Array.from({ length: line.answers.length }, () => ''));
      setChecked(false);
      setOk(false);
    },
    [karaoke, player],
  );

  /**
   * Synchronisation (§11.2) : dès que la lecture entre dans une ligne non
   * traitée, la vidéo s'arrête et la question s'affiche. C'est ce qui rend le
   * module « karaoké » plutôt que « liste de paroles ».
   */
  useEffect(() => {
    if (!started || finished || lineIndex !== null || !player) return;
    const i = activeLineIndex(lines, currentTime);
    if (i < 0 || handled.current.has(i)) return;
    openLine(i);
  }, [started, finished, lineIndex, currentTime, lines, player, openLine]);

  /** La ligne en cours de travail reste visible. */
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [lineIndex]);

  const nextLine = () => {
    if (lineIndex === null) return;
    handled.current.add(lineIndex);
    setLineIndex(null);
    setChecked(false);
    setGiven([]);
    // On reprend la vidéo juste après la phrase travaillée, comme un karaoké.
    const span = karaoke[lineIndex]?.span;
    if (player && span) {
      player.seek(Math.min(span[1], span[0] + 0.4));
      player.play();
    } else if (!player) {
      // Sans vidéo : on avance simplement à la ligne suivante non traitée.
      const following = karaoke.findIndex((_line, i) => !handled.current.has(i) && i > lineIndex);
      if (following >= 0) openLine(following);
    }
    const remaining = karaoke.some((_, i) => !handled.current.has(i));
    if (!remaining) setFinished(true);
  };

  const check = () => {
    if (!current) return;
    const solved = current.answers.every((a, i) => checkBlank(a, given[i] ?? ''));
    setChecked(true);
    setOk(solved);
    if (solved) {
      setScore((s) => scoreHit(s, current.answers.length));
    } else {
      setScore((s) => scoreFail(s));
      onFail();
    }
  };

  /** Réécouter la phrase : gratuit pour l'oreille, payant pour le score (esprit LingoClip). */
  const replay = () => {
    if (!current) return;
    setScore((s) => scoreReplay(s));
    speak(current.full, { rate: 0.8 });
  };

  const restart = () => {
    handled.current = new Set();
    setLineIndex(null);
    setGiven([]);
    setChecked(false);
    setOk(false);
    setScore(initialKaraokeScore());
    setFinished(false);
  };

  const def = difficultyDef(difficulty);

  // ---- Écran de fin --------------------------------------------------------
  if (finished) {
    const acc = accuracy(score);
    const isRecord = score.score > best;
    return (
      <div className="card space-y-3 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <Trophy size={28} />
        </span>
        <h2 className="text-xl font-extrabold text-stone-900">{score.score} points</h2>
        <p className="text-sm text-stone-500">
          {score.hits} ligne{score.hits > 1 ? 's' : ''} réussie{score.hits > 1 ? 's' : ''} ·{' '}
          {score.fails} erreur{score.fails > 1 ? 's' : ''} · {Math.round(acc * 100)} % de réussite
          {score.replays > 0 && ` · ${score.replays} écoute${score.replays > 1 ? 's' : ''} en plus`}
        </p>
        {isRecord && (
          <p className="text-sm font-bold text-success-700">🎉 Nouveau record personnel !</p>
        )}
        <div className="flex gap-2">
          <button type="button" className="btn-outline flex-1 !py-2 text-xs" onClick={restart}>
            <RotateCcw size={14} /> Rejouer
          </button>
          <button
            type="button"
            className="btn-primary flex-1 !py-2 text-xs"
            onClick={() => onDone({ ...score, accuracy: acc })}
          >
            Terminer <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  // ---- Écran de démarrage --------------------------------------------------
  if (!started) {
    return (
      <div className="card space-y-3">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-brand-700">
          <Music2 size={14} /> Karaoké synchronisé
        </p>
        <p className="text-sm text-stone-600">
          La vidéo joue et <strong>s’arrête toute seule</strong> sur chaque ligne : retrouve les mots
          manquants, puis la chanson continue. Tu choisis ta difficulté, tu peux la changer à tout
          moment.
        </p>
        <DifficultyPicker value={difficulty} onChange={onDifficulty} />
        <button
          type="button"
          className="btn-primary w-full"
          onClick={() => {
            setStarted(true);
            // Sans vidéo, on ouvre la première ligne tout de suite.
            if (!player) openLine(0);
          }}
        >
          <Play size={16} /> Lancer le karaoké
        </button>
        {!player && (
          <p className="text-xs text-amber-300">
            Vidéo indisponible (hors-ligne ?) — le karaoké continue avec la voix du téléphone :
            écoute la ligne, puis retrouve les mots.
          </p>
        )}
      </div>
    );
  }

  // ---- Session en cours ----------------------------------------------------
  const active = activeLineIndex(lines, currentTime);

  return (
    <div className="space-y-3">
      {/* Barre de session : score, record, difficulté */}
      <div className="card !p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
            Karaoké · {score.hits}/{karaoke.length}
          </p>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="tabular-nums text-stone-900">{score.score} pts</span>
            {best > 0 && <span className="text-stone-400">record {best}</span>}
            {score.fails > 0 && <span className="text-red-500">✕{score.fails}</span>}
          </div>
        </div>
        <div className="mt-2">
          <DifficultyPicker value={difficulty} onChange={onDifficulty} compact />
        </div>
      </div>

      {/* Bande de paroles synchronisée (mot à mot) */}
      <div className="card !p-3">
        <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
          {karaoke.map((k, i) => {
            const isActive = i === active && lineIndex === null;
            const isWorked = lineIndex === i;
            const isDone = handled.current.has(i);
            const wordIndex = isActive ? activeWordIndex(k.tokens, currentTime, k.span) : -1;
            return (
              <div
                key={`${k.full}-${i}`}
                ref={isWorked ? activeRef : undefined}
                className={`rounded-lg p-1.5 text-sm leading-snug transition ${
                  isWorked
                    ? 'bg-brand-50 ring-1 ring-brand-300'
                    : isDone
                      ? 'opacity-45'
                      : isActive
                        ? 'bg-brand-50/60'
                        : ''
                }`}
              >
                <span className="mr-2 text-xs tabular-nums text-stone-300">
                  {formatClock(k.line.at)}
                </span>
                {k.tokens.map((token, ti) => {
                  const isBlank = isWorked && k.blanks.includes(ti);
                  const sung = isActive && ti <= wordIndex && !token.space;
                  return (
                    <span
                      key={`${token.text}-${ti}`}
                      className={
                        isBlank
                          ? 'rounded bg-amber-200 px-0.5 font-bold text-amber-300'
                          : sung
                            ? 'font-extrabold text-brand-700'
                            : isActive
                              ? 'font-semibold text-stone-700'
                              : 'text-stone-600'
                      }
                    >
                      {/* Un mot masqué est VRAIMENT masqué dans la bande : sinon
                          l'apprenant lirait la réponse au lieu de l'écouter. */}
                      {isBlank ? '____' : token.text}
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Ligne à compléter */}
      {current ? (
        <div className="card space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
                {def.mode === 'translate' ? 'Traduis en anglais' : 'Complète la ligne'}
              </p>
              <p className="text-sm font-semibold text-stone-900">
                {def.mode === 'translate' ? current.fr : current.full}
              </p>
              <p className="text-xs text-stone-400">
                {formatClock(current.line.at)} · {current.answers.length} mot
                {current.answers.length > 1 ? 's' : ''} à retrouver
              </p>
            </div>
            <button
              type="button"
              className="btn-outline shrink-0 !p-2"
              onClick={replay}
              aria-label="Réécouter la ligne (coûte 2 points)"
              title="Réécouter la ligne (−2 pts)"
            >
              <Volume2 size={16} />
            </button>
          </div>

          {/* Choix multiple (palier débutant) */}
          {def.mode === 'choice' && !checked ? (
            <div className="grid gap-2">
              {blankChoices(
                current,
                0,
                words,
                blankSeed(song.id, current.lineIndex, difficulty),
              ).map((option) => (
                <button
                  key={option}
                  type="button"
                  className="btn-outline !justify-start !py-3 text-left"
                  onClick={() => {
                    setGiven([option]);
                    setChecked(true);
                    const solved = checkBlank(current.answers[0], option);
                    setOk(solved);
                    if (solved) setScore((s) => scoreHit(s, current.answers.length));
                    else {
                      setScore((s) => scoreFail(s));
                      onFail();
                    }
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          ) : (
            <div className="grid gap-2">
              {current.answers.map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-xs font-bold text-stone-300">{i + 1}</span>
                  <input
                    type="text"
                    value={given[i] ?? ''}
                    disabled={checked}
                    onChange={(e) => {
                      const copy = [...given];
                      copy[i] = e.target.value;
                      setGiven(copy);
                    }}
                    placeholder={def.mode === 'translate' ? 'Mot anglais…' : 'Mot manquant…'}
                    className="min-w-0 flex-1 rounded-xl border-2 border-sand-200 bg-sand-50 px-3 py-2 text-sm font-medium text-stone-900 outline-none focus:border-brand-500 disabled:bg-sand-50"
                  />
                </div>
              ))}
              {!checked && (
                <button
                  type="button"
                  className="btn-primary w-full"
                  disabled={given.every((g) => !g.trim())}
                  onClick={check}
                >
                  Vérifier
                </button>
              )}
            </div>
          )}

          {/* Correction locale (normalisation §6.2) */}
          {checked && (
            <div
              className={`rounded-xl p-3 text-sm ${
                ok ? 'bg-success-50 text-success-700' : 'bg-red-950/40 text-red-300'
              }`}
            >
              <p className="flex items-center gap-1.5 font-bold">
                {ok ? <CheckCircle2 size={16} /> : <X size={16} />}
                {ok ? 'Exact !' : `La réponse : ${current.answers.join(' · ')}`}
              </p>
              <p className="mt-1 text-xs opacity-80">{current.fr}</p>
              <button type="button" className="btn-primary mt-3 w-full" onClick={nextLine}>
                {handled.current.size + 1 >= karaoke.length ? 'Voir mon score' : 'La chanson continue'}
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="card flex items-center gap-2 text-sm text-stone-500">
          <Pause size={16} className="shrink-0 text-brand-600" />
          <span className="flex-1">
            La chanson joue… elle s’arrêtera sur la prochaine ligne à compléter.
          </span>
          {!player && (
            <button
              type="button"
              className="btn-outline shrink-0 !py-1 text-xs"
              onClick={() => {
                const i = karaoke.findIndex((_, idx) => !handled.current.has(idx));
                if (i >= 0) openLine(i);
                else setFinished(true);
              }}
            >
              Suivant
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Choix du palier de difficulté (l'utilisateur décide, à tout moment). */
function DifficultyPicker({
  value,
  onChange,
  compact = false,
}: {
  value: SongDifficulty;
  onChange: (d: SongDifficulty) => void;
  compact?: boolean;
}) {
  const def = difficultyDef(value);
  return (
    <div className="space-y-1">
      {!compact && (
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400">
          Ma difficulté
        </p>
      )}
      <div className="flex flex-wrap gap-1.5">
        {SONG_DIFFICULTIES.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => onChange(d.id)}
            aria-pressed={value === d.id}
            title={d.hint}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              value === d.id ? 'bg-brand-700 text-white' : 'bg-sand-100 text-stone-600'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-stone-400">{def.hint}</p>
    </div>
  );
}
