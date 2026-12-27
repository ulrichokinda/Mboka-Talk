# Firestore — collections `modal_verbs` et `circles`

Architecture documentaire pour la version connectée des « Verbes modaux » (Phase 3 de la fiche
projet : sync cloud optionnelle). En V1 l'app fonctionne **100 % hors-ligne** avec le contenu
local (`src/data/modaux.ts`) ; cette collection servira au contenu serveur : mises à jour de
cours sans republier l'app, nouveaux exercices, statistiques agrégées.

## 1. Schéma de collection

```
modal_verbs/                          (collection)
  {verbId}/                           (document — 1 modal ou catégorie)
    ├── id:            string         "can" — identifiant stable, = id du document
    ├── title:         string         "CAN — capacité et permission"
    ├── ipa:           string         "/kæn/"
    ├── difficulty:    "beginner" | "intermediate" | "advanced"
    ├── order:         number         ordre d'affichage dans le parcours (1, 2, 3…)
    ├── lesson:        map
    │    ├── rule_en:  string         la règle en anglais
    │    ├── rule_fr:  string         la règle expliquée en français
    │    ├── cases:    array<map>     cas d'utilisation
    │    │     ├── fn:    string     "Ability" | "Permission" | "Advice" | "Obligation"
    │    │    │                     | "Prohibition" | "Possibility" | "PoliteRequest"
    │    │    │                     | "AbsenceOfObligation"
    │    │     ├── label_fr: string  "Capacité" — étiquette affichée
    │    │     └── examples: array<map>
    │    │              ├── en: string "I can drive."
    │    │              └── fr: string "Je peux conduire."
    │    └── tip_fr:   string         l'astuce / l'erreur classique du francophone
    └── exercises:     array<map>     les exercices du modal
         ├── id:              string  "can-qcm-01" — UNIQUE dans toute la collection
         ├── type:            "mcq" | "fill" | "match"
         ├── difficulty:      "beginner" | "intermediate" | "advanced"
         ├── question:        string  intitulé (avec « ___ » pour le type fill)
         ├── options:         array<string>  QCM et association (≥ 2) ; [] pour fill
         ├── correct_answer:  string  la bonne réponse (une option, ou le mot du trou)
         ├── hint:            string  l'indice affiché sur demande (ne donne pas la réponse)
         ├── explanation_fr:  string  le POURQUOI, en français — affiché après réponse
         └── matches:         array<map>  type match uniquement
              ├── left:   string  "You should see a doctor."  (la phrase)
              ├── left_fr: string "Conseil santé"
              ├── right:  string  "Advice"                    (la fonction)
              └── right_fr: string "Conseil"
```

### Types d'exercices

| Type    | Mécanique                                        | Champs spécifiques     |
| ------- | ------------------------------------------------ | ---------------------- |
| `mcq`   | QCM : choisir parmi `options`                    | `options`, `correct_answer` |
| `fill`  | Texte à trou : `question` contient `___`, l'utilisateur tape ou choisit le mot | `correct_answer`, `options` peut servir de banque de mots |
| `match` | Association : lier chaque `matches[].left` à sa fonction `right` (Advice, Prohibition…) | `matches` |

### Conventions d'ids d'exercices

`{verb}-{type}-{nn}` — ex. `can-qcm-01`, `must-fill-02`, `should-match-01`.
Unique **au niveau de la collection** (le verbe est préfixé), stable (jamais réutilisé) :
les scores utilisateur référencent ces ids.

## 2. Pourquoi ce découpage

- **1 document = 1 modal** : la leçon et ses exercices se lisent en une seule requête
  (`getDoc`), le parcours « leçon puis exercices » est un fetch unique — optimal pour lire
  hors-ligne via la persistance Firestore.
- **Taille maîtrisée** : un document ≈ 3-6 Ko (limite Firestore : 1 Mo) — une douzaine de
  cas d'usage et 12 exercices tiennent largement.
- **Évolutivité** : ajouter un exercice = `arrayUnion` sur `exercises`, sans toucher la leçon.
  Ajouter un modal = nouveau document. Aucune migration.

## 3. Import du JSON

```bash
# Via la CLI Firebase (recommandé) :
npm i -g firebase-tools && firebase login
firebase firestore:import firebase/modal_verbs.json --project VOTRE_PROJET
```

Le fichier `modal_verbs.json` ici est un **export** au format de la CLI : chaque entrée
contient les champs du document et le stockage des timestamps/tableaux est natif. Pour un
import programmatique (script Admin SDK), lire chaque entrée et `setDoc(doc(db,
'modal_verbs', entry.id), entry)` — les champs sont déjà dans les types Firestore
(`map` → objet, `array<map>` → tableau d'objets).

## 4. Cercles d'échange (`circles`) — fiche §13.17.10

Collection utilisée par l'écran **Communauté** (`src/lib/circleSync.ts`). Un document = un cercle
de 2 à 5 apprenants, identifié par son code d'invitation (6 caractères non ambigus).

```
circles/{CODE}                        (document — CODE = 6 caractères A-Z/2-9)
  ├── name:      string            "Bacongo — mardi soir"
  ├── createdAt: string (ISO)
  ├── members:   array<map>        { id, name, joinedAt } — 5 maximum
  ├── messages:  array<map>        { id, authorId, authorName, text, at } — text ≤ 300
  └── updatedAt: timestamp         écrit par `serverTimestamp()`
```

### 4.1 Pas à pas : créer le projet gratuit et activer l'échange (une fois, ~10 min)

Aucune carte bancaire n'est demandée. Le palier gratuit de Firestore (50 000 lectures et
20 000 écritures **par jour**) couvre très largement des cercles de 5 personnes.

**A. Créer le projet**

1. Ouvrir <https://console.firebase.google.com/> avec le compte Google du projet, puis
   **Créer un projet**.
2. Nom : `mboka-talk` (le nom libre est sans importance). **Désactiver Google Analytics** —
   inutile ici, et cela évite d'accepter des conditions supplémentaires.
3. Attendre « Votre nouveau projet est prêt » → **Continuer**.

**B. Activer la connexion anonyme** (c'est elle qui permet d'écrire sans e-mail ni numéro)

1. Menu de gauche → **Build → Authentication** → **Commencer**.
2. Onglet **Sign-in method** → **Anonyme** → basculer sur **Activer** → **Enregistrer**.
3. Ne rien activer d'autre pour l'instant : les cercles n'ont besoin que de ça.

**C. Créer la base Firestore**

1. Menu de gauche → **Build → Firestore Database** → **Créer une base de données**.
2. Emplacement : `europe-west1` (le plus proche du Congo parmi les régions proposées).
3. Mode : **Production** (les règles ci-dessous, seules, ouvrent ce qui doit l'être).

**D. Relier l'app au projet**

1. Roue dentée → **Paramètres du projet** → onglet **Général** → descendre à **Vos applications**.
2. Cliquer l'icône **Web** `</>`, surnom `mboka-talk-web` (pas de Firebase Hosting) → **Enregistrer**.
3. La console affiche un bloc `firebaseConfig` : recopier les 6 valeurs dans le fichier `.env` du
   projet, à la racine (créer le fichier en copiant `.env.example` si besoin) :

```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=mboka-talk.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=mboka-talk
VITE_FIREBASE_STORAGE_BUCKET=mboka-talk.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef
```

> Ces 6 valeurs sont **publiques** par nature (elles partent dans le navigateur) : la sécurité vient
> des règles du point E, pas du secret. Ne jamais mettre ici la clé SasPay (§12.2).

**E. Déployer les règles de sécurité** (sans elles, tout le monde peut tout lire)

Les règles sont versionnées dans `firebase/firestore.rules`. Une seule fois :

```bash
npm i -g firebase-tools   # déjà installé sur ce poste
firebase login            # ouvre le navigateur, choisir le même compte Google
firebase deploy --only firestore:rules --config firebase/firebase.json --project mboka-talk
```

Le terminal doit finir par `✔ Deploy complete!`. Vérifier dans la console → **Firestore → Règles**
que le texte affiché est bien celui du fichier.

**F. Redémarrer l'app et vérifier à deux appareils**

1. Arrêter puis relancer `npm run dev` (les variables `VITE_*` ne sont lues qu'au démarrage).
2. Ouvrir **Communauté** : la bannière ambre « échange entre téléphones inactif » doit avoir
   disparu. Si elle reste, c'est l'étape B ou E qui manque.
3. Sur le téléphone 1 : **Créer mon cercle**, noter le code (ex. `KX4-9RT`).
4. Sur le téléphone 2 (ou un autre navigateur, ou une fenêtre de navigation privée — il faut un
   stockage séparé) : **Rejoindre avec un code**, saisir le code.
5. Les deux écrans doivent afficher **2/5 apprenants** avec les deux prénoms, et un message envoyé
   d'un côté apparaît de l'autre en une à deux secondes.
6. Couper les données du téléphone 2, écrire un message : il s'affiche avec ⏳ et la mention
   « 1 message en attente d'envoi ». Rallumer les données : le message arrive seul sur le
téléphone 1, sans rien renvoyer à la main.

**Essai sans créer de projet** (facultatif, pour développeur) : l'émulateur local reproduit Auth et
Firestore avec les mêmes règles, sur `127.0.0.1`. Il faut Java (déjà présent sur ce poste).

```bash
# terminal 1
firebase emulators:start --only auth,firestore --config firebase/firebase.json --project demo-mboka
# terminal 2 — VITE_FIREBASE_EMULATOR=1 pointe l'app vers 127.0.0.1:9099 et :8080 sous le faux projet demo-mboka
VITE_FIREBASE_EMULATOR=1 npx vite --port 5199
```

Ne jamais laisser `VITE_FIREBASE_EMULATOR=1` dans un build publié : la valeur est lue au build et
partirait dans le bundle.

### 4.2 Détails d'implémentation

- **Connexion anonyme obligatoire** : `src/lib/circleSync.ts` appelle `signInAnonymously` avant la
  première lecture. Activer *Authentication → Sign-in method → Anonyme* dans la console, sinon
  l'échange entre téléphones reste inactif (l'app le dit à l'écran et continue en local).
- **Aucune donnée personnelle** : pas d'e-mail, pas de numéro, pas de position. Un prénom choisi par
  l'apprenant, un code, des messages courts.
- **Écritures en fusion** (`setDoc(..., { merge: true })` + `arrayUnion`) : deux téléphones qui
  écrivent en même temps ne s'effacent pas.
- **Pas d'annuaire** : aucun `list` autorisé — on ne peut lire un cercle qu'en connaissant son code.

### Règles de sécurité (versionnées dans `firebase/firestore.rules`)

Ne pas recopier ces règles à la main : le fichier `firebase/firestore.rules` est la source de
vérité, déployée à l'étape E (`firebase deploy --only firestore:rules`). En résumé :

- `get` et `create`/`update` exigent une session (même anonyme) et un code au bon format ;
- 5 membres et 200 messages maximum, vérifiés à chaque écriture ;
- `list` et `delete` interdits : aucun annuaire, donc on ne trouve un cercle qu'en connaissant
  son code ;
- `communitySalons` et `communityChallenges` : lecture seule pour l'app (comptes
  authentifiés) ; **toute écriture directe est refusée** — seul le Worker
  `server/community-worker.js` (compte de service) valide et écrit le contenu
  communautaire (voir `server/README.md` § 6) ;
- `config/community` : lisible par les comptes connectés, écriture admin uniquement
  (interrupteur général de la communauté) ;
- tout le reste de la base est fermé (`match /{document=**} { allow read, write: if false }`).

> La taille du texte (`text ≤ 300`) est bornée côté app (`sanitizeMessage`) ; Firestore ne sait pas
> vérifier la longueur d'un champ imbriqué dans un tableau. Si la communauté grandit, la parade est
> un document par message (`circles/{code}/messages/{id}`) — inutile à 5 personnes par cercle.

## 5. Règles de sécurité (à déployer avec la collection)

```
match /modal_verbs/{verbId} {
  // Lecture publique (le contenu de cours est public) ; écriture admin uniquement.
  allow read: if true;
  allow write: if request.auth != null && request.auth.token.admin == true;
}
```

## 6. Consommation côté app (voir `fetch-modal-exercises.ts`)

- **V1 actuelle (offline)** : contenu local `src/data/modaux.ts` — aucun changement.
- **Phase 3 (connectée)** : ce module remplace la source locale derrière un simple flag ;
  la persistance offline de Firestore (`enableIndexedDbPersistence`) garde l'app utilisable
  sans réseau, dans l'esprit « offline-first » de Mboka Talk.
- La sélection aléatoire de 5 questions se fait **côté client** (Fisher-Yates) — zéro lecture
  supplémentaire, zéro coût serveur (priorité de la fiche projet : pas de backend temps réel).
