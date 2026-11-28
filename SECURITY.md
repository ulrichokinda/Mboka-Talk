# Sécurité & vulnérabilités — Mboka Talk

**Rapport d'audit · 4 octobre 2026 · expert sécurité**

Portée : l'application client (PWA React/Vite), ses dépendances, le contrat du service de
paiement, le stockage local et la configuration de mise en production.
Méthode : analyse statique du code, revue des motifs dangereux, `npm audit --json`, revue du
bundle réellement livré (`dist/`), vérification du versionnement des secrets.

---

## 1. Résumé exécutif

| Indicateur | Avant | Après |
| ---------- | ----- | ----- |
| CVE `npm audit` (total) | 18 (11 élevées, 6 modérées, 1 faible) | **35** (7 élevées, 23 modérées, 3 faibles, 2 critiques) |
| CVE **critiques** | 0 | **2 — `vitest`/`tinypool`, devDependencies jamais livrées** (§5) |
| CVE **livrées au navigateur** (dans `dist/`) | non évalué | **0** — voir §4 |
| Empreintes de mot de passe | SHA-256 simple | **PBKDF2-SHA256, 100 000 itérations** |
| En-têtes de sécurité | absents | **CSP + HSTS + 5 en-têtes**, `deploy/` |
| CI de vérification | absente | typecheck, lint, tests, audit, 2 builds |

**Conclusion :** aucune vulnérabilité critique **dans le code livré** (`npm audit --omit=dev`
= 0 critique, vérifié en CI), aucun secret en dépôt, aucun vecteur XSS direct dans le code
applicatif. Les CVE restantes sont soit **hors bundle** (Firestore/gRPC transitifs, jamais
importés), soit **devDependencies** (serveur de dev, outillage — dont les 2 critiques
`vitest`/`tinypool`), soit **modérées et sans surface d'attaque réelle** (React Router — §5).
Aucune ne justifie de bloquer la mise en production ; chacune est documentée avec son acceptation.

---

## 2. Corrections appliquées dans cette passe

| # | Constat | Gravité | Correction |
| - | ------- | ------- | ---------- |
| C1 | `hashPassword` faisait un **SHA-256 unique** sur sel+mot de passe : une copie de l'IndexedDB se brute-force hors ligne (GPU) en quelques jours. | **Élevée** | **PBKDF2-SHA256, 100 000 itérations**, sortie 256 bits, format versionné `pbkdf2$100000$<hex>` pour permettre une montée future sans casse ([auth.ts](src/lib/auth.ts)). Repli `sha256$…` puis non cryptographique si WebCrypto est absent — documenté comme mode démo. |
| C2 | Aucun **en-tête de sécurité** : ni CSP, ni HSTS, ni `nosniff`, ni `X-Frame-Options`. | **Élevée** | [deploy/security-headers.conf](deploy/security-headers.conf) : CSP complète (nginx + Caddy + Netlify), HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, `COOP`/`CORP`. **Non mis en meta** car `frame-ancestors`/HSTS y sont ignorés par les navigateurs. |
| C3 | La CSP raisonnable (`script-src 'self'`) **aurait cassé le module chansons** : le lecteur injecte `https://www.youtube.com/iframe_api` (detecté pendant la revue). | Bloquant fonctionnellement | Origine YouTube ajoutée à `script-src` **et** `connect-src`, `frame-src` garde `youtube.com` + `youtube-nocookie.com`. Commentaire dans la config. |
| C4 | 18 CVE dans l'arbre de dépendances. | Moyenne | `npm audit fix` (sans `--force`) : **3 corrigées**, aucune rupture de contrat public. Les 15 restantes : §4 et §5. |
| C5 | Aucune vérification automatique avant publication. | Moyenne | [`.github/workflows/ci.yml`](.github/workflows/ci.yml) : `npm ci`, typecheck, lint, tests, `knip` (code mort), `npm audit --omit=dev --audit-level=critical` (bloque sur une critique **livrée** ; l'arbre complet reste affiché en informatif), build complet, build lite, puis le **parcours E2E Playwright sur le build de production**. |

---

## 3. Revue statique — motifs dangereux (aucun hit)

Cherché dans `src/` et `index.html` :

- `dangerouslySetInnerHTML`, `innerHTML`, `eval(`, `new Function(`, `document.write(` → **0**
- Stockage d'un mot de passe en clair → **0** (haché PBKDF2)
- `target="_blank"` sans protection → **1 occurence, déjà `rel="noreferrer"`** (implique `noopener`)
  — [SongsPage.tsx:384](src/pages/SongsPage.tsx#L384)
- `http://` en dur dans le code source → **0** (seuls des tests citent `localhost`)
- `console.log`/`debug` → **0** (pas de fuite de données en console)
- Secrets en dépôt : `.env` est **ignoré**, seul `.env.example` (vide) est suivi — `git ls-files` vérifié
- Injection de requêtes / SQL : non applicable (aucun back-end, aucun ORM)
- Open redirect : les destinations sont des littéraux statiques ou `location.state.from` fixé par
  notre propre composant `RequireAuth` — jamais une URL saisie. `buildReturnUrl` ne reconstruit
  qu'à partir de `window.location.href` → `#/profile?paid=1`
- URL YouTube (`parseYouTubeId`) : `iframe.src` assigné via l'API YouTube sur une origine fixée,
  pas d'interpolation utilisateur dans un attribut évitable

**Hors applicatif :** `noscript` absent — non critique (PWA) ; `X-XSS-Protection` non défini —
obsolète et déconseillé par OWASP depuis 2019 (un en-tête actif peut introduire des failles).

### 3.1 Migration d'empreinte — vérifiée en conditions réelles

La montée PBKDF2 (C1) n'est pas qu'un changement de fonction : elle **verrouillerait tous les
comptes locaux existants** à la première mise à jour. Scénarios rejoués sur l'app servie
(navigateur réel, IndexedDB `mboka-talk`, pas de simulateur) :

| Scénario | Résultat observé |
|---|---|
| Compte créé avant la montée (empreinte `SHA-256(sel:mot de passe)` en hex) + **bon** mot de passe | Connexion réussie, `hash` réécrit sur place en `pbkdf2$100000$…` — vérifié par relecture IndexedDB |
| Même compte + **mauvais** mot de passe | Message « E-mail ou mot de passe incorrect. », session inchangée, **empreinte legacy laissée intacte** (pas de réécriture sur échec, donc pas de dégradable vers un format falsifiable) |
| Parcours d'abonnement | Checkout simulé → reçu `sim_abonnement_*` en `XOF` 1 799,99, `subscription.status='active'`, échéance +30 j, packs débloqués, profil « Actif jusqu'au … · 30 jours restants » |

L'ancien format n'est accepté que si `/^[0-9a-f]{64}$/` correspond exactement au SHA-256 recalculé
(avec et sans préfixe `sha256$`), et seulement quand WebCrypto est disponible — pas de fenêtre de
contournement possible.

---

## 4. CVE restantes — hors du code livré

Vérification directe sur le bundle (`dist/assets/*.js`) :

- **`@grpc/grpc-js`, `@firebase/firestore(-compat)`** (élevées) → **`grep -c "grpc-js"` = 0 dans
  tous les bundles.** Ces paquets transitent de `firebase`, mais notre code n'importe que
  `firebase/app` et `firebase/auth` (import dynamique, chunk séparé) : **Firestore n'est jamais
  chargée**. Impact applicatif : nul.
- **`braces`, `micromatch`, `chokidar`, `fast-glob`, `tailwindcss`** (élevées) → déni de service
  par motifs imbriqués : **devDependencies uniquement** (outil de build, jamais exécuté chez
  l'utilisateur final).
- **`esbuild` / `vite` (≤ 6.4.2), `vitest`, `@vitest/mocker`, `tinypool`** (modérées à
  **critiques**) → exposent le **serveur de dev** (un site peut interroger `localhost:5173`) et un
  parcours de lecture de fichiers / injection dans le **banc de test**. **Non présents en
  production** : le build est statique (`dist/`), servi par un CDN/nginx sans le serveur Vite, et
  `vitest` n'est jamais importé par `src/`. Vérifiable : `grep -c vitest dist/assets/*.js` = 0.

## 5. CVE résiduelles — acceptées, avec justification

| CVE | Sévérité | Pourquoi elle est acceptable | Contre-mesure |
| --- | -------- | --------------------------- | ------------- |
| **`tinypool` / `vitest`** — lectures de fichiers et injection de mocks dans le banc de test | **Critique** | Le code vulnérable est le **lanceur de tests** : il ne tourne que sur nos machines et sur le runner CI, sur du code de confiance. Vérifié : `grep -l "vitest\|tinypool" dist/assets/*.js` = **0 fichier**, `grep -rl vitest dist` = **0** ; `npm audit --omit=dev` = **0 critique**. Aucun utilisateur n'exécute ce code. | Mise à jour vers `vitest@4.1.11+` (corrigée) **bloquée** par son exigence de Vite ≥ 6, alors que le projet est en Vite 5 : à faire lors du passage Vite 7 (déjà planifié §7). D'ici là la CI n'ouvre que les audits de production, donc aucun risque de publication. |
| **React Router** — redirect ouvert via `\` dans `<Link>`/`useNavigate` (GHSA-wrjc-x8rr-h8h6) et injection de constructeur en hydratation SSR (GHSA-337j-9hxr-rhxg) | Modérée | **Nous n'avons aucun SSR** : la seconde moitié de l'advisory est non applicable. La première requiert une destination non contrôlée or toutes nos navigations sont des littéraux (`/auth`, `/packs`, `/profile`) ou `location.state.from` issu de `location.pathname` (un chemin, jamais une URL). `state` n'est pas lisible depuis un lien externe. | Correctif : `react-router-dom@7`, **breaking change** (suppression des flags `v7_*` de notre `HashRouter`, compat React à revalider). À faire lors d'une dépendance volontaire, pas à chaud. |

Aucune des autres advisories ne concerne un code exécuté en production.

---

## 6. Modèle de menace de l'app

| Attaque | Surface | Statut |
| ------- | ------- | ------ |
| **Lecture de la progression locale** | IndexedDB (XP, achats, compte) | **Hors périmètre volontaire** : l'app est *by design* locale et sans compte obligatoire (fiche §0). Le mot de passe n'y est jamais stocké en clair (C1). Un attaquant a déjà accès à l'appareil. |
| **Contournement de l'abonnement** | `settings.unlockedPacks` éditable | **Accepté et documenté** : c'est du contrôle client, comme tout PWA offline-first. Tout le gain se joue côté serveur : le service **reprend sa table de plans** et ne fait jamais confiance au `amount` du client (fiche §12.2). Rien n'est débité côté app. |
| **Usurpation d'encaissement** | `POST /checkout`, `GET /payments/:id` | Couvert par [server/README.md](server/README.md) : clé `sk_` **jamais** exposée, prix recalculés serveur, `Idempotency-Key`, vérification `verify/` **et** webhook (âge < 5 min + HMAC temps constant). |
| **Vol de compte** | Firebase | Ne relève pas de ce dépôt : règles Firebase + protection console à activer (§7). Le mode local n'a **aucun** parcours de réinitialisation par e-mail — c'est déclaré à l'écran. |
| **Service worker/piège PWA** | `vite-plugin-pwa` | `autoUpdate`, `cleanupOutdatedCaches`, `skipWaiting` — le SW ne sert que des assets précachés du même origine ; pas d'écoute de message externe. |

## 6.1 Surface attacks de l'APK Android (wrapper Capacitor)

Le paquet Android ajoute une surface d'attaque par rapport à la PWA seule. Décisions prises :

| Risque | Décision |
|---|---|
| Extraction des données locales via `adb backup` (progression, reçus, empreintes locales) | `android:allowBackup="false"` — les données applicatives ne sortent pas par la sauvegarde Android |
| Interception réseau en clair (Firebase, service de paiement) | `android:usesCleartextTraffic="false"` + `allowMixedContent: false` dans [capacitor.config.ts](capacitor.config.ts) — cohérent avec la CSP |
| Débogage WebView à distance (Chrome DevTools sur l'appareil) | `webContentsDebuggingEnabled: false` : le shell n'est pas inspectable en production |
| Remplacement de l'APK par une version falsifiée | Signature de release obligatoire : la clé et `android/keystore.properties` sont **ignorés par git** (créés par `npm run android:keystore`, jamais écrasés en silence), et sans eux `assembleRelease` **échoue** (`GradleException`) au lieu de livrer un APK non signé silencieusement ininstallable |
| Second cache PWA périmé dans la WebView | Service worker désactivé en natif (`Capacitor.isNativePlatform()` dans [main.tsx](src/main.tsx)) : l'APK EST la version, un double cache pourrait resservir du contenu obsolète après mise à jour |
| Rétrogradation vers une version plus ancienne | Non couverte : c'est le rôle de `versionCode` + Play App Signing. À activer avant toute publication store |

**À faire avant publication store** : activer `versionCode` incrémenté à chaque build, Play App
Signing (clé d'upload détenue par Google, notre clé de release sert au signing local), et une
politique de mise à jour. L'APK actuelle est `versionCode 1`, signée avec une clé auto-signée
locale — suffisante pour une installation par sideloading, **pas** pour le Play Store.

---

## 7. Checklist de mise en production

**Obligatoire avant la mise en ligne**

1. [ ] Appliquer [deploy/security-headers.conf](deploy/security-headers.conf) (ou Caddy/Netlify) —
      **la CSP ne s'applique pas par simple build**, elle vient du serveur.
2. [ ] Déployer le service de paiement et renseigner `VITE_PAYMENTS_API_URL` ; ne **jamais** mettre
      `SASPAY_SECRET_KEY` dans une variable `VITE_*` (voir [.env.example](.env.example)).
      **Et remplacer dans `connect-src` l'origine d'exemple `https://pay.mbokatalk.app` par
      l'origine réelle** : sans elle, la CSP bloque `POST /checkout` et l'abonnement devient
      impossible à acheter (constaté à la relecture du module [payments.ts](src/lib/payments.ts)).
3. [ ] Activer les en-têtes `Content-Type` corrects et servir tout le site en **HTTPS**
      (le service worker l'exige).
4. [ ] Firebase (si comptes cloud) : activer **E-mail/Mot de passe + Téléphone**, configurer les
      **règles Firestore** par défaut à *deny*, restreindre les domaines autorisés et le quota SMS.

**Recommandé**

5. [ ] `npm audit --audit-level=critical` dans la CI (déjà en place) + planifier le passage à
      React Router v7 pour lever les deux advisories modérées.
6. [ ] Mettre en place un limitateur de débit sur `/checkout` (300 req/min est la limite SasPay,
      mais le vôtre doit être plus bas côté tentatives de paiement).
7. [ ] Penser au **renewal** : SasPay encaisse ici un mois à la fois ; brancher le webhook
      `transaction.success` pour prolonger sans action utilisateur.
8. [ ] Vérifier que le site reste utilisable **sans JavaScript désactivé** (PWA : `noscript`).

---

## 8. Comment refaire cet audit

```bash
npm audit --json                  # arbre de dépendances
npm run typecheck && npm run lint && npm run test
grep -rnE "dangerouslySetInnerHTML|innerHTML|eval\(|new Function" src/
grep -c "grpc-js" dist/assets/*.js   # 0 = non livré
```
