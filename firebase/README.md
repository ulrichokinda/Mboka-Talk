# Firestore — collection `modal_verbs`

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

## 4. Règles de sécurité (à déployer avec la collection)

```
match /modal_verbs/{verbId} {
  // Lecture publique (le contenu de cours est public) ; écriture admin uniquement.
  allow read: if true;
  allow write: if request.auth != null && request.auth.token.admin == true;
}
```

## 5. Consommation côté app (voir `fetch-modal-exercises.ts`)

- **V1 actuelle (offline)** : contenu local `src/data/modaux.ts` — aucun changement.
- **Phase 3 (connectée)** : ce module remplace la source locale derrière un simple flag ;
  la persistance offline de Firestore (`enableIndexedDbPersistence`) garde l'app utilisable
  sans réseau, dans l'esprit « offline-first » de Mboka Talk.
- La sélection aléatoire de 5 questions se fait **côté client** (Fisher-Yates) — zéro lecture
  supplémentaire, zéro coût serveur (priorité de la fiche projet : pas de backend temps réel).
