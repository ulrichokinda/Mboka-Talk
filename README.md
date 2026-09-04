# Mboka Talk 🇨🇬🗣️

**Apprends l'anglais, même avec peu de connexion.**
Application PWA offline-first pensée pour les smartphones d'entrée de gamme d'Afrique
francophone : leçons courtes (audio + texte), répétition espacée, progression en français,
le tout **100 % hors-ligne** après le premier chargement. Première itération de la fiche projet
_Mboka Talk_ — le cap produit en cours (modules par métier panafricains, prix FCFA, mobile money)
est détaillé dans **[FICHE-PROJET.md](FICHE-PROJET.md)**.

> Projet autonome — ne dépend d'aucun autre dépôt. Stack : **React + TypeScript + Vite (PWA)**,
> Tailwind CSS, données locales **IndexedDB**. Léger : ~230 kB de JS (72 kB gzip) à l'installation.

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
npm run test       # tests unitaires Vitest (SRS, génération d'exercices, stockage)
npm run format     # Prettier (sources)
npm run icons      # régénère les icônes PNG (public/icons)
npm run audio      # génère l'audio du module « Sons difficiles » (edge-tts, MP3 24 kHz)
```

> **Astuce mobile :** dans Chrome/Edge Android, ouvre l'app puis _Menu → Ajouter à l'écran
> d'accueil_. En production (`npm run build` + `npm run preview`), un **service worker**
> met l'app en cache : elle s'ouvre ensuite sans aucune connexion.

---

## ✅ Fonctionnalités V1 (correspondance avec la fiche projet)

| Fiche projet (MVP)                               | Implémentation                                                                                                                                                                                               |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1. Leçons courtes et progressives, audio + texte | Lecteur de leçon en 6 étapes : objectif → vocabulaire → phrases clés → dialogue mis en situation → test → bilan                                                                                              |
| 2. Mode 100 % hors-ligne                         | Contenu embarqué dans l'app + service worker (prod) + toute la progression en IndexedDB                                                                                                                      |
| 3. Répétition espacée simple                     | Système de 6 boîtes (Leitner) : délais 1, 2, 4, 7, 15, 30 jours — onglet **Réviser**                                                                                                                         |
| 4. Suivi de progression basique                  | Streak quotidien, XP, niveaux, leçons complétées, activité sur 7 jours (onglet **Progrès**)                                                                                                                  |
| 5. Prononciation : audio natif à réécouter       | Boutons « écouter » partout via synthèse vocale anglaise (remplaçable par de vrais fichiers Opus/MP3)                                                                                                        |
| 6. Interface en français, simple                 | Tout le parcours en français, grandes zones tactiles, peu d'icônes                                                                                                                                           |
| 7. Contenu par métier (panafricain)              | 7 modules métiers (38 leçons) : chaque pack payant offre une **1re leçon gratuite** + une **fiche d'urgence**                                                                                                |
| 8. Sons difficiles sans IA (Priorité 2)          | 9 sons prioritaires pour francophones : 165 fichiers audio **préenregistrés** (1,9 Mo, précachés hors-ligne), paires à écouter, quiz de discrimination, shadowing auto-évalué — **zéro micro, zéro serveur** |
| 9. Tronc commun (Priorité 3)                     | Pack gratuit « Premiers pas » étendu à **12 leçons** (urgence/santé, mobile money, rendez-vous, méta-communication…) + **fiche d'urgence « quotidien »** (10 phrases)                                        |

**Modèle économique simulé :** pack 1 « Premiers pas » (12 leçons — tronc commun) **gratuit**, pack 2
« Voyage & Entretien » (3 leçons) débloquable pour **1 500 FCFA**, et **7 modules métiers** à
**2 000 FCFA** chacun (leçon d'essai gratuite par pack) — pay-as-you-go, sans abonnement. Le
paiement réel (Orange Money / MTN MoMo / Wave / Airtel Money) est prévu en Phase 3.

**Contenu actuel : 53 leçons + 9 sons** — 15 leçons générales (12 gratuites en tronc commun :
quotidien, santé/urgence, mobile money, rendez-vous, méta-communication… + 3 payantes) +
**38 leçons métiers** en 7 modules pour toute l'Afrique francophone (Chauffeur, Sécurité /
Vigile, Hôtellerie & Restauration, Aéroport & Agents de bord, Vente & Commerce, Guides
touristiques, Centres d'appels) + **9 sons prioritaires** (module « Sons difficiles », gratuit)
avec audio préenregistré. Les exemples sont ancrés dans plusieurs pays (Abidjan, Dakar…).
L'audio des leçons reste de la synthèse vocale en attendant de vrais enregistrements ; le module
sons, lui, embarque de vrais fichiers MP3. Ajouter du contenu = éditer `src/data/lessons.ts`,
`src/data/tronc.ts`, `src/data/professions/` et `src/data/sounds.ts`.

---

## 🗂️ Structure

```
src/
├── data/lessons.ts        # contenu de base (packs + leçons) + assemblage des modules
├── data/tronc.ts          # tronc commun : 6 leçons quotidiennes (santé, numérique, rdv…)
├── data/professions/      # les 7 modules métiers (un fichier par métier)
├── data/sounds.ts         # module « Sons difficiles » : 9 sons (paires, mots, shadowing)
├── lib/
│   ├── storage.ts         # IndexedDB (avec repli localStorage) — offline-first
│   ├── srs.ts             # algorithme de répétition espacée (boîtes)
│   ├── exercises.ts       # génération auto des quiz / écoute / association
│   ├── tts.ts             # synthèse vocale anglaise (boutons « écouter »)
│   ├── soundAudio.ts      # lecture des fichiers audio du module sons (repli TTS)
│   ├── soundQuiz.ts       # quiz de discrimination auditive (sans IA)
│   ├── store.ts           # état global (XP, streak, cartes, réglages)
│   └── dates.ts           # helpers de dates
├── pages/                 # Accueil, Leçon, Sons, Réviser, Progrès, Packs, Réglages
├── components/            # nav, boutons audio…
└── types.ts
public/
├── manifest.webmanifest   # manifest PWA + icônes
└── audio/sounds/          # audio préenregistré du module sons (165 MP3 + manifest.json)
scripts/
├── gen-icons.mjs          # génère les icônes PNG (zéro dépendance)
├── gen-audio.mjs          # orchestrateur audio du module sons (npm run audio)
├── gen-audio-edge.py      # synthèse edge-tts des fichiers MP3
└── verify.mjs             # test de parcours complet (Playwright, navigateur Edge/Chrome)
```

---

## 🧪 Tester automatiquement

**Tests unitaires** (algo SRS, génération d'exercices, couche de stockage) :

```bash
npm test
```

**Parcours de bout en bout** : `scripts/verify.mjs` parcourt l'app (accueil → leçon complète →
persistance → révision → progression → packs → déblocage payant → session SRS) et prend des
captures dans `scripts/artifacts/`.

```bash
npm run dev        # dans un terminal
node scripts/verify.mjs
```

Le script utilise Edge ou Chrome installé (`PW_CHANNEL=chrome` pour forcer Chrome ;
`npm install` a installé `playwright-chromium` en dev).

---

## 📱 Passer sur Android (prochaine étape)

Le brief cible Android 7+ sous 30-50 Mo. Le plus court chemin depuis cette PWA :
[**Capacitor**](https://capacitorjs.com) — `npm i @capacitor/core @capacitor/cli @capacitor/android`,
`npx cap init`, `npx cap add android`, puis `npm run build && npx cap sync`.
Le service worker et IndexedDB fonctionnent tels quels dans la WebView Android.

---

## 🔜 Pistes V2 (depuis la fiche projet)

- Reconnaissance vocale pour évaluer la prononciation (Web Speech API `SpeechRecognition`)
- ~~Packs métiers génériques~~ → **priorité 1 actuelle** : modules par métier pour toute l'Afrique francophone (chauffeur, sécurité, hôtellerie-restauration, aéroport & agents de bord, vente & commerce, guides touristiques, centres d'appels) — situations, vocabulaire et formats détaillés dans [FICHE-PROJET.md](FICHE-PROJET.md)
- Tuteur IA conversationnel, défis entre amis
- ~~Vrais fichiers audio natifs~~ → **fait pour le module « Sons difficiles »** (165 MP3 précachés) ; reste à faire pour les leçons métiers (voix locales anglophones en studio, réencodage Opus)
- Paiement mobile money réel + synchronisation de progression multi-appareils (Firebase)
