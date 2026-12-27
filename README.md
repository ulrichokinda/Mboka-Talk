# Mboka Talk 🇨🇬🗣️

**Apprends l'anglais, même avec peu de connexion.**
Application PWA offline-first pensée pour les smartphones d'entrée de gamme d'Afrique
francophone : leçons courtes (audio + texte), répétition espacée, progression en français,
le tout **100 % hors-ligne** après le premier chargement (l'audio se met en cache à la première
écoute, avec repli sur la synthèse vocale). Première itération de la fiche projet
_Mboka Talk_ — le cap produit en cours (modules par métier panafricains, prix FCFA, mobile money)
est détaillé dans **[FICHE-PROJET.md](FICHE-PROJET.md)**.

> Projet autonome — ne dépend d'aucun autre dépôt. Stack : **React + TypeScript + Vite (PWA)**,
> Tailwind CSS, données locales **IndexedDB**. Léger : ~480 kB de JS au démarrage (149 kB gzip),
> chaque écran étant chargé à la demande ; installation PWA ≈ 1,3 Mo (audio mis en cache à la première écoute).

---

## 🚀 Lancer le projet

```bash
npm install        # une seule fois
npm run dev        # serveur de dev → http://localhost:5173
```

Autres commandes :

```bash
npm run build      # typecheck + build de production (dossier dist/, service worker généré)
npm run preview    # sert le build de production (teste le mode hors-ligne)
npm run typecheck  # vérification TypeScript seule
npm run lint       # ESLint (TypeScript + React)
npm run test       # tests unitaires Vitest (SRS, exercices, correcteur d'écrit, placement, streak/grâce…)
npm run check      # tout vérifier : typecheck + lint + code mort (knip) + tests + build
npm run format     # Prettier (sources)
npm run icons      # régénère les icônes PNG (public/icons)
npm run audio      # génère l'audio des écoutes progressives et des histoires (edge-tts, MP3 24 kHz)
npm run audio:sons # génère l'audio des fiches « Sons difficiles » (Kokoro-82M, voix britannique)
npm run audio:core # génère l'audio du tronc et des conversations guidées (Kokoro-82M, voix britannique)
```

> **Astuce mobile :** dans Chrome/Edge Android, ouvre l'app puis _Menu → Ajouter à l'écran
> d'accueil_. En production (`npm run build` + `npm run preview`), un **service worker**
> met l'app en cache : elle s'ouvre ensuite sans aucune connexion.

### Installer sur iPhone / iPad

Aucun compte Apple ni Mac n'est nécessaire : l'app s'installe comme une application, depuis
Safari.

1. Ouvrir l'adresse de l'app dans **Safari** (obligatoirement Safari : Chrome sur iOS ne sait pas
   installer une PWA).
2. Bouton **Partager** (le carré avec la flèche) → **Sur l'écran d'accueil** → *Ajouter*.
3. Lancer l'app depuis l'icône : elle s'ouvre en plein écran, sans barre d'adresse, avec son
   propre nom (« Mboka Talk ») et son icône 180 × 180.

Ce qui est déjà prévu pour iOS : balises `apple-mobile-web-app-*` (`index.html`), marge de la
zone sûre en haut et en bas (`env(safe-area-inset-*)` dans `index.css` et `BottomNav.tsx`), champs
à 16 px sur petit écran Safari (sinon Safari zoome à chaque saisie), fond sombre pendant le
rebond de défilement, et prononciation via la Web Speech API (`src/lib/tts.ts`, qui bascule sur le
moteur natif dans l'APK Android).

> ⚠️ iOS peut **purger le stockage** d'une application web non ouverte pendant plusieurs
> semaines : la progression locale (IndexedDB) est alors perdue pour cette installation. C'est
> une raison de plus pour activer les comptes Firebase (`VITE_FIREBASE_*`) quand c'est possible.
>
> Une **application App Store** (fichier `.ipa`) demanderait en plus un Mac avec Xcode et un
> compte Apple Developer (99 $/an) : elle n'est pas nécessaire pour utiliser Mboka Talk sur
> iPhone, la version installable ci-dessus suffit.

### Comptes & abonnement (facultatifs)

L'app fonctionne **sans aucune configuration**. Deux intégrations sont optionnelles
(copie `.env.example` → `.env`, fiche [§12](FICHE-PROJET.md)) :

- **Abonnement mensuel unique — 1 199 FCFA/mois** pour tous les packs (plus d'achat pack
  par pack). Sans service configuré, le checkout passe en **simulation** (aucun débit).

```bash
# Comptes réels — sinon : comptes locaux de démonstration (rien n'est envoyé)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=

# Service de paiement (proxy SasPay) — sinon : checkout en simulation (aucun débit)
VITE_PAYMENTS_API_URL=
```

> ⚠️ **La clé secrète SasPay (`sk_...`) ne doit jamais aller dans une variable `VITE_*`**
> (elle serait exposée au navigateur). Elle vit dans le service décrit par
> [server/README.md](server/README.md), qui crée le checkout, vérifie le paiement et reçoit
> les webhooks signés.

---

## ✅ Fonctionnalités V1 (correspondance avec la fiche projet)

| Fiche projet (MVP)                               | Implémentation                                                                                                                                                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Leçons courtes et progressives, audio + texte | Lecteur de leçon en 6 étapes : objectif → vocabulaire → phrases clés → dialogue mis en situation → test → bilan                                                                                                         |
| 2. Mode 100 % hors-ligne                         | Contenu embarqué dans l'app + service worker (prod) + toute la progression en IndexedDB                                                                                                                                 |
| 3. Répétition espacée simple                     | Système de 6 boîtes (Leitner) : délais 1, 2, 4, 7, 15, 30 jours — onglet **Réviser**. Généralisé à **tout le contenu** : vocabulaire, phrases, règles de grammaire, sons difficiles et expressions réelles (fiche §5.5) |
| 4. Suivi de progression basique                  | Streak quotidien, XP, niveaux, leçons complétées, activité sur 7 jours (onglet **Progrès**)                                                                                                                             |
| 5. Prononciation : audio natif à réécouter       | Boutons « écouter » partout via synthèse vocale anglaise (remplaçable par de vrais fichiers Opus/MP3)                                                                                                                   |
| 6. Interface en français, simple                 | Tout le parcours en français, grandes zones tactiles, peu d'icônes                                                                                                                                                      |
| 7. Contenu par métier (panafricain)              | 7 modules métiers (38 leçons) : chaque pack payant offre une **1re leçon gratuite** + une **fiche d'urgence**                                                                                                           |
| 8. Sons difficiles sans IA (Priorité 2)          | **23 fiches** pour francophones : 574 fichiers audio **préenregistrés** (2,88 Mo, téléchargeables par chapitre), paires lent / normal, QCM d'écoute, shadowing avec enregistrement local optionnel, mini-test — **zéro IA, zéro serveur** |
| 9. Tronc commun (Priorité 3)                     | Pack gratuit « Premiers pas » étendu à **12 leçons** (urgence/santé, mobile money, rendez-vous, méta-communication…) + **fiche d'urgence « quotidien »** (10 phrases)                                                   |
| 10. Grammaire progressive A1→C2 (Priorité 5)     | Parcours continu **6 niveaux A1→C2** (18 leçons nouvelles + 6 leçons modaux reclassées), déblocage à **80 % du niveau précédent**, encart « La règle » dans chaque leçon — onglet **Grammaire**                         |
| 11. Anglais parlé réel + culture (Priorité 5)    | Dictionnaire **35 expressions** (« What's up? », « No worries »…) avec registre + exemples, et **10 réflexes culturels** US/UK (miles/km, dollars/livres, formel/informel) — onglet **Grammaire**                       |
| 12. Streak tolérant + défi quotidien (Priorité 4) | **1 jour de grâce par semaine** (le streak ne casse pas), **défi du jour** sur l'accueil (+5 XP, une seule récompense/jour) : leçon du jour lun-ven, rejouer le samedi, sons le dimanche                                             |
| 13. Écoute progressive (Priorité 6, §6.1)        | **12 dialogues réels** (boutique, appel, réclamation, aéroport…), lecteur en 3 étapes (écoute libre → segmentée → aveugle), transcription cachée par défaut (préférence dans Réglages), **71 répliques MP3 préenregistrées** (+1,9 Mo, mises en cache à la première écoute, repli synthèse vocale) |
| 14. Écrit guidé (Priorité 6, §6.2)               | **18 missions réelles** (SMS, WhatsApp, e-mail) en 3 modes (fragments → trous → clavier libre), **correcteur 100 % local à règles** : checklist, pièges du francophone (« I will send to you »…), message modèle EN/FR |
| 15. Test de niveau initial (Priorité 6, §6.3)    | Au 1er lancement : **12 questions max, adaptatif** (écoute audio / vocabulaire / lecture), niveau **suggéré A1-A2-B1** qui oriente le plan de démarrage — sans jamais verrouiller                                        |

**Modèle économique simulé :** pack 1 « Premiers pas » (12 leçons — tronc commun) **gratuit**, pack 2
« Voyage & Entretien » (3 leçons) débloquable pour **1 500 FCFA**, et **7 modules métiers** à
**2 000 FCFA** chacun (leçon d'essai gratuite par pack) — pay-as-you-go, sans abonnement. Le
paiement réel passe par SasPay quand `VITE_PAYMENTS_API_URL` est configuré (Worker
`server/worker.js` : prix serveur, vérification, webhook signé, idempotence) ; sans configuration,
l'app reste en **mode simulation** (aucun débit).

**Suites livrées (décembre 2026) :** socle d'écriture de la communauté (Worker validateur, règles
Firestore fermées en écriture, App Check) ; **phrase du jour** communautaire dérivée des leçons ;
**console de modération** (`/moderation` : file de signalements, 4 actions d'un tap, journal 6 mois,
interrupteur `config/community`) ; **file hors-ligne** de la communauté ; **paiement SasPay**
durci et testé ; **audio préenregistré** du tronc et des conversations guidées ; **liens croisés**
leçon → Sons difficiles et 2 nouvelles fiches (**diphtongues**, **consonnes finales**) ;
**Corriger pour apprendre** (`/corriger`) ; **portfolio de preuves** exportable (`/portfolio`).

**Contenu actuel : 71 leçons + 23 fiches sons + 12 dialogues d'écoute + 18 missions d'écrit + 1 jeu de
quiz** — 15 leçons générales (12 gratuites en tronc commun : quotidien, santé/urgence, mobile
money, rendez-vous, méta-communication… + 3 payantes) + **6 leçons « Verbes modaux »** (can,
could, must, have to, should, may/might : cours + explications, gratuits, dans l'onglet
**Grammaire**) + **18 leçons de grammaire progressive** (A1 → C2 : BE, questions, temps,
conditionnels, phrasal verbs, registres, inversion, passif de presse, connecteurs, subjonctif
figé, idiomes, litote — onglet **Grammaire**) + **38 leçons métiers** en 7
modules pour toute l'Afrique francophone (Chauffeur, Sécurité / Vigile, Hôtellerie &
Restauration, Aéroport & Agents de bord, Vente & Commerce, Guides touristiques, Centres
d'appels) + **23 fiches « Sons difficiles »** (gratuit) avec audio préenregistré, paires,
QCM d'écoute, shadowing et mini-test + **12 dialogues d'écoute progressive** avec répliques MP3 + **18 missions d'écrit
guidé** (SMS / WhatsApp / e-mail, correcteur local) + le **jeu de quiz « Verbes modaux »**
(10 questions tirées d'un pool de 72, explications après chaque réponse, record sauvegardé,
gratuit, onglet Grammaire) + le **dictionnaire « anglais réel »** (35 expressions) + **10
réflexes culturels** US/UK (onglet Grammaire). La préparation cloud (Phase 3) est prête :
schéma Firestore, JSON d'import et fetch des exercices dans `firebase/`. Les exemples sont ancrés
dans plusieurs pays (Abidjan, Dakar…). L'audio des leçons et des questions de placement reste de
la synthèse vocale en attendant de vrais enregistrements ; les modules sons et écoute embarquent
de vrais fichiers MP3. Ajouter du contenu = éditer `src/data/lessons.ts`, `src/data/tronc.ts`,
`src/data/modaux.ts`, `src/data/grammar.ts`, `src/data/realEnglish.ts`, `src/data/culture.ts`,
`src/data/professions/`, `src/data/sounds-fiches.json`, `src/data/listening.ts`, `src/data/writing.ts`
et `src/data/placement.ts`.

---

## 🗂️ Structure

```
src/
├── data/lessons.ts        # contenu de base (packs + leçons) + assemblage des modules
├── data/tronc.ts          # tronc commun : 6 leçons quotidiennes (santé, numérique, rdv…)
├── data/modaux.ts         # pack « Verbes modaux » (6 leçons) + pool du jeu de quiz
├── data/grammar.ts        # grammaire progressive A1→C2 (6 niveaux, 24 leçons avec les modaux)
├── data/realEnglish.ts    # dictionnaire « anglais réel » (35 expressions, 3 registres)
├── data/culture.ts        # 10 réflexes culturels US/UK (unités, monnaie, politesse)
├── data/professions/      # les 7 modules métiers (un fichier par métier)
├── data/sounds-fiches.json # fiches « Sons difficiles » : 23 fiches remplies
├── data/fixToLearn.ts     # banque « Corriger pour apprendre » (phrases fautives anonymes)
├── data/sounds.ts         # charge les fiches JSON et expose les helpers du module sons
├── data/listening.ts      # écoute progressive : 12 dialogues réels (fiche §6.1)
├── data/writing.ts        # écrit guidé : 18 missions SMS/WhatsApp/e-mail (fiche §6.2)
├── data/placement.ts      # pool du test de niveau initial (fiche §6.3)
├── lib/
│   ├── storage.ts         # IndexedDB (avec repli localStorage) — offline-first
│   ├── srs.ts             # algorithme de répétition espacée (boîtes)
│   ├── exercises.ts       # génération auto des quiz / écoute / association
│   ├── tts.ts             # synthèse vocale anglaise (boutons « écouter »)
│   ├── soundAudio.ts      # lecture des fichiers audio du module sons (repli TTS)
│   ├── listenAudio.ts     # lecture des répliques des dialogues d'écoute (repli TTS)
│   ├── coreAudio.ts       # audio préenregistré du tronc et des conversations (repli TTS)
│   ├── communitySync.ts   # communauté : Worker validateur (ou Firestore en local)
│   ├── communityDaily.ts  # phrase du jour communautaire (banque des 90 phrases)
│   ├── communityOutbox.ts # file hors-ligne de la communauté
│   ├── moderation.ts      # signalements, journal, interrupteur général
│   ├── fixToLearn.ts      # logique « Corriger pour apprendre »
│   ├── portfolio.ts       # portfolio de preuves exportable
│   ├── soundLinks.ts      # liens croisés leçon → fiche son
│   ├── soundFiches.ts     # aides pures des fiches sons (statut, chemins audio, score)
│   ├── soundDownloads.ts  # téléchargement / suppression des audios par chapitre
│   ├── soundRecordings.ts # enregistrements shadowing en local (IndexedDB)
│   ├── writingCheck.ts    # correcteur d'écrit à règles : checklist + pièges (sans IA)
│   ├── placement.ts       # test de niveau adaptatif (12 questions max)
│   ├── daily.ts           # jour de grâce hebdo + défi du jour
│   ├── store.ts           # état global (XP, streak, cartes, réglages)
│   └── dates.ts           # helpers de dates
├── pages/                 # Accueil, Leçon, Sons, Réviser, Progrès, Packs, Grammaire, Réglages
│                          # + Anglais réel, Culture, Quiz modaux, Écoute (+ lecteur),
│                          #   Écrit (+ mission), Placement
├── components/            # nav, boutons audio…
└── types.ts
public/
├── manifest.webmanifest   # manifest PWA + icônes
├── audio/sounds-fiches/   # audio préenregistré des fiches sons (MP3 + manifest.json)
├── audio/core/            # audio préenregistré du tronc et des conversations (MP3 + manifest.json)
└── audio/listening/       # répliques des dialogues d'écoute (71 MP3 + manifest.json)
scripts/
├── gen-icons.mjs          # génère les icônes PNG (zéro dépendance)
├── gen-audio.mjs          # orchestrateur audio écoutes + histoires (npm run audio)
├── gen-sound-fiches-audio.mjs # audio des fiches sons (npm run audio:sons)
├── gen-core-audio.mjs     # audio du tronc et des conversations (npm run audio:core)
├── gen-sound-fiches-kokoro.py # synthèse locale Kokoro-82M (voix bf_emma)
├── gen-audio-edge.py      # synthèse edge-tts des fichiers MP3 (sons + écoutes)
└── verify.mjs             # test de parcours complet (Playwright, navigateur Edge/Chrome)
```

---

## 🧪 Tester automatiquement

**Tests unitaires** (algo SRS, génération d'exercices, couche de stockage) :

```bash
npm test
```

**Parcours de bout en bout** : `scripts/verify.mjs` parcourt l'app en **12 sections** (accueil →
leçon complète → persistance → révision → progression → packs → déblocage payant → session SRS →
sons difficiles → tronc commun → verbes modaux & quiz → grammaire A1→C2 → anglais réel & culture)
et prend des captures dans `scripts/artifacts/`.

```bash
npm run dev        # dans un terminal
node scripts/verify.mjs
```

Le script utilise Edge ou Chrome installé (`PW_CHANNEL=chrome` pour forcer Chrome ;
`npm install` a installé `playwright-chromium` en dev).

---

## 🤝 Communauté (dans l'appli, sans réseau social)

L'écran **`/communaute`** est le seul endroit où les apprenants se parlent. Trois onglets, et aucune
fonction de réseau social : pas de fil infini, pas de « like » public, pas de message privé, pas
d'annuaire, pas de photo, pas de numéro de téléphone.

| Onglet | Ce qu'on y fait |
| --- | --- |
| **Salon** | On écrit **une phrase** (140 caractères) dans un des trois salons — *Une phrase à corriger*, *Mon métier en anglais*, *Prononciation* — et un pair propose la version corrigée. Chaque salon porte une **consigne du jour**. |
| **Concours** | Un vrai rendez-vous hebdomadaire **par pays** : **10 questions imposées**, tirées des fiches et **les mêmes pour tout le monde** cette semaine. Score immédiat sur 10, avec l'explication, et **un seul passage**. Le tableau montre la **moyenne** des scores par pays, triée par **progression** — jamais un total, jamais un classement individuel. |
| **Cercles** | Les petits groupes de **2 à 5** apprenants reliés par un code à 6 caractères (écran historique, inchangé). |

**Règles tenues par le code** (`src/lib/community.ts`, testé) :

- **pseudo (3-20 caractères) + pays déclaré** dans une liste fermée — jamais un nom réel, jamais une
  position GPS, jamais un numéro ;
- **corriger, c'est éditer** : au plus **5 mots changés** (comparaison par sous-séquence commune) et
  une **raison dans une liste fermée** — aucun commentaire libre, c'est ce qui rend la modération
  tenable par une seule personne ;
- **quotas** : 5 publications et 3 corrections par jour et par appareil ;
- **filtre** : liens, e-mails, numéros (8 chiffres ou plus), identifiants d'autres réseaux et
  insultes évidentes sont refusés avec un message neutre ;
- **concours hebdomadaire** : 10 items tirés du contenu existant, **déterministes** à partir du
  lundi (`src/lib/weeklyContest.ts`) — deux téléphones voient les mêmes questions sans serveur ;
  un seul passage, score sur 10, et seule la note est publiée (jamais le détail des réponses) ;
- **un « merci » par personne**, un signalement masque le contenu, aucun compteur public.

**Hors-ligne** : on publie, on corrige et on accepte sans réseau ; tout repart en `arrayUnion` dès
que la connexion revient (aucun doublon possible). Le concours vit entièrement sur l'appareil
(questions, réponses, score dans la clé `weeklyContest`) : seul le score final part. Sans projet Firebase configuré, l'écran le dit
et tout reste sur l'appareil — voir `firebase/README.md`, puis
`firebase deploy --only firestore:rules` (les règles couvrent `communitySalons` et
`communityChallenges`).

---

## 📱 Application Android (APK)

L'app est livrée en **APK Android via [Capacitor](https://capacitorjs.com)** : le build Vite est
embarqué dans le paquet, donc **100 % hors-ligne dès l'installation**, sans serveur web à héberger.
`minSdk 24` (Android 7.0), cible API 36.

```bash
npm run android:keystore    # prérequis : crée la clé de signature (une seule fois)
npm run android:apk         # build web + sync + assembleRelease (APK signé)
npm run android:apk:debug   # variante debug, pour itérer
npm run android:install     # installe directement sur l'appareil branché en USB
npm run android:icons       # régénère mipmaps + écran de démarrage depuis le logo PWA
npm run android:run         # build + install + lancement sur l'appareil
```

L'APK produit : `android/app/build/outputs/apk/release/app-release.apk` (~15 Mo, signé, vérifié
avec `apksigner`).

**Signature.** La clé (`android/mbokatalk-release.jks`) et ses mots de passe
(`android/keystore.properties`) sont **ignorés par git** et créés une seule fois par machine :

```bash
npm run android:keystore
```

Le script **refuse d'écraser une clé existante** (changer de clé rendrait l'app non installable
par mise à jour) et n'affiche jamais les mots de passe — ils ne passent ni par la ligne de
commande ni par les logs. **Sauvegardez ces deux fichiers hors du dépôt.**

Sans `keystore.properties`, `assembleRelease` **échoue** avec un message explicite au lieu de
produire en silence un APK non signé et donc ininstallable (`-PallowUnsignedRelease` force un
build non signé si c'est réellement voulu). Pour une publication Play Store, utiliser une clé
gérée par Play App Signing et ne jamais versionner la clé locale.

**Différences avec la PWA web :**

| | Web (PWA) | APK (Capacitor) |
|---|---|---|
| Service worker | Enregistré (`autoUpdate`) | **Désactivé** — les assets sont déjà dans l'APK, un second cache doublerait le stockage et pourrait resservir du périmé |
| Hors-ligne | Cache du navigateur | **Natif**, dès le lancement |

---

## 🍎 Application iOS (iPhone / iPad)

Le projet Xcode est **versionné** (`ios/`) et prêt : il ne manque que la compilation, qui exige
**macOS + Xcode**. Il est impossible de produire un `.ipa` (ou même de faire tourner le
simulateur) sous Windows ou Linux — cette limite vient d'Apple, pas du projet. Le projet a été
généré et synchronisé, mais **jamais compilé ici** : le premier build se fera sur un Mac.

### Sur un Mac (une seule fois)

```bash
npm install
npm run ios          # build web + cap sync ios + icône et écran de lancement iOS
npm run ios:open     # ouvre ios/App/App.xcodeproj dans Xcode
```

Dans Xcode :

1. Sélectionner le projet **App** → onglet **Signing & Capabilities**.
2. **Team** : son identifiant Apple (un **compte gratuit suffit** pour installer sur son propre
téléphone). Xcode crée alors un profil « Personal Team ».
3. **Bundle Identifier** : `app.mbokatalk` est déjà pris par personne, mais si Xcode refuse,
   mettre `app.mbokatalk.<prénom>` — il doit être unique pour ce compte.
4. Brancher l'iPhone en USB, l'appareil apparaît en haut de la fenêtre → **Run** (▶).
5. Sur l'iPhone : **Réglages → Général → VPN et gestion de l'appareil** → faire confiance au
   profil du développeur. Sur iOS 16+, **Réglages → Confidentialité et sécurité → Mode
   développeur** doit être activé.

> Avec un compte gratuit, l'app installée **expire au bout de 7 jours** (il suffit de relancer
> Run). Le compte Apple Developer à 99 $/an ne devient nécessaire que pour TestFlight, l'App
> Store, ou plus de 3 apps installées à la fois.

### Sans Mac

- **Le plus simple : la PWA.** Safari → Partager → *Sur l'écran d'accueil* (voir la section
  « Installer sur iPhone »). Aucun build, aucun compte Apple, et c'est la même app.
- Un **Mac en location** (cloud) le temps d'un build, ou le Mac d'un proche : `git clone` +
  `npm install` + `npm run ios` suffisent.

### Ce qui est déjà réglé pour iOS

| Élément | Détail |
|---|---|
| Icône et lancement | `npm run ios:icons` (`scripts/gen-ios-assets.mjs`) remplace les visuels Capacitor par le logo et le fond ardoise Mboka Talk — 1024 × 1024 pour l'icône, 2732 × 2732 pour l'écran de lancement |
| Zones sûres | `contentInset: 'never'` dans `capacitor.config.ts` : le WKWebView occupe tout l'écran et `env(safe-area-inset-*)` prend le relais (encoche, barre gestuelle) |
| Thème | `UIUserInterfaceStyle = Dark` dans `Info.plist` : barre d'état et alertes natives sombres, comme l'app |
| Prononciation | `src/lib/tts.ts` détecte le natif et utilise le moteur TTS d'iOS au lieu de la Web Speech API |
| Offline | Assets embarqués dans l'app, comme l'APK Android |
| Signature applicative | — | Vérifiée par Android à chaque installation (clé de release) |

Le manifeste Android durcit le WebView : `allowBackup="false"` (la progression et les reçus ne
sont pas extractibles via `adb backup`), `usesCleartextTraffic="false"` et pas de débogage WebView
en release.

---

## 🔜 Pistes V2 (depuis la fiche projet)

- Reconnaissance vocale pour évaluer la prononciation (Web Speech API `SpeechRecognition`)
- ~~Packs métiers génériques~~ → **priorité 1 actuelle** : modules par métier pour toute l'Afrique francophone (chauffeur, sécurité, hôtellerie-restauration, aéroport & agents de bord, vente & commerce, guides touristiques, centres d'appels) — situations, vocabulaire et formats détaillés dans [FICHE-PROJET.md](FICHE-PROJET.md)
- Tuteur IA conversationnel, défis entre amis
- ~~Vrais fichiers audio natifs~~ → **fait pour « Sons difficiles » (574 MP3, voix britannique), les écoutes (71 répliques) et le tronc + les conversations guidées (208 MP3, voix britannique)** ; reste à faire pour les leçons métiers (voix locales anglophones en studio, réencodage Opus)
- Correction d'écrit assistée par IA (le correcteur local à règles reste la base offline)
- ~~Paiement mobile money réel + synchronisation de progression multi-appareils (Firebase)~~ → **fait (fiche §12)** : connexion/inscription Firebase (ou comptes locaux), **abonnement mensuel unique (1 199 FCFA) via une passerelle SasPay**, reçus et restauration d'achats, codes d'accès — l'encaissement réel ne s'active qu'une fois `VITE_PAYMENTS_API_URL` branché sur le service ([server/README.md](server/README.md)). Reste : synchronisation multi-appareils (Firestore).
