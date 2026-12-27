// Socle d'écriture communauté — Cloudflare Worker (fiche §13.1, §13.9, §13.16 rang 1).
//
// Rôle : le client n'écrit JAMAIS directement le contenu communautaire.
// Il appelle ce Worker avec son jeton Firebase (session anonyme). Le Worker :
//   1. vérifie le jeton auprès d'Identity Toolkit (aucune confiance au client) ;
//   2. applique les règles (taille, filtre de mots, quotas du jour, propriété) ;
//   3. lit le document existant et fusionne sans doublon ;
//   4. écrit avec un compte de service (les règles Firestore refusent toute
//      écriture directe depuis l'app : firebase/firestore.rules).
//
// Routes :
//   POST /community/salon     { salonId, posts?, accepted? }
//   POST /community/challenge { entry: { weekKey, country, score, at } }
//   GET  /health
//
// Secrets / variables (jamais dans le dépôt) :
//   FIREBASE_PROJECT_ID       ex. « mboka-talk »
//   FIREBASE_API_KEY          clé web Firebase (publique, sert à vérifier le jeton)
//   FIREBASE_SERVICE_ACCOUNT  JSON complet du compte de service (secret)
//   ALLOWED_ORIGINS           origine(s) web séparées par des virgules
//   REQUIRE_APP_CHECK         « 1 » = exige l'en-tête X-Firebase-AppCheck
//
// Déploiement : voir server/README.md (§ « Socle communauté »).

import {
  fromFirestoreFields,
  mergeSalonDoc,
  toFirestoreFields,
  validateChallengeWrite,
  validateSalonWrite,
} from './community-core.js';

const FIRESTORE_BASE = 'https://firestore.googleapis.com/v1';
const OAUTH_SCOPE = 'https://www.googleapis.com/auth/datastore';

// ---------------------------------------------------------------------------
// CORS
// ---------------------------------------------------------------------------

const NATIVE_ORIGINS = ['https://localhost', 'capacitor://localhost', 'http://localhost'];

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = String(env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const ok = allowed.includes(origin) || NATIVE_ORIGINS.includes(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : allowed[0] ?? 'null',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Firebase-AppCheck',
    Vary: 'Origin',
  };
}

function json(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

// ---------------------------------------------------------------------------
// Identité : jeton Firebase → uid
// ---------------------------------------------------------------------------

async function verifyIdToken(idToken, env) {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(env.FIREBASE_API_KEY ?? '')}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    },
  );
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const uid = data?.users?.[0]?.localId;
  return typeof uid === 'string' && uid.length >= 6 ? uid : null;
}

// ---------------------------------------------------------------------------
// Jeton admin : compte de service → OAuth (JWT RS256 signé avec WebCrypto)
// ---------------------------------------------------------------------------

let cachedToken = null;

function b64url(input) {
  const bytes = input instanceof ArrayBuffer ? new Uint8Array(input) : new TextEncoder().encode(input);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function derFromPem(pem) {
  const body = String(pem)
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  const raw = atob(body);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out.buffer;
}

async function getAccessToken(env) {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.exp > now + 60) return cachedToken.token;
  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: OAUTH_SCOPE,
      aud: tokenUri,
      iat: now,
      exp: now + 3600,
    }),
  );
  const unsigned = `${header}.${claim}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    derFromPem(sa.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(unsigned),
  );
  const assertion = `${unsigned}.${b64url(signature)}`;
  const res = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  if (!res.ok) throw new Error('oauth_failed');
  const data = await res.json();
  if (!data.access_token) throw new Error('oauth_empty');
  cachedToken = { token: data.access_token, exp: now + Number(data.expires_in || 3600) };
  return cachedToken.token;
}

// ---------------------------------------------------------------------------
// Firestore REST
// ---------------------------------------------------------------------------

function docUrl(env, path) {
  const base = env.FIRESTORE_EMULATOR_HOST
    ? `http://${env.FIRESTORE_EMULATOR_HOST}/v1`
    : FIRESTORE_BASE;
  const project = encodeURIComponent(env.FIREBASE_PROJECT_ID ?? '');
  const db = env.FIRESTORE_EMULATOR_HOST ? '(default)' : encodeURIComponent('(default)');
  return `${base}/projects/${project}/databases/${db}/documents/${path}`;
}

async function firestoreHeaders(env) {
  if (env.FIRESTORE_EMULATOR_HOST) {
    return { 'Content-Type': 'application/json', Authorization: 'Bearer owner' };
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${await getAccessToken(env)}`,
  };
}

async function getDoc(env, path) {
  const res = await fetch(docUrl(env, path), { headers: await firestoreHeaders(env) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`firestore_get_${res.status}`);
  const data = await res.json();
  return fromFirestoreFields(data.fields);
}

async function patchDoc(env, path, values, mask) {
  const url = `${docUrl(env, path)}?${mask.map((m) => `updateMask.fieldPaths=${encodeURIComponent(m)}`).join('&')}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: await firestoreHeaders(env),
    body: JSON.stringify({ fields: toFirestoreFields(values) }),
  });
  if (!res.ok) throw new Error(`firestore_patch_${res.status}`);
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

function statusForError(code) {
  if (code === 'auth') return 401;
  if (code === 'uid') return 401;
  if (code === 'author' || code === 'not-owner' || code === 'own-post') return 403;
  if (code === 'full') return 409;
  return 400;
}

async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

async function handleSalon(request, env, uid, cors) {
  const body = await readBody(request);
  if (!body || typeof body !== 'object') return json({ error: 'payload' }, 400, cors);
  const salonId = String(body.salonId ?? '');
  try {
    const existing = (await getDoc(env, `communitySalons/${salonId}`)) ?? { posts: [], accepted: [] };
    const result = validateSalonWrite({
      salonId,
      uid,
      payload: body,
      existing,
      now: new Date().toISOString(),
    });
    if (!result.ok) return json({ error: result.error }, statusForError(result.error), cors);
    if (!result.changed) return json({ ok: true, added: 0, accepted: 0 }, 200, cors);
    const merged = mergeSalonDoc(existing, result);
    await patchDoc(
      env,
      `communitySalons/${salonId}`,
      { posts: merged.posts, accepted: merged.accepted, updatedAt: new Date().toISOString() },
      ['posts', 'accepted', 'updatedAt'],
    );
    return json({ ok: true, added: result.posts.length, accepted: result.accepted.length }, 200, cors);
  } catch {
    return json({ error: 'unavailable' }, 503, cors);
  }
}

async function handleChallenge(request, env, uid, cors) {
  const body = await readBody(request);
  const result = validateChallengeWrite({
    uid,
    payload: body,
    now: new Date().toISOString(),
  });
  if (!result.ok) return json({ error: result.error }, statusForError(result.error), cors);
  const { weekKey } = result.entry;
  try {
    const existing = (await getDoc(env, `communityChallenges/${weekKey}`)) ?? {};
    const entries = {
      ...(existing.entries && typeof existing.entries === 'object' ? existing.entries : {}),
      [uid]: result.entry,
    };
    await patchDoc(
      env,
      `communityChallenges/${weekKey}`,
      { entries, updatedAt: new Date().toISOString() },
      ['entries', 'updatedAt'],
    );
    return json({ ok: true }, 200, cors);
  } catch {
    return json({ error: 'unavailable' }, 503, cors);
  }
}

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    if (url.pathname === '/health' && request.method === 'GET') {
      return json({ ok: true, service: 'mboka-community' }, 200, cors);
    }
    if (request.method !== 'POST') return json({ error: 'not_found' }, 404, cors);

    const auth = request.headers.get('Authorization') ?? '';
    const idToken = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (!idToken) return json({ error: 'auth' }, 401, cors);
    if (String(env.REQUIRE_APP_CHECK ?? '') === '1' && !request.headers.get('X-Firebase-AppCheck')) {
      return json({ error: 'app-check' }, 401, cors);
    }
    let uid;
    try {
      uid = await verifyIdToken(idToken, env);
    } catch {
      uid = null;
    }
    if (!uid) return json({ error: 'auth' }, 401, cors);

    if (url.pathname === '/community/salon') return handleSalon(request, env, uid, cors);
    if (url.pathname === '/community/challenge') return handleChallenge(request, env, uid, cors);
    return json({ error: 'not_found' }, 404, cors);
  },
};
