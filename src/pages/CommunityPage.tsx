// Écran « Communauté » (fiche §13.17.10, V1) : l'échange entre apprenants se
// fait DANS l'appli, en cercle de 2 à 5 personnes — jamais de fil public, jamais
// de numéro de téléphone, jamais de bot WhatsApp (abandonné : coût Meta).
//
// Le cercle est créé sur l'appareil et partagé par un code à 6 caractères. Si le
// projet Firebase est configuré, les messages voyagent entre les téléphones du
// cercle ; sinon l'écran le dit franchement et tout reste local.
//
// Hors connexion, rien ne se perd : chaque écriture non confirmée entre dans une
// file locale (src/lib/outbox.ts) et repart toute seule dès que le réseau
// revient — écoute de l'événement `online`, nouvel essai toutes les 15 s, et
// nouvel essai au prochain démarrage de l'app.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CloudOff,
  Copy,
  Info,
  LogOut,
  Send,
  ShieldCheck,
  Users,
  WifiOff,
} from 'lucide-react';
import {
  MAX_MEMBERS,
  MAX_MESSAGE,
  appendMessage,
  circleInviteText,
  cleanName,
  createCircle,
  createMessage,
  formatCircleCode,
  isValidCircleCode,
  joinCircle,
  loadCommunity,
  memberCountLabel,
  mergeCircle,
  messageTimeLabel,
  normalizeCircleCode,
  saveCommunity,
  type Circle,
  type CommunityState,
} from '../lib/circle';
import {
  clearEntry,
  flushOutbox,
  loadOutbox,
  pendingCount,
  pendingLabel,
  queueEntry,
  saveOutbox,
  type Outbox,
} from '../lib/outbox';
import { isFirebaseConfigured } from '../lib/firebase';
import { fetchCircle, isCircleSyncReady, publishCircle, subscribeCircle } from '../lib/circleSync';

/** `unconfigured` : aucun projet Firebase → tout reste local. `offline` : projet
 *  configuré mais réseau injoignable → les écritures attendent leur tour. */
type SyncState = 'checking' | 'ready' | 'offline' | 'unconfigured';

const RETRY_MS = 15000;

export default function CommunityPage() {
  const [state, setState] = useState<CommunityState | null>(null);
  const [sync, setSync] = useState<SyncState>('checking');
  const [outbox, setOutbox] = useState<Outbox>([]);
  const [myName, setMyName] = useState('');
  const [circleName, setCircleName] = useState('');
  const [joinName, setJoinName] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const threadRef = useRef<HTMLDivElement | null>(null);

  // Miroirs pour les écouteurs (`online`, minuteur) : ils ne doivent pas lire
  // un état figé au moment où ils ont été posés.
  const stateRef = useRef<CommunityState | null>(null);
  const outboxRef = useRef<Outbox>([]);
  const syncReadyRef = useRef(false);
  const flushingRef = useRef(false);

  const circle = state?.circle ?? null;
  const code = circle?.code ?? null;
  const syncReady = sync === 'ready';
  syncReadyRef.current = syncReady;

  const applyState = useCallback((next: CommunityState) => {
    stateRef.current = next;
    setState(next);
    void saveCommunity(next);
  }, []);

  const setOutboxBoth = useCallback((next: Outbox) => {
    outboxRef.current = next;
    setOutbox(next);
    void saveOutbox(next);
  }, []);

  // 1. Lecture de l'état local, de la file d'attente, de la synchro.
  useEffect(() => {
    let alive = true;
    void (async () => {
      const [saved, queue] = await Promise.all([loadCommunity(), loadOutbox()]);
      if (!alive) return;
      applyState(saved);
      setMyName(saved.myName);
      setOutboxBoth(queue);
      const ready = await isCircleSyncReady();
      if (!alive) return;
      setSync(ready ? 'ready' : isFirebaseConfigured() ? 'offline' : 'unconfigured');
    })();
    return () => {
      alive = false;
    };
  }, [applyState, setOutboxBoth]);

  // 2. Configuré mais injoignable : on réessaie, et on écoute le retour du réseau.
  useEffect(() => {
    if (sync !== 'offline') return;
    let alive = true;
    const retry = async () => {
      const ready = await isCircleSyncReady();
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

  // 3. Écoute du cercle distant : on fusionne, on ne remplace jamais.
  useEffect(() => {
    if (!code || !syncReady) return;
    let alive = true;
    let stop: (() => void) | null = null;
    void subscribeCircle(code, (remote) => {
      if (!alive) return;
      setState((prev) => {
        if (!prev?.circle) return prev;
        const next: CommunityState = { ...prev, circle: mergeCircle(prev.circle, remote) };
        stateRef.current = next;
        void saveCommunity(next);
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
  }, [code, syncReady]);

  // 4. Envoi de la file d'attente : au retour du réseau, au montage, puis
  //    toutes les 15 s tant qu'il reste quelque chose à envoyer.
  const flushPending = useCallback(async () => {
    const list = outboxRef.current;
    if (list.length === 0 || !syncReadyRef.current || flushingRef.current) return;
    flushingRef.current = true;
    try {
      const result = await flushOutbox(
        list,
        async (entry) => {
          const local = stateRef.current?.circle;
          // Cercle quitté entre-temps : l'entrée sera retirée par quitCircle.
          if (!local || local.code !== entry.code) return false;
          return publishCircle(local);
        },
        new Date().toISOString(),
      );
      setOutboxBoth(result.outbox);
      if (result.sent > 0 && result.remaining === 0) setError(null);
    } finally {
      flushingRef.current = false;
    }
  }, [setOutboxBoth]);

  useEffect(() => {
    if (!syncReady || outbox.length === 0) return;
    const onOnline = () => void flushPending();
    window.addEventListener('online', onOnline);
    void flushPending();
    const timer = window.setInterval(() => void flushPending(), RETRY_MS);
    return () => {
      window.removeEventListener('online', onOnline);
      window.clearInterval(timer);
    };
  }, [syncReady, outbox.length, flushPending]);

  // 5. Toujours arriver sur le dernier message.
  const messageCount = circle?.messages.length ?? 0;
  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messageCount]);

  const members = useMemo(() => circle?.members ?? [], [circle]);
  const alone = members.length < 2;
  const waiting = pendingCount(outbox, code ?? undefined);
  const waitingLabel = code ? pendingLabel(outbox, code) : pendingLabel(outbox);

  /**
   * Envoie un cercle vers les autres téléphones. Si ça ne passe pas (hors ligne,
   * réseau lent, droits refusés), l'écriture est mise en file : elle repartira
   * seule, sans que l'apprenant ait à renvoyer son message.
   */
  async function pushCircle(
    target: Circle,
    pending: { messages?: string[]; members?: string[] },
  ): Promise<void> {
    if (!isFirebaseConfigured()) return;
    if (syncReadyRef.current && (await publishCircle(target))) return;
    setOutboxBoth(queueEntry(outboxRef.current, target.code, pending, new Date().toISOString()));
  }

  function commit(
    next: CommunityState,
    pending?: { messages?: string[]; members?: string[] },
  ): void {
    applyState(next);
    if (pending && next.circle) void pushCircle(next.circle, pending);
  }

  function handleCreate(e: React.FormEvent): void {
    e.preventDefault();
    setError(null);
    const name = cleanName(myName);
    if (!name) {
      setError('Écris ton prénom : c’est le seul nom que verront les autres.');
      return;
    }
    const now = new Date().toISOString();
    const created = createCircle({ myName: name, name: circleName, now });
    commit({ myName: name, myId: created.members[0].id, circle: created }, {
      members: created.members.map((m) => m.id),
    });
    setCircleName('');
  }

  async function handleJoin(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    setError(null);
    const target = normalizeCircleCode(codeInput);
    const name = cleanName(joinName) || cleanName(myName);
    if (!isValidCircleCode(target)) {
      setError('Ce code n’est pas valide : 6 caractères, sans 0, O, 1, I ni L.');
      return;
    }
    if (!name) {
      setError('Indique ton prénom.');
      return;
    }
    if (!syncReady) {
      setError(
        'Pour rejoindre le cercle d’un autre téléphone, l’échange entre appareils doit être actif. Là, tu peux seulement créer ton propre cercle.',
      );
      return;
    }
    setBusy(true);
    const remote = await fetchCircle(target);
    setBusy(false);
    if (!remote) {
      setError(
        'Aucun cercle ne porte ce code, ou le réseau n’a pas répondu. Vérifie les 6 caractères avec la personne qui t’a invité, puis réessaie.',
      );
      return;
    }
    const res = joinCircle(remote, { name, now: new Date().toISOString() });
    if (!res.ok) {
      setError(
        res.reason === 'full'
          ? `Ce cercle est complet : ${MAX_MEMBERS} apprenants maximum.`
          : res.reason === 'taken'
            ? 'Ce prénom est déjà utilisé dans ce cercle. Ajoute une initiale.'
            : 'Indique ton prénom.',
      );
      return;
    }
    commit({ myName: name, myId: res.member.id, circle: res.circle }, {
      members: [res.member.id],
    });
    setCodeInput('');
    setJoinName('');
  }

  function handleSend(e: React.FormEvent): void {
    e.preventDefault();
    if (!state?.circle) return;
    const message = createMessage({
      authorId: state.myId,
      authorName: state.myName,
      text: draft,
      now: new Date().toISOString(),
    });
    if (!message) return;
    commit({ ...state, circle: appendMessage(state.circle, message) }, {
      messages: [message.id],
    });
    setDraft('');
  }

  async function handleCopy(): Promise<void> {
    if (!circle) return;
    try {
      await navigator.clipboard.writeText(
        `${circleInviteText(circle)}\nCode : ${formatCircleCode(circle.code)}`,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Copie impossible sur cet appareil : recopie le code à la main.');
    }
  }

  function handleLeave(): void {
    if (!state?.circle) return;
    if (!window.confirm('Quitter ce cercle ? Ton historique local sera effacé sur cet appareil.')) {
      return;
    }
    setOutboxBoth(clearEntry(outboxRef.current, state.circle.code));
    commit({ ...state, circle: null });
    setDraft('');
  }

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
          <p className="text-xs text-stone-500">Entre 2 et 5 apprenants, dans l’appli.</p>
        </div>
      </header>

      {/* Cadre : ce que cet écran est, et ce qu'il n'est pas ------------- */}
      <div className="card !bg-brand-50/70 !p-4 !ring-brand-300/70">
        <p className="flex items-center gap-2 text-sm font-semibold text-brand-900">
          <Users size={16} /> Un cercle, pas un réseau social
        </p>
        <p className="mt-1 text-xs leading-relaxed text-stone-600">
          Tu invites des personnes que tu connais déjà (2 à 5 au total). Pas de fil public, pas
          d’annuaire, pas de numéro à donner : juste un code à 6 caractères. Le bot WhatsApp a été
          abandonné — trop cher — donc tout se passe ici.
        </p>
      </div>

      {!state && <p className="text-center text-sm text-stone-400">Chargement…</p>}

      {/* Aucun cercle : créer ou rejoindre ----------------------------- */}
      {state && !circle && (
        <>
          {sync === 'unconfigured' && (
            <div className="card !bg-amber-950/40 !p-4 !ring-amber-800/60">
              <p className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                <Info size={16} /> Échange entre téléphones inactif
              </p>
              <p className="mt-1 text-xs leading-relaxed text-stone-500">
                Sans projet Firebase configuré, ton cercle reste sur cet appareil : utile pour
                préparer et tester, mais les messages n’arrivent pas encore sur les autres
                téléphones. La configuration se fait une fois, en suivant{' '}
                <span className="font-mono">firebase/README.md</span>.
              </p>
            </div>
          )}

          {sync === 'offline' && (
            <div className="card !bg-amber-950/40 !p-4 !ring-amber-800/60">
              <p className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                <WifiOff size={16} /> Hors connexion
              </p>
              <p className="mt-1 text-xs leading-relaxed text-stone-500">
                L’échange est configuré mais le réseau ne répond pas. Tu peux déjà écrire : tes
                messages partiront tout seuls dès que la connexion revient.
              </p>
            </div>
          )}

          <form onSubmit={handleCreate} className="card space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-stone-400">
              Créer mon cercle
            </h2>
            <label className="block text-xs font-semibold text-stone-500">
              Ton prénom
              <input
                value={myName}
                onChange={(e) => setMyName(e.target.value)}
                maxLength={24}
                placeholder="Ex. Ulrich"
                className="mt-1 w-full rounded-xl border border-sand-200 bg-sand-100 px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-500"
              />
            </label>
            <label className="block text-xs font-semibold text-stone-500">
              Nom du cercle (facultatif)
              <input
                value={circleName}
                onChange={(e) => setCircleName(e.target.value)}
                maxLength={30}
                placeholder="Ex. Bacongo — mardi soir"
                className="mt-1 w-full rounded-xl border border-sand-200 bg-sand-100 px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-500"
              />
            </label>
            <button type="submit" className="btn-primary w-full !py-2.5 text-sm">
              Créer le cercle <ArrowRight size={16} />
            </button>
          </form>

          <form onSubmit={(e) => void handleJoin(e)} className="card space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-stone-400">
              Rejoindre avec un code
            </h2>
            <label className="block text-xs font-semibold text-stone-500">
              Code reçu (6 caractères)
              <input
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="KX4-9RT"
                autoCapitalize="characters"
                className="mt-1 w-full rounded-xl border border-sand-200 bg-sand-100 px-3 py-2 font-mono text-base tracking-widest text-stone-900 outline-none focus:border-brand-500"
              />
            </label>
            <label className="block text-xs font-semibold text-stone-500">
              Ton prénom
              <input
                value={joinName}
                onChange={(e) => setJoinName(e.target.value)}
                maxLength={24}
                placeholder={myName || 'Ex. Koutou'}
                className="mt-1 w-full rounded-xl border border-sand-200 bg-sand-100 px-3 py-2 text-sm text-stone-900 outline-none focus:border-brand-500"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="btn-outline w-full !py-2.5 text-sm disabled:opacity-60"
            >
              {busy ? 'Recherche du cercle…' : 'Rejoindre le cercle'}
            </button>
          </form>
        </>
      )}

      {error && (
        <p className="rounded-xl bg-red-950/50 px-3 py-2 text-xs font-semibold text-red-200">
          {error}
        </p>
      )}

      {/* Cercle actif ------------------------------------------------- */}
      {state && circle && (
        <>
          <div className="card space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-stone-900">{circle.name}</p>
                <p className="text-xs text-stone-400">{memberCountLabel(circle)}</p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="chip shrink-0 !text-xs"
                aria-label="Copier le code d’invitation"
              >
                {copied ? <Check size={13} className="text-success-600" /> : <Copy size={13} />}
                {formatCircleCode(circle.code)}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {members.map((m) => (
                <span
                  key={m.id}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    m.id === state.myId
                      ? 'bg-brand-700 text-white'
                      : 'bg-sand-100 text-stone-600'
                  }`}
                >
                  {m.name}
                  {m.id === state.myId ? ' (toi)' : ''}
                </span>
              ))}
              {Array.from({ length: Math.max(0, MAX_MEMBERS - members.length) }).map((_, i) => (
                <span
                  key={`free-${i}`}
                  className="rounded-full border border-dashed border-sand-200 px-2.5 py-1 text-[11px] text-stone-400"
                >
                  libre
                </span>
              ))}
            </div>

            <p className="text-[11px] leading-relaxed text-stone-500">
              Partage ce code à {Math.max(1, MAX_MEMBERS - members.length)} personne
              {MAX_MEMBERS - members.length > 1 ? 's' : ''} au maximum — elles l’ouvrent dans
              Communauté → « Rejoindre avec un code ». Le code ne circule pas tout seul : aucun
              envoi automatique.
            </p>

            {waiting > 0 && (
              <p className="flex items-center gap-1.5 rounded-xl bg-amber-950/40 px-2.5 py-2 text-[11px] font-semibold text-amber-200">
                <CloudOff size={13} /> {waitingLabel} — nouvel essai automatique.
              </p>
            )}
          </div>

          {/* Fil du cercle */}
          <div className="card !p-0">
            <div
              ref={threadRef}
              className="max-h-[46vh] min-h-[180px] space-y-2 overflow-y-auto px-3 py-3"
            >
              {circle.messages.length === 0 && (
                <p className="py-8 text-center text-xs text-stone-400">
                  Personne n’a encore écrit. Un bon début : une phrase en anglais du jour, et une
                  correction par les autres.
                </p>
              )}
              {circle.messages.map((m) => {
                const mine = m.authorId === state.myId;
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[82%] rounded-2xl px-3 py-2 text-sm ${
                        mine
                          ? 'bg-brand-700 text-white'
                          : 'bg-sand-100 text-stone-900 ring-1 ring-sand-200'
                      }`}
                    >
                      {!mine && (
                        <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-800">
                          {m.authorName}
                        </p>
                      )}
                      <p className="whitespace-pre-wrap break-words">{m.text}</p>
                      <p
                        className={`mt-1 text-[10px] ${mine ? 'text-white/70' : 'text-stone-400'}`}
                      >
                        {messageTimeLabel(m.at)}
                        {mine && outbox.some((e) => e.messages.includes(m.id)) ? ' · ⏳' : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-end gap-2 border-t border-sand-200/80 p-2.5"
            >
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={1}
                maxLength={MAX_MESSAGE}
                placeholder="Écris en anglais, ou demande une correction…"
                className="max-h-24 min-h-[42px] flex-1 resize-none rounded-xl border border-sand-200 bg-sand-100 px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white disabled:opacity-40"
                aria-label="Envoyer"
              >
                <Send size={18} />
              </button>
            </form>
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 text-[11px] text-stone-500">
              <ShieldCheck size={13} /> Pas de contact hors appli, pas de lieu, pas de numéro.
            </p>
            <button
              type="button"
              onClick={handleLeave}
              className="flex items-center gap-1.5 text-[11px] font-semibold text-red-300"
            >
              <LogOut size={13} /> Quitter
            </button>
          </div>

          {alone && (
            <p className="card !p-3 text-[11px] text-stone-500">
              Un cercle d’une seule personne ne sert à rien : il faut au moins 2 apprenants pour
              échanger. Copie le code et donne-le à quelqu’un de confiance.
            </p>
          )}
        </>
      )}
    </div>
  );
}
