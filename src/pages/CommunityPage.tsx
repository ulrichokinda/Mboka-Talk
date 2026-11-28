// Écran « Communauté » (fiche §13.5, §13.6, §13.16.2 et §13.17.11) : le lieu
// où les apprenants écrivent une phrase, où un pair la corrige, et où chaque
// pays avance ensemble sur un défi hebdomadaire.
//
// Trois onglets, trois besoins distincts :
//   • **Salon**   — une phrase courte, corrigée par les autres (≤ 5 mots changés,
//                   raison choisie dans une liste fermée). Pas de chat libre :
//                   c'est ce qui rend la relecture tenable par une personne.
//   • **Défis**   — un rendez-vous hebdomadaire par pays, calculé sur l'activité
//                   d'apprentissage réelle, agrégé en moyenne (jamais un total)
//                   et trié par progression (pour qu'un petit pays puisse gagner).
//   • **Cercles** — les petits groupes de 2 à 5 (écran existant, inchangé).
//
// Rien ne dépend du réseau : on peut publier, corriger, accepter et voir son
// score hors connexion. Le nuage (Firestore facultatif) ne fait que rapprocher
// les téléphones ; sans lui, tout reste sur l'appareil et l'écran le dit.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Award,
  Check,
  CloudOff,
  Flag,
  Globe2,
  HandHeart,
  Info,
  MessageSquarePlus,
  PenLine,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Trophy,
  Users,
  WifiOff,
} from 'lucide-react';
import {
  COUNTRIES,
  CORRECTION_REASONS,
  MAX_DAILY_CORRECTIONS,
  MAX_DAILY_POSTS,
  MAX_POST_TEXT,
  SALONS,
  acceptCorrection,
  checkPseudo,
  countryBoard,
  countryName,
  correctionFailureMessage,
  correctionsToday,
  createCorrection,
  createPost,
  emptyCommunity,
  loadCommunityState,
  mergePosts,
  newProfile,
  postFailureMessage,
  postsToday,
  previousWeekKey,
  promptOfDay,
  pseudoFaultMessage,
  reasonLabel,
  reportPost,
  saveCommunityState,
  salonById,
  thankPost,
  weekScore,
  type ChallengeEntry,
  type CommunityState,
  type CountryRow,
} from '../lib/community';
import {
  fetchChallenge,
  isCommunitySyncReady,
  publishChallengeEntry,
  publishSalon,
  subscribeSalon,
} from '../lib/communitySync';
import { isFirebaseConfigured } from '../lib/firebase';
import { store, useMboka } from '../lib/store';
import CirclePage from './CirclePage';

type SyncState = 'checking' | 'ready' | 'offline' | 'unconfigured';
type Tab = 'salon' | 'defis' | 'cercles';

const RETRY_MS = 15000;

function shortTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const two = (n: number) => `${n}`.padStart(2, '0');
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) return `${two(date.getHours())}:${two(date.getMinutes())}`;
  return `${date.getDate()}/${date.getMonth() + 1}`;
}

export default function CommunityPage() {
  // Abonnement au store : le score du défi doit suivre l'activité réelle
  // (une leçon terminée dans un autre onglet change le score de la semaine).
  useMboka();
  const [hub, setHub] = useState<CommunityState | null>(null);
  const [tab, setTab] = useState<Tab>('salon');
  const [salonId, setSalonId] = useState(SALONS[0].id);
  const [sync, setSync] = useState<SyncState>('checking');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [corrTarget, setCorrTarget] = useState<string | null>(null);
  const [corrDraft, setCorrDraft] = useState('');
  const [corrReason, setCorrReason] = useState<string>(CORRECTION_REASONS[0].id);
  const [pseudo, setPseudo] = useState('');
  const [country, setCountry] = useState('CG');
  const [rulesOk, setRulesOk] = useState(false);
  const [board, setBoard] = useState<CountryRow[] | null>(null);
  const [boardBusy, setBoardBusy] = useState(false);

  // Miroirs pour les écouteurs et les rappels asynchrones (ils ne doivent pas
  // lire un état figé au moment où ils ont été posés).
  const hubRef = useRef<CommunityState | null>(null);
  const syncReadyRef = useRef(false);

  const profile = hub?.profile ?? null;
  const syncReady = sync === 'ready';
  syncReadyRef.current = syncReady;

  const salon = salonById(salonId) ?? SALONS[0];
  const score = weekScore(store.progress.activity ?? {});

  const apply = useCallback((next: CommunityState) => {
    hubRef.current = next;
    setHub(next);
    void saveCommunityState(next);
  }, []);

  // 1. État local + disponibilité de la synchronisation.
  useEffect(() => {
    let alive = true;
    void (async () => {
      const saved = await loadCommunityState();
      if (!alive) return;
      hubRef.current = saved;
      setHub(saved);
      setPseudo(saved.profile?.pseudo ?? '');
      setCountry(saved.profile?.country ?? 'CG');
      const ready = await isCommunitySyncReady();
      if (!alive) return;
      setSync(ready ? 'ready' : isFirebaseConfigured() ? 'offline' : 'unconfigured');
    })();
    return () => {
      alive = false;
    };
  }, []);

  // 2. Configuré mais injoignable : on réessaie, et on écoute le retour du réseau.
  useEffect(() => {
    if (sync !== 'offline') return;
    let alive = true;
    const retry = async () => {
      const ready = await isCommunitySyncReady();
      if (alive && ready) setSync('ready');
    };
    const onOnline = () => void retry();
    window.addEventListener('online', onOnline);
    const timer = window.setInterval(() => void retry(), RETRY_MS);
    void retry();
    return () => {
      alive = false;
      window.removeEventListener('online', onOnline);
      window.clearInterval(timer);
    };
  }, [sync]);

  // 3. Arrivée sur la synchronisation : on renvoie ce qui a été écrit en local
  //    (arrayUnion rend le renvoi inoffensif, aucun doublon possible).
  useEffect(() => {
    if (!syncReady) return;
    const state = hubRef.current;
    if (!state?.profile) return;
    const posts = state.posts.filter((p) => p.salonId === salonId);
    const accepted = state.posts.filter((p) => p.replyTo && p.accepted).map((p) => p.id);
    void publishSalon(salonId, { posts, accepted });
  }, [syncReady, salonId]);

  // 4. Écoute du salon : on fusionne par identifiant, on ne remplace jamais.
  useEffect(() => {
    if (!syncReady) return;
    let alive = true;
    let stop: (() => void) | null = null;
    void subscribeSalon(salonId, (remote) => {
      if (!alive) return;
      setHub((prev) => {
        if (!prev) return prev;
        const remotePosts = remote.posts.map((p) =>
          remote.accepted.includes(p.id) ? { ...p, accepted: true } : p,
        );
        const next: CommunityState = { ...prev, posts: mergePosts(prev.posts, remotePosts) };
        hubRef.current = next;
        void saveCommunityState(next);
        return next;
      });
    }).then((fn) => {
      if (alive) stop = fn;
      else fn?.();
    });
    return () => {
      alive = false;
      stop?.();
    };
  }, [syncReady, salonId]);

  // 5. Défi : on publie ma contribution et on lit le tableau des pays.
  useEffect(() => {
    if (tab !== 'defis') return;
    if (!profile) return;
    const week = score.start;
    const previous = previousWeekKey(week);
    const now = new Date().toISOString();
    const mine: ChallengeEntry = {
      id: profile.id,
      country: profile.country,
      weekKey: week,
      score: score.score,
      at: now,
    };
    const mineBefore: ChallengeEntry = {
      id: profile.id,
      country: profile.country,
      weekKey: previous,
      score: score.previous,
      at: now,
    };
    let alive = true;
    setBoardBusy(true);
    void (async () => {
      if (syncReadyRef.current) {
        await publishChallengeEntry(mine);
        await publishChallengeEntry(mineBefore);
      }
      const [current, before] = await Promise.all([fetchChallenge(week), fetchChallenge(previous)]);
      if (!alive) return;
      // Ma ligne reste visible même hors connexion : sans elle, le tableau
      // semblerait vide alors que le score est bien calculé sur l'appareil.
      const withMine = [...current.filter((e) => e.id !== profile.id), mine];
      const withMineBefore = [...before.filter((e) => e.id !== profile.id), mineBefore];
      setBoard(countryBoard(withMine, withMineBefore));
      setBoardBusy(false);
    })();
    return () => {
      alive = false;
    };
  }, [tab, profile, score.start, score.score, score.previous]);

  if (!hub) {
    return (
      <div className="space-y-4 p-4 pt-6">
        <p className="text-center text-sm text-stone-400">Chargement…</p>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Création du profil de participation (pseudo + pays, jamais de nom réel)
  // ---------------------------------------------------------------------------
  if (!profile) {
    const submit = (e: React.FormEvent) => {
      e.preventDefault();
      const fault = checkPseudo(pseudo);
      if (fault) {
        setError(pseudoFaultMessage(fault));
        return;
      }
      if (!rulesOk) {
        setError('Coche la règle de la communauté pour participer.');
        return;
      }
      const next: CommunityState = {
        ...(hub ?? emptyCommunity()),
        profile: newProfile({ pseudo, country }),
      };
      apply(next);
      setError(null);
    };

    return (
      <div className="space-y-4 p-4 pt-6">
        <header className="flex items-center gap-3">
          <Link
            to="/"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-100 text-stone-600"
            aria-label="Retour à l’accueil"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-stone-900">Communauté</h1>
            <p className="text-xs text-stone-500">Écrire une phrase, la faire corriger.</p>
          </div>
        </header>

        <form onSubmit={submit} className="card space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-stone-400">
            Avant de participer
          </h2>
          <p className="text-xs leading-relaxed text-stone-500">
            Rien d’obligatoire à l’installation : ces deux informations servent seulement à la
            communauté. Pas de nom réel, pas de numéro, pas de photo, pas de position GPS.
          </p>

          <label className="block text-xs font-semibold text-stone-500">
            Ton pseudo (3 à 20 caractères)
            <input
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              maxLength={20}
              placeholder="Ex. Koutou"
              className="mt-1 w-full rounded-xl border border-sand-200 bg-sand-100 px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-500"
            />
          </label>

          <label className="block text-xs font-semibold text-stone-500">
            Ton pays
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="mt-1 w-full rounded-xl border border-sand-200 bg-sand-100 px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-500"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-start gap-2 rounded-xl bg-sand-100 p-3 text-[11px] leading-relaxed text-stone-600">
            <input
              type="checkbox"
              checked={rulesOk}
              onChange={(e) => setRulesOk(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
            />
            <span>
              Je respecte les autres, je n’écris ni insulte, ni numéro, ni lien, ni contenu sexuel ;
              je corrige sans me moquer et je ne réclame jamais de rencontre.
            </span>
          </label>

          {error && (
            <p className="rounded-xl bg-red-950/50 px-3 py-2 text-xs font-semibold text-red-200">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full !py-2.5 text-sm">
            Entrer dans la communauté <Send size={16} />
          </button>
        </form>

        <div className="card !p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-stone-900">
            <Users size={16} /> Une communauté, pas un réseau social
          </p>
          <p className="mt-1 text-xs leading-relaxed text-stone-500">
            Pas de fil infini, pas de « like », pas de message privé, pas d’annuaire. Une phrase à
            faire corriger, des corrections bornées à 5 mots, et un défi par pays.
          </p>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------
  const publish = (e: React.FormEvent) => {
    e.preventDefault();
    const result = createPost({ state: hub, profile, salonId, text: draft });
    if (!result.ok) {
      setError(postFailureMessage(result.reason));
      return;
    }
    apply({ ...hub, posts: [...hub.posts, result.post] });
    setDraft('');
    setError(null);
    setNotice('Phrase publiée. Un pair peut maintenant la corriger.');
    void publishSalon(salonId, { posts: [result.post] });
  };

  const target = corrTarget ? hub.posts.find((p) => p.id === corrTarget) ?? null : null;

  const submitCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!target) return;
    const result = createCorrection({
      state: hub,
      profile,
      target,
      corrected: corrDraft,
      reason: corrReason,
    });
    if (!result.ok) {
      setError(correctionFailureMessage(result.reason, result.changed));
      return;
    }
    apply({ ...hub, posts: [...hub.posts, result.post] });
    setCorrTarget(null);
    setCorrDraft('');
    setError(null);
    setNotice('Correction envoyée. L’auteur peut l’accepter.');
    void publishSalon(salonId, { posts: [result.post] });
  };

  const accept = (correctionId: string) => {
    const next = acceptCorrection(hub, correctionId, profile.id);
    apply(next);
    setNotice('Correction acceptée : elle compte pour la réputation de son auteur.');
    void publishSalon(salonId, { accepted: [correctionId] });
  };

  const thanks = (postId: string) => {
    apply(thankPost(hub, postId, profile.id));
  };

  const report = (postId: string) => {
    if (!window.confirm('Signaler ce contenu et le masquer pour toi ?')) return;
    apply(reportPost(hub, postId));
    setNotice('Contenu masqué. Un seul modérateur examine les signalements.');
  };

  // ---------------------------------------------------------------------------
  // Affichage
  // ---------------------------------------------------------------------------
  const topLevel = hub.posts
    .filter((p) => p.salonId === salonId && !p.replyTo && (!p.hidden || p.authorId === profile.id))
    .slice()
    .sort((a, b) => b.at.localeCompare(a.at));

  const correctionsOf = (postId: string) =>
    hub.posts
      .filter((p) => p.replyTo === postId && (!p.hidden || p.authorId === profile.id))
      .sort((a, b) => a.at.localeCompare(b.at));

  const left = MAX_DAILY_POSTS - postsToday(hub, profile.id);
  const corrLeft = MAX_DAILY_CORRECTIONS - correctionsToday(hub, profile.id);

  const tabButton = (id: Tab, label: string, Icon: typeof Users) => (
    <button
      key={id}
      type="button"
      onClick={() => setTab(id)}
      className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition ${
        tab === id ? 'bg-brand-700 text-white' : 'bg-sand-100 text-stone-500'
      }`}
    >
      <Icon size={14} /> {label}
    </button>
  );

  return (
    <div className="space-y-4 p-4 pt-6">
      <header className="flex items-center gap-3">
        <Link
          to="/"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-100 text-stone-600"
          aria-label="Retour à l’accueil"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold tracking-tight text-stone-900">Communauté</h1>
          <p className="truncate text-xs text-stone-500">
            {profile.pseudo} · {countryName(profile.country)}
          </p>
        </div>
      </header>

      <div className="flex gap-1.5">
        {tabButton('salon', 'Salon', MessageSquarePlus)}
        {tabButton('defis', 'Défis', Trophy)}
        {tabButton('cercles', 'Cercles', Users)}
      </div>

      {sync === 'unconfigured' && (
        <div className="card !bg-amber-950/40 !p-3 !ring-amber-800/60">
          <p className="flex items-center gap-2 text-xs font-semibold text-amber-200">
            <Info size={14} /> Échange entre téléphones inactif
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
            Sans projet Firebase configuré, la communauté reste sur cet appareil : tu peux tout
            essayer, mais les autres apprenants ne verront pas encore tes phrases. Une seule
            configuration suffit — <span className="font-mono">firebase/README.md</span>.
          </p>
        </div>
      )}

      {sync === 'offline' && (
        <div className="card !bg-amber-950/40 !p-3 !ring-amber-800/60">
          <p className="flex items-center gap-2 text-xs font-semibold text-amber-200">
            <WifiOff size={14} /> Hors connexion
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
            Écris normalement : tes phrases et tes corrections partiront toutes seules dès que le
            réseau revient.
          </p>
        </div>
      )}

      {error && (
        <p className="rounded-xl bg-red-950/50 px-3 py-2 text-xs font-semibold text-red-200">
          {error}
        </p>
      )}
      {notice && !error && (
        <p className="flex items-center gap-1.5 rounded-xl bg-emerald-950/40 px-3 py-2 text-[11px] font-semibold text-emerald-200">
          <Check size={13} /> {notice}
        </p>
      )}

      {/* ---------------------------------------------------------------- SALON */}
      {tab === 'salon' && (
        <>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {SALONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSalonId(s.id);
                  setCorrTarget(null);
                }}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                  salonId === s.id
                    ? 'bg-brand-700 text-white'
                    : 'bg-sand-100 text-stone-600 ring-1 ring-sand-200'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>

          <div className="card !bg-brand-50/70 !p-4 !ring-brand-300/70">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-900">
              <Sparkles size={14} /> Consigne du jour
            </p>
            <p className="mt-1 text-sm leading-relaxed text-stone-700">{promptOfDay(salon.id)}</p>
            <p className="mt-1.5 text-[11px] text-stone-500">{salon.purpose}</p>
          </div>

          {topLevel.length === 0 && (
            <p className="card !p-4 text-center text-xs text-stone-400">
              Personne n’a encore écrit dans ce salon. Commence : une phrase suffit, et elle sera
              corrigée.
            </p>
          )}

          {topLevel.map((post) => {
            const mine = post.authorId === profile.id;
            const corrections = correctionsOf(post.id);
            const myCorrection = corrections.find((c) => c.authorId === profile.id);
            const accepted = corrections.find((c) => c.accepted);
            return (
              <div key={post.id} className="card space-y-2 !p-3.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <p className="font-bold text-brand-800">
                    {post.pseudo}
                    <span className="ml-1.5 font-normal text-stone-400">
                      {countryName(post.country)}
                    </span>
                  </p>
                  <span className="text-stone-400">{shortTime(post.at)}</span>
                </div>

                <p className="whitespace-pre-wrap break-words text-sm text-stone-900">
                  {post.text}
                </p>

                {post.hidden && (
                  <p className="text-[11px] text-amber-300">Masquée après signalement.</p>
                )}
                {accepted && (
                  <p className="flex items-center gap-1.5 rounded-xl bg-emerald-950/40 px-2 py-1.5 text-[11px] font-semibold text-emerald-200">
                    <Check size={12} /> Corrigée par {accepted.pseudo} —{' '}
                    {reasonLabel(accepted.reason)}
                  </p>
                )}

                {corrections.length > 0 && (
                  <ul className="space-y-1.5">
                    {corrections.map((c) => (
                      <li
                        key={c.id}
                        className={`rounded-xl px-2.5 py-2 text-[11px] ring-1 ${
                          c.accepted
                            ? 'bg-emerald-950/30 text-emerald-100 ring-emerald-800/60'
                            : 'bg-sand-100 text-stone-700 ring-sand-200'
                        }`}
                      >
                        <p className="font-mono text-xs leading-relaxed">{c.text}</p>
                        <p className="mt-1 flex flex-wrap items-center gap-1.5 text-stone-400">
                          <PenLine size={11} /> {c.pseudo} · {reasonLabel(c.reason)}
                          {c.accepted ? ' · acceptée' : ''}
                        </p>
                        {mine && !c.accepted && (
                          <button
                            type="button"
                            onClick={() => accept(c.id)}
                            className="mt-1.5 rounded-lg bg-emerald-700 px-2 py-1 text-[10px] font-bold text-white"
                          >
                            Accepter cette correction
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {!mine && !myCorrection && corrLeft > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setCorrTarget(post.id);
                        setCorrDraft(post.text);
                        setCorrReason(CORRECTION_REASONS[0].id);
                        setError(null);
                      }}
                      className="flex items-center gap-1 rounded-lg bg-brand-700 px-2 py-1 text-[11px] font-bold text-white"
                    >
                      <PenLine size={12} /> Corriger
                    </button>
                  )}
                  {!mine && (
                    <button
                      type="button"
                      onClick={() => thanks(post.id)}
                      className="flex items-center gap-1 rounded-lg bg-sand-100 px-2 py-1 text-[11px] font-semibold text-stone-600"
                    >
                      <ThumbsUp size={12} /> Merci
                      {post.thanks && post.thanks.length > 0 ? ` ${post.thanks.length}` : ''}
                    </button>
                  )}
                  {!mine && (
                    <button
                      type="button"
                      onClick={() => report(post.id)}
                      className="flex items-center gap-1 text-[11px] font-semibold text-stone-400"
                    >
                      <Flag size={11} /> Signaler
                    </button>
                  )}
                  {mine && <span className="text-[11px] text-stone-400">Ta phrase</span>}
                </div>

                {corrTarget === post.id && (
                  <form onSubmit={submitCorrection} className="space-y-2 rounded-xl bg-sand-100 p-2.5">
                    <label className="block text-[11px] font-semibold text-stone-500">
                      Ta version corrigée (au plus 5 mots changés)
                      <textarea
                        value={corrDraft}
                        onChange={(e) => setCorrDraft(e.target.value)}
                        rows={2}
                        maxLength={MAX_POST_TEXT}
                        className="mt-1 w-full resize-none rounded-lg border border-sand-200 bg-sand px-2 py-1.5 text-sm text-stone-900 outline-none focus:border-brand-500"
                      />
                    </label>
                    <label className="block text-[11px] font-semibold text-stone-500">
                      Pourquoi ?
                      <select
                        value={corrReason}
                        onChange={(e) => setCorrReason(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-sand-200 bg-sand px-2 py-1.5 text-xs text-stone-900 outline-none focus:border-brand-500"
                      >
                        {CORRECTION_REASONS.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="flex gap-2">
                      <button type="submit" className="btn-primary !py-2 text-xs">
                        Envoyer la correction
                      </button>
                      <button
                        type="button"
                        onClick={() => setCorrTarget(null)}
                        className="text-[11px] font-semibold text-stone-500"
                      >
                        Annuler
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}

          <form onSubmit={publish} className="card space-y-2 !p-3">
            <label className="block text-[11px] font-semibold text-stone-500">
              Ta phrase en anglais ({draft.length}/{MAX_POST_TEXT})
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={2}
                maxLength={MAX_POST_TEXT}
                placeholder="Écris une phrase courte, puis attends la correction d’un pair."
                className="mt-1 w-full resize-none rounded-xl border border-sand-200 bg-sand-100 px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-500"
              />
            </label>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] text-stone-400">
                {left > 0
                  ? `${left} publication${left > 1 ? 's' : ''} restante${left > 1 ? 's' : ''} aujourd’hui`
                  : 'Quota du jour atteint'}
                {' · '}
                {corrLeft} correction{corrLeft > 1 ? 's' : ''} possible{corrLeft > 1 ? 's' : ''}
              </p>
              <button
                type="submit"
                disabled={!draft.trim() || left <= 0}
                className="btn-primary !py-2 text-xs disabled:opacity-40"
              >
                Publier
              </button>
            </div>
          </form>

          <div className="card !p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-600">
              <ShieldCheck size={13} /> Les règles, en clair
            </p>
            <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-stone-500">
              <li>· On écrit court, on corrige sans se moquer.</li>
              <li>· Ni insulte, ni numéro, ni lien, ni adresse, ni contenu sexuel.</li>
              <li>· Un « merci » suffit : pas de note, pas de classement entre nous.</li>
              <li>· Un seul modérateur : les signalements sont traités en 24 h ouvrées.</li>
              <li>· Aucune rencontre n’est organisée ni couverte par l’appli.</li>
            </ul>
          </div>
        </>
      )}

      {/* ---------------------------------------------------------------- DÉFIS */}
      {tab === 'defis' && (
        <>
          <div className="card space-y-2 !p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
              <Trophy size={16} className="text-brand-700" /> Défi de la semaine
            </p>
            <p className="text-xs leading-relaxed text-stone-500">
              Chaque exercice compte (leçon, révision, écoute, correction). Le score de la semaine
              est la somme de ton activité, plafonnée à 30 points par jour — impossible de tout
              faire en une soirée.
            </p>
            <div className="flex items-end justify-between gap-3 pt-1">
              <p className="text-3xl font-extrabold text-brand-800">
                {score.score}
                <span className="ml-1 text-sm font-semibold text-stone-400">/ {score.target}</span>
              </p>
              <p className="text-[11px] text-stone-500">
                {score.daysLeft === 0
                  ? 'Dernier jour de la semaine'
                  : `${score.daysLeft} jour${score.daysLeft > 1 ? 's' : ''} restant${score.daysLeft > 1 ? 's' : ''}`}
              </p>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-sand-100">
              <div
                className="h-full rounded-full bg-brand-600 transition-all"
                style={{ width: `${Math.min(100, Math.round((score.score / score.target) * 100))}%` }}
              />
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-stone-500">
              <Globe2 size={12} /> {countryName(profile.country)} · semaine du{' '}
              {new Date(`${score.start}T12:00:00`).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
              })}
            </p>
          </div>

          <div className="card space-y-2 !p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
              <Award size={16} className="text-brand-700" /> Les pays
            </p>
            <p className="text-[11px] leading-relaxed text-stone-500">
              Moyenne des participants, jamais un total (sinon le pays le plus nombreux gagne
              toujours), et tri par progression : un petit pays peut passer devant. Aucun nom de
              personne n’apparaît ici.
            </p>

            {boardBusy && !board && <p className="text-xs text-stone-400">Calcul…</p>}
            {board && board.length === 0 && (
              <p className="text-xs text-stone-400">
                Aucune contribution pour cette semaine. Fais une révision : ton pays apparaîtra.
              </p>
            )}
            {board && board.length > 0 && (
              <ul className="divide-y divide-sand-200/70">
                {board.map((row) => (
                  <li key={row.country} className="flex items-center justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-stone-900">
                        {countryName(row.country)}
                        {row.country === profile.country ? ' (toi)' : ''}
                      </p>
                      <p className="text-[10px] text-stone-400">
                        {row.participants} participant{row.participants > 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-brand-800">{row.average}</span>
                      <span
                        className={`flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          row.progress > 0
                            ? 'bg-emerald-950/50 text-emerald-200'
                            : row.progress < 0
                              ? 'bg-red-950/50 text-red-200'
                              : 'bg-sand-100 text-stone-500'
                        }`}
                      >
                        {row.progress > 0 ? (
                          <ArrowUpRight size={10} />
                        ) : row.progress < 0 ? (
                          <ArrowDownRight size={10} />
                        ) : null}
                        {row.progress > 0 ? '+' : ''}
                        {row.progress}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {sync !== 'ready' && (
              <p className="flex items-center gap-1.5 rounded-xl bg-amber-950/40 px-2.5 py-2 text-[11px] text-amber-200">
                <CloudOff size={12} /> Ton score est calculé ici ; les autres pays apparaîtront
                quand la synchronisation sera active.
              </p>
            )}
          </div>

          <div className="card !p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-600">
              <HandHeart size={13} /> Pourquoi un défi, pas une compétition
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
              Un rendez-vous hebdomadaire installe l’habitude sans pression quotidienne. C’est une
              moyenne et une progression, pas une course : personne n’est classé à titre individuel,
              et aucun commentaire n’est possible sur un pays.
            </p>
          </div>
        </>
      )}

      {/* -------------------------------------------------------------- CERCLES */}
      {tab === 'cercles' && (
        <div className="-mx-4 -mt-4">
          <CirclePage />
        </div>
      )}
    </div>
  );
}
