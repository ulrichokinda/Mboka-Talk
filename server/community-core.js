// Socle d'écriture communauté (fiche §13.1, §13.6, §13.9) — fonctions PURES.
//
// Partagé entre le Worker (server/community-worker.js), qui valide AVANT
// d'écrire avec les droits admin, et les tests (vitest). Aucune dépendance :
// ce fichier tourne aussi bien dans Cloudflare Workers que dans Node.
//
// Règle d'or : le client n'écrit jamais directement le contenu communautaire.
// Le Worker vérifie l'identité (jeton Firebase), la taille, le filtre de mots,
// les quotas par compte et par jour, et le droit d'accepter une correction
// (seul l'auteur de la phrase peut l'accepter). Une requête invalide est
// refusée en bloc — rien n'est écrit.

export const SALON_IDS = ['corrige', 'metier', 'son'];
export const COUNTRIES = ['CG', 'CD', 'CM', 'CI', 'GA', 'SN', 'TG', 'BJ', 'ML', 'BF', 'NE', 'TD'];
export const CORRECTION_REASONS = ['temps', 'preposition', 'article', 'orthographe', 'ordre', 'autre'];
export const MAX_POST_TEXT = 140;
export const MAX_DAILY_POSTS = 5;
export const MAX_DAILY_CORRECTIONS = 3;
export const MAX_CHANGED_WORDS = 5;
export const MAX_POSTS_PER_REQUEST = 10;
export const MAX_ACCEPTED_PER_REQUEST = 20;
export const MAX_DOC_POSTS = 400;
export const CONTEST_SIZE = 10;

const BANNED = [
  'connard', 'connasse', 'salope', 'pute', 'encule', 'enculer', 'batard', 'fdp', 'nique',
  'bitch', 'fuck', 'slut', 'asshole', 'nigga',
];

export function normalizeForFilter(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

/** Filtre de publication — même règle que src/lib/community.ts. */
export function checkText(text) {
  const value = String(text);
  if (/\S+@\S+\.\S+/.test(value)) return 'email';
  if (/\bhttps?:\/\/|\bwww\.|\.com\b|\.net\b|\.org\b/i.test(value)) return 'url';
  if (/\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d[\s.-]?\d/.test(value)) return 'phone';
  if (/(^|\s)@[a-z0-9_]{2,}/i.test(value)) return 'handle';
  const flat = normalizeForFilter(value);
  if (BANNED.some((word) => flat.includes(word))) return 'banned';
  return null;
}

/** Nombre de mots changés (plus longue sous-séquence commune) — copie de community.ts. */
export function changedWords(original, corrected) {
  const split = (text) =>
    String(text)
      .toLowerCase()
      .replace(/[’']/g, "'")
      .split(/[^a-z0-9'àâäéèêëîïôöùûüçœ]+/i)
      .filter(Boolean);
  const a = split(original);
  const b = split(corrected);
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1] + 1
          : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return Math.max(a.length, b.length) - dp[a.length][b.length];
}

function dayKey(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

const ID_RE = /^[pc]_[A-Za-z0-9_-]{6,80}$/;

function validPost(post, uid, salonId, existingIds) {
  if (!post || typeof post !== 'object') return 'post-shape';
  if (typeof post.id !== 'string' || !ID_RE.test(post.id)) return 'post-id';
  if (existingIds.has(post.id)) return 'duplicate';
  if (post.authorId !== uid) return 'author';
  if (post.salonId !== salonId) return 'salon';
  if (typeof post.pseudo !== 'string' || post.pseudo.length < 3 || post.pseudo.length > 20) {
    return 'pseudo';
  }
  if (typeof post.country !== 'string' || !COUNTRIES.includes(post.country)) return 'country';
  if (typeof post.text !== 'string') return 'text';
  const text = post.text.replace(/\s+/g, ' ').trim();
  if (!text || text.length > MAX_POST_TEXT) return 'text';
  if (checkText(text)) return 'filter';
  if (typeof post.at !== 'string' || Number.isNaN(new Date(post.at).getTime())) return 'at';
  if (post.replyTo !== undefined) {
    if (typeof post.replyTo !== 'string' || !ID_RE.test(post.replyTo)) return 'reply';
    if (!CORRECTION_REASONS.includes(post.reason)) return 'reason';
    // Une correction ne s'écrit pas elle-même.
    if (post.replyTo === post.id) return 'reply';
  } else if (post.reason !== undefined) {
    return 'reason';
  }
  return null;
}

/**
 * Valide et fusionne une écriture de salon.
 *
 * @param {{ salonId: string, uid: string, payload: unknown, existing: { posts?: any[], accepted?: string[] }, now?: string }} input
 * @returns {{ ok: true, posts: any[], accepted: string[], changed: boolean } | { ok: false, error: string }}
 */
export function validateSalonWrite(input) {
  const { salonId, uid, payload, existing } = input;
  const now = input.now ?? new Date().toISOString();
  if (!SALON_IDS.includes(salonId)) return { ok: false, error: 'salon' };
  if (typeof uid !== 'string' || uid.length < 6) return { ok: false, error: 'auth' };
  if (!payload || typeof payload !== 'object') return { ok: false, error: 'payload' };

  const oldPosts = Array.isArray(existing?.posts) ? existing.posts : [];
  const oldAccepted = Array.isArray(existing?.accepted) ? existing.accepted : [];
  if (oldPosts.length >= MAX_DOC_POSTS) return { ok: false, error: 'full' };

  const rawPosts = payload.posts ?? [];
  const rawAccepted = payload.accepted ?? [];
  if (!Array.isArray(rawPosts) || rawPosts.length > MAX_POSTS_PER_REQUEST) {
    return { ok: false, error: 'posts' };
  }
  if (!Array.isArray(rawAccepted) || rawAccepted.length > MAX_ACCEPTED_PER_REQUEST) {
    return { ok: false, error: 'accepted' };
  }
  if (rawPosts.length === 0 && rawAccepted.length === 0) {
    return { ok: true, posts: [], accepted: [], changed: false };
  }

  const existingIds = new Set(oldPosts.map((p) => p && p.id).filter(Boolean));
  const byId = new Map(oldPosts.map((p) => [p.id, p]));

  // Quotas du jour, calculés sur le document existant (le client ne décide pas).
  const today = dayKey(now);
  let postsToday = 0;
  let corrToday = 0;
  for (const p of oldPosts) {
    if (p.authorId !== uid || dayKey(p.at) !== today) continue;
    if (p.replyTo) corrToday += 1;
    else postsToday += 1;
  }

  const added = [];
  for (const post of rawPosts) {
    const fault = validPost(post, uid, salonId, existingIds);
    if (fault) return { ok: false, error: fault };
    // Normalise le texte comme le client (jamais de contrôle sur les champs hors liste).
    const clean = {
      id: post.id,
      salonId,
      authorId: uid,
      pseudo: post.pseudo,
      country: post.country,
      text: post.text.replace(/\s+/g, ' ').trim(),
      at: post.at,
    };
    if (post.replyTo !== undefined) {
      clean.replyTo = post.replyTo;
      clean.reason = post.reason;
      const target = byId.get(post.replyTo);
      if (!target) return { ok: false, error: 'missing-target' };
      if (target.authorId === uid) return { ok: false, error: 'own-post' };
      if (changedWords(target.text, clean.text) > MAX_CHANGED_WORDS) return { ok: false, error: 'changes' };
      const duplicate = oldPosts.some(
        (p) => p.replyTo === target.id && p.authorId === uid,
      ) || added.some((p) => p.replyTo === target.id && p.authorId === uid);
      if (duplicate) return { ok: false, error: 'already' };
      corrToday += 1;
      if (corrToday > MAX_DAILY_CORRECTIONS) return { ok: false, error: 'quota' };
    } else {
      postsToday += 1;
      if (postsToday > MAX_DAILY_POSTS) return { ok: false, error: 'quota' };
    }
    existingIds.add(clean.id);
    byId.set(clean.id, clean);
    added.push(clean);
  }

  const accepted = [];
  const acceptedSet = new Set(oldAccepted);
  for (const id of rawAccepted) {
    if (typeof id !== 'string' || !ID_RE.test(id)) return { ok: false, error: 'accepted' };
    const correction = byId.get(id);
    if (!correction || !correction.replyTo) return { ok: false, error: 'accepted' };
    const target = byId.get(correction.replyTo);
    if (!target || target.authorId !== uid) return { ok: false, error: 'not-owner' };
    if (!acceptedSet.has(id)) {
      acceptedSet.add(id);
      accepted.push(id);
    }
  }

  return { ok: true, posts: added, accepted, changed: added.length > 0 || accepted.length > 0 };
}

/**
 * Valide la contribution hebdomadaire par pays. L'identité est TOUJOURS celle
 * du jeton vérifié (jamais celle envoyée par le client).
 */
export function validateChallengeWrite(input) {
  const { uid, payload, now } = input;
  const current = now ?? new Date().toISOString();
  if (typeof uid !== 'string' || uid.length < 6) return { ok: false, error: 'auth' };
  const entry = payload && typeof payload === 'object' ? payload.entry : null;
  if (!entry || typeof entry !== 'object') return { ok: false, error: 'payload' };
  if (typeof entry.weekKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.weekKey)) {
    return { ok: false, error: 'week' };
  }
  if (typeof entry.country !== 'string' || !COUNTRIES.includes(entry.country)) {
    return { ok: false, error: 'country' };
  }
  if (typeof entry.score !== 'number' || !Number.isFinite(entry.score)) {
    return { ok: false, error: 'score' };
  }
  const score = Math.max(0, Math.min(CONTEST_SIZE, Math.round(entry.score)));
  // Un score ne s'écrit pas pour une semaine future ni immensément passée.
  if (entry.weekKey > current.slice(0, 10)) return { ok: false, error: 'week' };
  return {
    ok: true,
    entry: {
      id: uid,
      country: entry.country,
      weekKey: entry.weekKey,
      score,
      at: typeof entry.at === 'string' ? entry.at : current,
    },
  };
}

/** Fusionne sans doublon, en gardant l'ordre chronologique et la borne de 400. */
export function mergeSalonDoc(existing, added) {
  const byId = new Map();
  for (const p of existing?.posts ?? []) if (p?.id) byId.set(p.id, p);
  for (const p of added?.posts ?? []) if (p?.id) byId.set(p.id, p);
  const accepted = [...new Set([...(existing?.accepted ?? []), ...(added?.accepted ?? [])])];
  const posts = [...byId.values()].sort((a, b) => String(a.at).localeCompare(String(b.at)));
  return { posts: posts.slice(-MAX_DOC_POSTS), accepted: accepted.slice(-MAX_DOC_POSTS) };
}

// ---------------------------------------------------------------------------
// Conversion JSON <-> Firestore REST (valeurs typées)
// ---------------------------------------------------------------------------

export function toFirestoreValue(value) {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') {
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  }
  if (typeof value === 'string') return { stringValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFirestoreValue) } };
  if (typeof value === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { nullValue: null };
}

export function fromFirestoreValue(value) {
  if (!value || typeof value !== 'object') return null;
  if ('nullValue' in value) return null;
  if ('booleanValue' in value) return Boolean(value.booleanValue);
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return Number(value.doubleValue);
  if ('stringValue' in value) return value.stringValue;
  if ('arrayValue' in value) return (value.arrayValue?.values ?? []).map(fromFirestoreValue);
  if ('mapValue' in value) return fromFirestoreFields(value.mapValue?.fields ?? {});
  return null;
}

export function fromFirestoreFields(fields) {
  const out = {};
  for (const [k, v] of Object.entries(fields ?? {})) out[k] = fromFirestoreValue(v);
  return out;
}

export function toFirestoreFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) fields[k] = toFirestoreValue(v);
  }
  return fields;
}
