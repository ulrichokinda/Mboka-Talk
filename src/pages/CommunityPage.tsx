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
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Trophy,
  Users,
  WifiOff,
  X,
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
  weekKey,
  type CommunityPost,
  type CommunityState,
  type CountryRow,
} from '../lib/community';
import {
  answerItem,
  attemptFor,
  attemptScore,
  boardWithMine,
  challengeEntryFor,
  daysLeft,
  emptyContest,
  isFinished,
  itemVerdict,
  itemsForAttempt,
  loadContest,
  newAttempt,
  saveContest,
  withAttempt,
  CONTEST_SIZE,
  type ContestLevel,
  type ContestState,
} from '../lib/weeklyContest';
import { contestLevelLabel } from '../lib/contestQuiz';
import { communityPhraseOfDay, hasAnsweredDaily } from '../lib/communityDaily';
import { APP_SHARE_URL, duelMessage, whatsappShareUrl } from '../lib/referrals';
import { learnerLevel } from '../lib/learnerLevel';
import {
  fetchChallenge,
  fetchRemoteCommunitySwitch,
  isCommunitySyncReady,
  publishChallengeEntry,
  publishSalon,
  subscribeSalon,
} from '../lib/communitySync';
import {
  flushCommunityOutbox,
  loadCommunityOutbox,
  pendingCommunityLabel,
  queueChallenge,
  queueSalon,
  saveCommunityOutbox,
  type CommunityOutbox,
} from '../lib/communityOutbox';
import {
  addReport,
  emptyModeration,
  isCommunityEnabled,
  isPseudoMuted,
  loadModerationState,
  saveModerationState,
  type ModerationState,
} from '../lib/moderation';
import { isFirebaseConfigured } from '../lib/firebase';
import { useMboka } from '../lib/store';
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
  const store = useMboka();
  const [hub, setHub] = useState<CommunityState | null>(null);
  const [tab, setTab] = useState<Tab>('salon');
  const [salonId, setSalonId] = useState(SALONS[0].id);
  const [sync, setSync] = useState<SyncState>('checking');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [dailyTarget, setDailyTarget] = useState(false);
  const [corrTarget, setCorrTarget] = useState<string | null>(null);
  const [corrDraft, setCorrDraft] = useState('');
  const [corrReason, setCorrReason] = useState<string>(CORRECTION_REASONS[0].id);
  const [pseudo, setPseudo] = useState('');
  const [country, setCountry] = useState('CG');
  const [rulesOk, setRulesOk] = useState(false);
  const [mod, setMod] = useState<ModerationState>(emptyModeration());
  const [remoteEnabled, setRemoteEnabled] = useState<boolean | null>(null);
  const [outbox, setOutbox] = useState<CommunityOutbox>([]);
  const outboxRef = useRef<CommunityOutbox>([]);
  const [board, setBoard] = useState<CountryRow[] | null>(null);
  const [boardBusy, setBoardBusy] = useState(false);
  const [contest, setContest] = useState<ContestState | null>(null);
  /** Question dont la correction est affichée (le temps de lire l'explication). */
  const [reviewIndex, setReviewIndex] = useState<number | null>(null);
  /** Mots choisis pour construire la phrase en cours (indices des mots). */
  const [built, setBuilt] = useState<number[]>([]);

  // Miroirs pour les écouteurs et les rappels asynchrones (ils ne doivent pas
  // lire un état figé au moment où ils ont été posés).
  const hubRef = useRef<CommunityState | null>(null);
  const syncReadyRef = useRef(false);

  const profile = hub?.profile ?? null;
  const syncReady = sync === 'ready';
  syncReadyRef.current = syncReady;

  const salon = salonById(salonId) ?? SALONS[0];
  const communityOn = isCommunityEnabled(mod, remoteEnabled);

  // --- Concours de la semaine -------------------------------------------------
  // Le tirage dépend de la semaine ET du niveau de l'apprenant (placement +
  // avancement du parcours et de la grammaire) : deux téléphones du même niveau
  // voient les mêmes 10 questions sans qu'un serveur ait à les distribuer.
  const week = weekKey();
  const currentLevel: ContestLevel = learnerLevel(store.progress);
  const attempt = contest ? attemptFor(contest, week) : null;
  // Niveau figé au démarrage du passage : s'il monte en cours de semaine,
  // les questions et le score du passage en cours ne changent pas.
  const level: ContestLevel = attempt?.level ?? currentLevel;
  const items = itemsForAttempt(attempt, week, currentLevel);
  const attemptDone = attempt ? isFinished(attempt, items) : false;
  const contestScore = attempt ? attemptScore(attempt, items) : 0;
  const firstUnanswered = attempt
    ? items.findIndex((item) => attempt.answers[item.id] === undefined)
    : -1;
  const shownIndex = reviewIndex ?? (firstUnanswered >= 0 ? firstUnanswered : items.length - 1);
  const shownItem = items[shownIndex];

  // Nouvelle question → la zone de construction repart vide.
  useEffect(() => {
    setBuilt([]);
  }, [shownItem?.id]);
  const weekLabel = new Date(`${week}T12:00:00`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
  });

  const apply = useCallback((next: CommunityState) => {
    hubRef.current = next;
    setHub(next);
    void saveCommunityState(next);
  }, []);

  // Écritures vers le serveur : une écriture qui ne passe pas part en file
  // locale et repartira seule (hors-ligne, réseau lent, Worker indisponible).
  const rememberOutbox = (next: CommunityOutbox) => {
    outboxRef.current = next;
    setOutbox(next);
    void saveCommunityOutbox(next);
  };
  const sendSalon = async (
    targetSalonId: string,
    payload: { posts?: CommunityPost[]; accepted?: string[] },
  ): Promise<void> => {
    const ok = await publishSalon(targetSalonId, payload);
    if (!ok) rememberOutbox(queueSalon(outboxRef.current, targetSalonId, payload, new Date().toISOString()));
  };
  const sendChallenge = async (entry: Parameters<typeof publishChallengeEntry>[0]): Promise<void> => {
    const ok = await publishChallengeEntry(entry);
    if (!ok) rememberOutbox(queueChallenge(outboxRef.current, entry, new Date().toISOString()));
  };

  // 1. État local + disponibilité de la synchronisation.
  useEffect(() => {
    let alive = true;
    void (async () => {
      const saved = await loadCommunityState();
      if (!alive) return;
      hubRef.current = saved;
      setHub(saved);
      const savedOutbox = await loadCommunityOutbox();
      if (!alive) return;
      outboxRef.current = savedOutbox;
      setOutbox(savedOutbox);
      setPseudo(saved.profile?.pseudo ?? '');
      setCountry(saved.profile?.country ?? 'CG');
      const savedContest = await loadContest();
      if (!alive) return;
      setContest(savedContest);
      const ready = await isCommunitySyncReady();
      if (!alive) return;
      setSync(ready ? 'ready' : isFirebaseConfigured() ? 'offline' : 'unconfigured');
    })();
    void (async () => {
      const saved = await loadModerationState();
      if (alive) setMod(saved);
      const remote = await fetchRemoteCommunitySwitch();
      if (alive) setRemoteEnabled(remote);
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
    void sendSalon(salonId, { posts, accepted });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncReady, salonId]);

  // 3 bis. File hors-ligne : dès que le réseau répond, on renvoie tout — au
  // montage, au retour de la connexion, et quand la file change.
  useEffect(() => {
    if (!syncReady || outbox.length === 0) return;
    let alive = true;
    const flush = async () => {
      const result = await flushCommunityOutbox(
        outboxRef.current,
        (entry) => {
          if (entry.kind === 'salon' && entry.salonId) {
            return publishSalon(entry.salonId, { posts: entry.posts, accepted: entry.accepted });
          }
          if (entry.challenge) return publishChallengeEntry(entry.challenge);
          return Promise.resolve(true);
        },
        new Date().toISOString(),
      );
      if (!alive) return;
      outboxRef.current = result.outbox;
      setOutbox(result.outbox);
      void saveCommunityOutbox(result.outbox);
    };
    void flush();
    window.addEventListener('online', flush);
    return () => {
      alive = false;
      window.removeEventListener('online', flush);
    };
  }, [syncReady, outbox.length]);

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

  // 5. Concours : le score part UNE fois, quand les 10 questions sont répondues.
  //    Pas de score partiel dans le tableau des pays.
  useEffect(() => {
    if (tab !== 'defis' || !profile || !attempt?.finishedAt) return;
    if (!syncReadyRef.current) return;
    void sendChallenge(challengeEntryFor(attempt, profile, items));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, profile, attempt, items]);

  // 6. Tableau des pays : moyenne sur 10, triée par progression.
  useEffect(() => {
    if (tab !== 'defis' || !profile) return;
    // Pendant le passage, le tableau attend : la question d'abord.
    if (attempt && !attemptDone) return;
    let alive = true;
    setBoardBusy(true);
    void (async () => {
      const before = previousWeekKey(week);
      const [current, previous] = await Promise.all([
        fetchChallenge(week),
        fetchChallenge(before),
      ]);
      if (!alive) return;
      const previousAttempt = contest ? attemptFor(contest, before) : null;
      // Sans passage terminé, on n'affiche pas « 0/10 » à sa place : on montre
      // seulement les scores réellement publiés.
      const mine = attempt ? challengeEntryFor(attempt, profile, items) : null;
      const mineBefore = previousAttempt
        ? challengeEntryFor(previousAttempt, profile, itemsForAttempt(previousAttempt, before, currentLevel))
        : null;
      setBoard(mine ? boardWithMine(current, previous, mine, mineBefore) : countryBoard(current, previous));
      setBoardBusy(false);
    })();
    return () => {
      alive = false;
    };
  }, [tab, profile, week, attemptDone, attempt, contest, items, currentLevel]);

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
            faire corriger, des corrections bornées à 5 mots, et un concours par pays.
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
    setDailyTarget(false);
    setError(null);
    setNotice('Phrase publiée. Un pair peut maintenant la corriger.');
    void sendSalon(salonId, { posts: [result.post] });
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
    void sendSalon(salonId, { posts: [result.post] });
  };

  const accept = (correctionId: string) => {
    const next = acceptCorrection(hub, correctionId, profile.id);
    apply(next);
    setNotice('Correction acceptée : elle compte pour la réputation de son auteur.');
    void sendSalon(salonId, { accepted: [correctionId] });
  };

  const thanks = (postId: string) => {
    apply(thankPost(hub, postId, profile.id));
  };

  const report = (postId: string) => {
    if (!window.confirm('Signaler ce contenu et le masquer pour toi ?')) return;
    apply(reportPost(hub, postId));
    const target = hub.posts.find((p) => p.id === postId);
    if (target) {
      const nextMod = addReport(mod, target);
      setMod(nextMod);
      void saveModerationState(nextMod);
    }
    setNotice('Contenu masqué. Un seul modérateur examine les signalements.');
  };

  // --- Concours --------------------------------------------------------------
  const startContest = () => {
    const next = withAttempt(
      contest ?? emptyContest(),
      newAttempt(week, new Date(), learnerLevel(store.progress)),
    );
    setContest(next);
    setReviewIndex(null);
    setError(null);
    void saveContest(next);
  };

  const choose = (choice: string) => {
    if (!attempt) return;
    const updated = answerItem(attempt, items, shownItem.id, choice);
    const next = withAttempt(contest ?? emptyContest(), updated);
    setContest(next);
    // On garde la question affichée le temps de lire l'explication : le score
    // est immédiat, mais on n'enchaîne pas sans avoir compris.
    setReviewIndex(shownIndex);
    void saveContest(next);
  };

  // ---------------------------------------------------------------------------
  // Affichage
  // ---------------------------------------------------------------------------
  const topLevel = hub.posts
    .filter(
      (p) =>
        p.salonId === salonId &&
        !p.replyTo &&
        (!p.hidden || p.authorId === profile.id) &&
        !isPseudoMuted(mod, p.pseudo),
    )
    .slice()
    .sort((a, b) => b.at.localeCompare(a.at));

  const correctionsOf = (postId: string) =>
    hub.posts
      .filter(
        (p) =>
          p.replyTo === postId &&
          (!p.hidden || p.authorId === profile.id) &&
          !isPseudoMuted(mod, p.pseudo),
      )
      .sort((a, b) => a.at.localeCompare(b.at));

  const left = MAX_DAILY_POSTS - postsToday(hub, profile.id);
  const corrLeft = MAX_DAILY_CORRECTIONS - correctionsToday(hub, profile.id);
  const dailyPhrase = communityPhraseOfDay();
  const dailyDone = dailyPhrase
    ? hasAnsweredDaily(hub.posts, profile.id, dailyPhrase)
    : false;
  const outPending = pendingCommunityLabel(outbox);

  if (!communityOn) {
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
        <div className="card space-y-2 !p-4 text-center">
          <ShieldCheck size={26} className="mx-auto text-brand-700" />
          <p className="text-sm font-bold text-stone-900">Communauté en pause</p>
          <p className="text-xs leading-relaxed text-stone-500">
            Le modérateur a suspendu les échanges pour un moment. Ta progression, tes leçons et
            tes révisions restent disponibles hors-ligne.
          </p>
          <Link to="/" className="btn-primary mt-1 w-full">
            Retour à l’accueil
          </Link>
        </div>
      </div>
    );
  }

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
        {tabButton('defis', 'Concours', Trophy)}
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
            {outPending ? ` ${outPending}.` : ''}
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

          {dailyPhrase && (
            <div className="card !bg-emerald-950/30 !p-4 !ring-emerald-800/60">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-200">
                <Sparkles size={14} /> Phrase du jour
              </p>
              <p className="mt-1 text-sm leading-relaxed text-stone-700">
                Traduis en anglais : « {dailyPhrase.fr} »
              </p>
              {dailyDone ? (
                <p className="mt-2 rounded-xl bg-sand-100 px-2.5 py-2 text-[11px] leading-relaxed text-stone-600">
                  <span className="font-semibold text-emerald-300">Bien joué.</span> Proposition :{' '}
                  <span className="font-mono">{dailyPhrase.model}</span>
                  {dailyPhrase.pitfall ? ` — ${dailyPhrase.pitfall.note}` : ''}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => setDailyTarget(true)}
                  className="mt-2 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-[11px] font-bold text-white"
                >
                  Répondre à cette phrase
                </button>
              )}
              <p className="mt-1.5 text-[11px] text-stone-500">
                La même phrase pour tout le monde, chaque jour. Un pair la corrige.
              </p>
            </div>
          )}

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
                placeholder={
                  dailyTarget && dailyPhrase
                    ? `Traduis en anglais : « ${dailyPhrase.fr} »`
                    : 'Écris une phrase courte, puis attends la correction d’un pair.'
                }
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

          <Link
            to="/corriger"
            className="card flex items-center justify-between !p-3.5"
          >
            <span>
              <span className="block text-sm font-semibold text-stone-900">
                Corriger pour apprendre
              </span>
              <span className="block text-[11px] text-stone-500">
                5 phrases fautives anonymes à corriger — rien n’est publié.
              </span>
            </span>
            <PenLine size={15} className="shrink-0 text-brand-700" />
          </Link>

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
              <Trophy size={16} className="text-brand-700" /> Concours de la semaine
            </p>
            <p className="text-xs leading-relaxed text-stone-500">
              Dix questions adaptées à ton niveau ({contestLevelLabel(level)}) : comprendre, puis
              construire des phrases, de la plus simple à la plus difficile. Tu vois ton score
              tout de suite, et un seul passage est possible.
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-stone-500">
              <span className="flex items-center gap-1">
                <Globe2 size={12} /> {countryName(profile.country)}
              </span>
              <span>·</span>
              <span>semaine du {weekLabel}</span>
              <span>·</span>
              <span>
                {daysLeft() === 0
                  ? 'dernier jour'
                  : `${daysLeft()} jour${daysLeft() > 1 ? 's' : ''} restant${daysLeft() > 1 ? 's' : ''}`}
              </span>
            </div>
          </div>

          {!attempt && (
            <div className="card space-y-3 !p-4">
              <p className="text-sm font-semibold text-stone-900">Comment ça marche</p>
              <ul className="space-y-1 text-[11px] leading-relaxed text-stone-500">
                <li>
                  · 10 questions adaptées à ton niveau ({contestLevelLabel(level)}), posées de la
                  plus facile à la plus difficile : QCM, puis phrases à reconstruire.
                </li>
                <li>· Score immédiat après chaque question, avec l’explication.</li>
                <li>
                  · Les apprenants du même niveau ont les mêmes questions cette semaine.
                </li>
                <li>· Un seul passage : ta première réponse compte.</li>
                <li>
                  · Le score de ton pays est la moyenne des participants — aucun nom, aucun
                  classement individuel.
                </li>
              </ul>
              <button
                type="button"
                onClick={startContest}
                className="btn-primary w-full !py-2.5 text-sm"
              >
                <Play size={16} /> Commencer les {CONTEST_SIZE} questions
              </button>
            </div>
          )}

          {attempt && shownItem && (reviewIndex !== null || !attemptDone) && (
            <div className="card space-y-3 !p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  Question {shownIndex + 1} / {CONTEST_SIZE}
                </p>
                <p className="text-[11px] font-bold text-brand-800">
                  Bonnes réponses : {contestScore} / {CONTEST_SIZE}
                </p>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
                <div
                  className="h-full rounded-full bg-brand-600 transition-all"
                  style={{ width: `${Math.round((shownIndex / CONTEST_SIZE) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] uppercase tracking-wide text-stone-400">
                {shownItem.source}
              </p>
              <p className="text-base font-semibold leading-relaxed text-stone-900">
                {shownItem.prompt}
              </p>
              {shownItem.kind === 'build' && shownItem.words ? (
                <div className="space-y-3">
                  <div className="flex min-h-12 flex-wrap gap-2 rounded-xl border border-dashed border-sand-300 bg-sand-50 p-2">
                    {built.length === 0 && (
                      <span className="px-1 py-1 text-xs text-stone-400">
                        Touche les mots dans le bon ordre.
                      </span>
                    )}
                    {built.map((wordIndex, pos) => (
                      <button
                        key={`${wordIndex}-${pos}`}
                        type="button"
                        disabled={attempt.answers[shownItem.id] !== undefined}
                        onClick={() => setBuilt((b) => b.filter((_, i) => i !== pos))}
                        className="rounded-lg bg-brand-700 px-2.5 py-1.5 text-sm font-semibold text-white"
                      >
                        {shownItem.words![wordIndex]}
                      </button>
                    ))}
                  </div>
                  {attempt.answers[shownItem.id] === undefined && (
                    <>
                      <div className="flex flex-wrap gap-2">
                        {shownItem.words.map((word, i) => {
                          const used = built.includes(i);
                          return (
                            <button
                              key={`${word}-${i}`}
                              type="button"
                              disabled={used}
                              onClick={() => setBuilt((b) => [...b, i])}
                              className={`rounded-lg px-2.5 py-1.5 text-sm font-semibold ring-1 transition ${
                                used
                                  ? 'bg-sand-100 text-stone-300 ring-sand-200'
                                  : 'bg-sand-50 text-stone-800 ring-sand-200 active:bg-sand-200'
                              }`}
                            >
                              {word}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="btn-outline !py-2 text-xs"
                          disabled={built.length === 0}
                          onClick={() => setBuilt([])}
                        >
                          <RotateCcw size={14} /> Effacer
                        </button>
                        <button
                          type="button"
                          className="btn-primary flex-1 !py-2 text-xs"
                          disabled={built.length !== shownItem.words.length}
                          onClick={() =>
                            choose(built.map((i) => shownItem.words![i]).join(' '))
                          }
                        >
                          Valider
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {(shownItem.options ?? []).map((option) => {
                    const given = attempt.answers[shownItem.id];
                    const answered = given !== undefined;
                    const isRight = option === shownItem.answer;
                    const isGiven = given === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={answered}
                        onClick={() => choose(option)}
                        className={`w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium ring-1 transition ${
                          !answered
                            ? 'bg-sand-100 text-stone-800 ring-sand-200 active:bg-sand-200'
                            : isRight
                              ? 'bg-emerald-700 text-white ring-emerald-500'
                              : isGiven
                                ? 'bg-red-900/70 text-red-100 ring-red-700'
                                : 'bg-sand-100 text-stone-400 ring-sand-200'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              )}
              {attempt.answers[shownItem.id] !== undefined && (
                <div className="space-y-1.5">
                  <p
                    className={`flex items-center gap-1.5 text-xs font-bold ${
                      itemVerdict(attempt, shownItem) === 'correct'
                        ? 'text-emerald-300'
                        : 'text-red-300'
                    }`}
                  >
                    {itemVerdict(attempt, shownItem) === 'correct' ? (
                      <Check size={13} />
                    ) : (
                      <X size={13} />
                    )}
                    {itemVerdict(attempt, shownItem) === 'correct'
                      ? 'Bonne réponse'
                      : `Réponse incorrecte — c’était « ${shownItem.answer} »`}
                  </p>
                  <p className="whitespace-pre-line text-[11px] leading-relaxed text-stone-500">
                    {shownItem.explain}
                  </p>
                  <button
                    type="button"
                    onClick={() => setReviewIndex(null)}
                    className="btn-outline w-full !py-2 text-xs"
                  >
                    {shownIndex + 1 >= CONTEST_SIZE ? 'Voir mon score' : 'Question suivante'}
                  </button>
                </div>
              )}
            </div>
          )}

          {attempt && attemptDone && reviewIndex === null && (
            <div className="card space-y-2 !p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <Award size={16} className="text-brand-700" /> Ton score
              </p>
              <p className="text-4xl font-extrabold text-brand-800">
                {contestScore}
                <span className="ml-1 text-base font-semibold text-stone-400">
                  / {CONTEST_SIZE}
                </span>
              </p>
              <p className="text-[11px] leading-relaxed text-stone-500">
                Score enregistré pour {countryName(profile.country)}. Un seul passage par semaine —
                rendez-vous lundi.
              </p>
              <button
                type="button"
                onClick={() =>
                  window.open(
                    whatsappShareUrl(duelMessage(contestScore, CONTEST_SIZE, APP_SHARE_URL)),
                    '_blank',
                    'noopener',
                  )
                }
                className="btn-primary w-full !py-2.5 text-xs"
              >
                <Send size={14} /> Défier un ami sur WhatsApp
              </button>
              <p className="text-[11px] leading-snug text-stone-400">
                Ton ami reçoit ton score et le lien : il refait le concours de la semaine et essaie
                de te battre.
              </p>
              <ul className="space-y-1 pt-1">
                {items.map((item, i) => {
                  const ok = attempt.answers[item.id] === item.answer;
                  return (
                    <li
                      key={item.id}
                      className="flex items-start gap-1.5 text-[11px] leading-relaxed"
                    >
                      <span
                        className={`mt-0.5 shrink-0 font-bold ${ok ? 'text-emerald-400' : 'text-red-400'}`}
                      >
                        {ok ? <Check size={12} /> : <X size={12} />}
                      </span>
                      <span className="min-w-0 text-stone-500">
                        <span className="font-semibold text-stone-700">{i + 1}.</span>{' '}
                        {item.prompt}
                        {!ok && <span className="text-emerald-300"> → {item.answer}</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="card space-y-2 !p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
              <Award size={16} className="text-brand-700" /> Les pays
            </p>
            <p className="text-[11px] leading-relaxed text-stone-500">
              Moyenne des scores sur 10, jamais un total (sinon le pays le plus nombreux gagne
              toujours), et tri par progression : un petit pays peut passer devant. Aucun nom de
              personne n’apparaît ici.
            </p>

            {attempt && !attemptDone && (
              <p className="text-xs text-stone-400">
                Termine les 10 questions : le tableau s’affiche ensuite.
              </p>
            )}
            {boardBusy && !board && <p className="text-xs text-stone-400">Calcul…</p>}
            {board && board.length === 0 && (
              <p className="text-xs text-stone-400">
                Aucun score publié cette semaine. Sois le premier pour ton pays.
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
                      <span className="text-sm font-bold text-brand-800">
                        {row.average}
                        <span className="text-[10px] font-semibold text-stone-400">/10</span>
                      </span>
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
                <CloudOff size={12} /> Ton score reste sur cet appareil ; les autres pays
                apparaîtront quand la synchronisation sera active.
              </p>
            )}
          </div>

          <div className="card !p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-600">
              <HandHeart size={13} /> Pourquoi un concours, pas une compétition
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-stone-500">
              Dix questions, une fois par semaine : le rendez-vous est identifiable, et il tient en
              une pause. C’est une moyenne et une progression, pas une course — personne n’est
              classé à titre individuel, et aucun commentaire n’est possible sur un pays.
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
