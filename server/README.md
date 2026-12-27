# Service de paiement — contrat SasPay (fiche §12.2)

Ce dossier décrit **le contrat** entre l'app Mboka Talk et le petit service qui
détient la clé secrète SasPay. **Aucune clé secrète ne doit vivre dans le
navigateur** : la clé API SasPay (`sk_test_...` / `sk_live_...`) donne un accès
complet au compte marchand (encaissement, retraits, solde). Le client ne parle
donc **jamais** à `api.saspay.me` directement — il parle à **ce service**.

> Références : [Démarrage rapide SasPay](https://docs.saspay.me/quickstart) ·
> [Référence API](https://docs.saspay.me/api-reference/introduction).
> Base API SasPay : `https://api.saspay.me/api/v1`. Docs citées ici : tests
> réalisés avec des clés `sk_test_...` (aucun débit), `sk_live_...` en prod.

## 1. Pourquoi un service (et pas un appel direct)

- La clé secrète doit rester côté serveur (sinon n'importe qui peut encaisser /
  retirer au nom du marchand).
- La **vérification** d'un paiement ne doit jamais se fier à un délai : elle
  passe par `GET /payments/{id}/verify/` ou par le **webhook signé**.
- Le webhook exige une URL publique + la vérification de signature HMAC.

Coût : ~120 lignes de code serverless. Aucun état interne nécessaire (l'app
garde ses reçus localement, fiche §12.3).

> **Le service est implémenté** : `server/worker.js` (Cloudflare Worker,
é> zéro dépendance) + `server/wrangler.toml`. Les sections ci-dessous décrivent
> le contrat exposé à l'app et les points de sécurité à respecter ; elles
> servent aussi de spécification si le service est réécrit ailleurs.

## 2. Contrat exposé à l'app (ce que `VITE_PAYMENTS_API_URL` doit implémenter)

### `POST /checkout`

Crée une session de paiement pour l'**abonnement mensuel** (1 199 FCFA/mois — tous les
packs, fiche §12.2).

Requête :

```json
{
  "planId": "abonnement",
  "amount": "1199.00",
  "currency": "XOF",
  "interval": "month",
  "description": "Mboka Talk — abonnement mensuel (tous les packs)",
  "returnUrl": "https://app.mbokatalk.app/#/profile?paid=1",
  "customerEmail": "awa@example.com",
  "customerName": "Awa Sossou"
}
```

`customerEmail` / `customerName` sont **exigés par SasPay** sur
`POST /checkout-sessions/` : le service met une valeur de repli si l'app envoie
un compte local sans e-mail (le webhook et la vérification restent la source de
vérité).

Réponse `200` (l'app accepte `checkout_url` ou `checkoutUrl`) :

```json
{ "id": "c9a1...", "checkout_url": "https://pay.saspay.me/checkout/kZ2v9rT4bQxL8mNpYw==", "status": "PENDING" }
```

Côté serveur, cela correspond à :

```bash
curl -X POST https://api.saspay.me/api/v1/checkout-sessions/ \
  -H "Authorization: Bearer $SASPAY_SECRET_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "1199.00",
    "currency": "XOF",
    "description": "Mboka Talk — abonnement mensuel (accès complet)",
    "customer_email": "client@example.com",
    "customer_name": "Awa Sossou",
    "return_url": "https://app.mbokatalk.app/#/profile?paid=1"
  }'
```

> Le montant, le plan et la périodicité doivent être **recalculés côté serveur** à partir de
> `planId` (table de plans), jamais acceptés tels quels du client : sinon un
> utilisateur peut payer 1 FCFA par mois. Côté app, `amount` n'est qu'un affichage.
>
> **Renouvellement :** SasPay encaisse ici un mois à la fois ; à la fin des 30 jours, l'app
> propose de prolonger (webhook `transaction.success` → nouvelle cotisation). Un abonnement
> réellement automatique supposerait une facturation récurrente côté service.

### `GET /payments/{id}`

Renvoie le statut réel du paiement (`PENDING` | `SUCCESS` | `FAILED`).

```json
{ "id": "c9a1...", "status": "SUCCESS", "net_amount": "1500.00", "currency": "XOF" }
```

Côté serveur : `GET https://api.saspay.me/api/v1/payments/{id}/verify/`.

### `POST /webhooks/saspay` (recommandé)

SasPay appelle cette URL sur `transaction.success`. Le service **doit** :

1. rejeter si `X-Webhook-Timestamp` s'écarte de plus de 5 minutes ;
2. recalculer la signature HMAC-SHA256 sur `"{timestamp}.{corps brut}"` avec le
   `signing_secret`, et comparer en **temps constant** ;
3. marquer la transaction comme payée (idempotent par id).

```js
// Vérification (Node) — corps BRUT, jamais une re-sérialisation.
function isValid(rawBody, signature, timestamp, secret) {
  if (Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp)) > 300) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
  const a = Buffer.from(signature), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
```

## 3. Implémentation fournie (`server/worker.js`)

Le Worker livré dans ce dossier applique exactement ce contrat (table de prix
serveur, `checkout_url`, vérification, webhook signé, CORS restreint). Les
secrets ne sont jamais dans le dépôt :

```bash
npx wrangler deploy --config server/wrangler.toml
npx wrangler secret put SASPAY_SECRET_KEY --config server/wrangler.toml
npx wrangler secret put SASPAY_WEBHOOK_SECRET --config server/wrangler.toml
```

`SASPAY_API_BASE` permet de basculer sur le sandbox
(`https://sandbox-api.saspay.me/api/v1`, clé `sk_test_...`).

## 3 bis. Exemple minimal (variante courte)

```js
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      'Access-Control-Allow-Origin': env.APP_ORIGIN, // ex. https://app.mbokatalk.app
      'Access-Control-Allow-Headers': 'Content-Type, Idempotency-Key',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    // Table de plans côté serveur — source de vérité.
    const PLANS = { abonnement: { amount: '1199.00', currency: 'XOF' } };

    if (url.pathname === '/checkout' && request.method === 'POST') {
      const body = await request.json();
      const plan = PLANS[body.planId];
      if (!plan) return json({ error: 'unknown_plan' }, 400, cors);
      const res = await fetch('https://api.saspay.me/api/v1/checkout-sessions/', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.SASPAY_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: plan.amount,
          currency: plan.currency,
          description: body.description,
          return_url: body.returnUrl,
        }),
      });
      const data = await res.json();
      return json({ id: data.id, checkout_url: data.checkout_url, status: data.status }, res.status, cors);
    }

    if (url.pathname.startsWith('/payments/') && request.method === 'GET') {
      const id = url.pathname.split('/')[2];
      const res = await fetch(`https://api.saspay.me/api/v1/payments/${id}/verify/`, {
        headers: { Authorization: `Bearer ${env.SASPAY_SECRET_KEY}` },
      });
      const data = await res.json();
      return json({ id, status: data.status }, 200, cors);
    }

    return new Response('Not found', { status: 404, headers: cors });
  },
};

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}
```

Variables à définir sur le service (jamais dans le dépôt, jamais en `VITE_*`) :

| Variable | Rôle |
| -------- | ---- |
| `SASPAY_SECRET_KEY` | Clé API SasPay (`sk_test_...` / `sk_live_...`) |
| `SASPAY_WEBHOOK_SECRET` | `signing_secret` du webhook (dashboard SasPay) |
| `APP_ORIGIN` | Origine autorisée en CORS (ex. `https://app.mbokatalk.app`) |

## 4. Mise en route

1. Créer un compte marchand sur [app.saspay.me](https://app.saspay.me) et copier
   la clé API (section Développeur) — commencer en `sk_test_...`.
2. Déployer le service (voir l'exemple ci-dessus) et définir les variables.
3. Déclarer le webhook dans le dashboard SasPay, s'abonner à
   `transaction.success`, et copier le `signing_secret`.
4. Côté app, renseigner `VITE_PAYMENTS_API_URL` dans `.env`.
5. Sans cette variable, l'app reste en **mode simulation** (aucun débit) : utile
   pour la démo et les tests.

## 6. Socle d'écriture communauté (`server/community-worker.js`)

Le client n'écrit **jamais** directement le contenu communautaire : les règles
Firestore (`firebase/firestore.rules`) refusent toute écriture directe sur
`communitySalons` et `communityChallenges`. Le Worker valide puis écrit avec un
compte de service.

### Routes

| Méthode | Route | Corps | Rôle |
| --- | --- | --- | --- |
| `POST` | `/community/salon` | `{ salonId, posts?, accepted? }` | Vérifie le jeton Firebase, le filtre, les 140 caractères, les quotas (5 phrases et 3 corrections par jour et par compte), la propriété des corrections, puis fusionne sans doublon. |
| `POST` | `/community/challenge` | `{ entry: { weekKey, country, score, at } }` | Remplace la ligne du compte (identité forcée sur l'uid du jeton, score borné 0-10). |
| `GET` | `/health` | — | `{ ok: true, service: "mboka-community" }`. |

Toutes les routes `POST` exigent `Authorization: Bearer <jeton d'identité Firebase>`.
Si `REQUIRE_APP_CHECK=1`, l'en-tête `X-Firebase-AppCheck` est aussi exigé.

### Déploiement

```bash
npx wrangler deploy --config server/wrangler-community.toml
npx wrangler secret put FIREBASE_SERVICE_ACCOUNT --config server/wrangler-community.toml
npx wrangler secret put FIREBASE_API_KEY --config server/wrangler-community.toml
```

- `FIREBASE_SERVICE_ACCOUNT` : JSON complet d'un compte de service Firebase
  (Console → Paramètres du projet → Comptes de service → **Générer une nouvelle
  clé privée**). Rôle minimal : *Cloud Datastore User*.
- `FIREBASE_API_KEY` : la clé web du projet (publique) ; elle sert à vérifier le
  jeton auprès d'Identity Toolkit.
- `FIREBASE_PROJECT_ID`, `ALLOWED_ORIGINS`, `REQUIRE_APP_CHECK` sont dans
  `wrangler-community.toml`.

Côté app : renseigner `VITE_COMMUNITY_API_URL` (ex. `https://community.mbokatalk.app`).
Sans cette variable, l'app garde l'écriture directe Firestore — pratique pour
l'émulateur local uniquement, puisque les règles de production la refusent.

### App Check (recommandé)

1. Console Firebase → **App Check** → enregistrer l'app web avec reCAPTCHA v3.
2. Mettre la clé du site dans `VITE_FIREBASE_APPCHECK_KEY` (`.env`).
3. Passer `REQUIRE_APP_CHECK = "1"` dans `wrangler-community.toml` après redéploiement.
4. Activer l'application d'App Check sur **Authentication** et **Firestore**
   dans la console (les requêtes sans jeton sont alors refusées).

### Interrupteur général

Le document `config/community` (`{ enabled: true|false }`) est lisible par tout
compte connecté (règles Firestore) et modifiable par l'admin uniquement. Mis à
`false`, il met la communauté en pause sur tous les appareils sans publier de
version (écran Communauté → « Communauté en pause »).

## 5. Rappels SasPay utiles

- **Idempotence** : envoyer une `Idempotency-Key` unique par intention de
  paiement (l'app en génère une) — un retry réseau ne crée pas deux débits.
- **Vérifier toujours le statut** avant de considérer un paiement comme réussi.
- **Sécurité webhook** : les deux contrôles (âge < 5 min + signature) sont
  nécessaires — une signature seule n'empêche pas le rejeu.
- **Montants** : `amount` n'est pas ce que débourse le payeur (voir
  `fee_charge_mode`) — se fier à `charged` / `net_amount` pour la comptabilité.
- `checkout_url` peut être **vide** quand le réseau fonctionne en push USSD
  (ex. MTN Bénin) : ne pas supposer qu'il est toujours présent.
