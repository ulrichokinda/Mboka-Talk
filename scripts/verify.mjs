// Vérification fonctionnelle Mboka Talk (V1) — à lancer après `npm run dev`.
// Parcourt : accueil -> leçon 1 complète -> persistance -> page révision -> packs.
import { chromium } from 'playwright-chromium';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/';
const OUT = 'scripts/artifacts';

const errors = [];
const logs = [];

// En local on utilise Edge (déjà installé sur Windows). En CI (Linux) aucun
// navigateur système n'existe : PW_CHANNEL="" fait utiliser le Chromium
// embarqué par playwright-chromium.
const channel = process.env.PW_CHANNEL ?? 'msedge';
const browser = await chromium.launch(channel ? { channel } : {});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  else logs.push(`${msg.type()}: ${msg.text()}`);
});
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));

function ok(label) {
  console.log(`  ✓ ${label}`);
}
function fail(label, extra = '') {
  console.log(`  ✗ ${label} ${extra}`);
  errors.push(label + ' ' + extra);
}
async function clickButton(text, { exact = false } = {}) {
  const btn = page.getByRole('button', { name: text, exact });
  await btn.first().waitFor({ state: 'visible', timeout: 8000 });
  await btn.first().click();
}
async function readKV(key) {
  return page.evaluate(
    (k) =>
      new Promise((resolve) => {
        const req = indexedDB.open('mboka-talk');
        req.onsuccess = () => {
          try {
            const tx = req.result.transaction('kv', 'readonly');
            const get = tx.objectStore('kv').get(k);
            get.onsuccess = () => resolve(get.result);
            get.onerror = () => resolve(null);
          } catch {
            resolve(null);
          }
        };
        req.onerror = () => resolve(null);
      }),
    key,
  );
}
const readProgress = () => readKV('progress');
const readSettings = () => readKV('settings');

// ---------------------------------------------------------------------------
// Parcours de leçon « méthode Wlingua » : explication → pratique immédiate.
// Les questions ont 5 formats, on les traite donc en fonction de ce qu'on voit.
// ---------------------------------------------------------------------------

/** Répond à la question de leçon affichée, puis passe à la suivante. */
async function answerLessonQuestion() {
  const input = page.locator('input[aria-label="Écris en anglais…"]');
  if ((await input.count()) > 0) {
    // Saisie libre : on écrit volontairement une réponse fausse (le retour doit s'afficher).
    await input.first().fill('zzz');
  } else if ((await page.getByText('Touche les mots dans le bon ordre').count()) > 0) {
    // Remise en ordre : on vide la banque de mots (les jetons choisis sont bleus).
    for (let i = 0; i < 20; i++) {
      const bank = page.locator('button.bg-sand-50');
      if ((await bank.count()) === 0) break;
      await bank.first().click();
    }
  } else {
    // Choix multiple, écoute ou texte à trous : la première option.
    await page.locator('button.btn-outline').first().click();
  }
  const verify = page.getByRole('button', { name: 'Vérifier' });
  if ((await verify.count()) > 0) await verify.first().click();
  const cont = page.getByRole('button', { name: 'Continuer' });
  await cont.first().waitFor({ state: 'visible', timeout: 8000 });
  await cont.first().click();
  await page.waitForTimeout(120);
}

/**
 * Déroule une leçon entière depuis son écran d'objectif jusqu'au bilan.
 * Retourne true si une question de révision cumulative a été rencontrée
 * (contrat de la méthode Wlingua : on revoit les blocs précédents).
 */
async function completeLesson() {
  let sawReview = false;
  for (let guard = 0; guard < 100; guard++) {
    if ((await page.getByText('Révision', { exact: true }).count()) > 0) sawReview = true;
    if ((await page.getByText('Leçon terminée').count()) > 0) return sawReview;
    const cont = page.getByRole('button', { name: 'Continuer' });
    if ((await cont.count()) > 0) {
      await cont.first().click();
      await page.waitForTimeout(120);
      continue;
    }
    const start = page.getByRole('button', { name: 'Commencer' });
    if ((await start.count()) > 0) {
      await start.first().click();
      await page.waitForTimeout(120);
      continue;
    }
    await answerLessonQuestion();
  }
  throw new Error('Parcours de leçon non terminé (boucle)');
}

/**
 * Joue tout le karaoké d'une chanson (toutes les lignes, en mode hors-ligne/TTS).
 * La 1re session répond mal exprès puis RETIENT la correction affichée : c'est
 * ainsi qu'on peut, en rejouant, prouver que les points et le record se gagnent.
 */
async function playKaraoke({ answers = null, learn = false } = {}) {
  const learned = [];
  for (let guard = 0; guard < 60; guard++) {
    if ((await page.getByRole('button', { name: 'Terminer' }).count()) > 0) return learned;
    const inputs = page.locator(
      'input[placeholder="Mot manquant…"], input[placeholder="Mot anglais…"]',
    );
    const n = await inputs.count();
    if (n > 0) {
      const first = learned.length === 0;
      for (let i = 0; i < n; i++) {
        const value = first && answers ? (answers[i] ?? 'zz') : 'zz';
        await inputs.nth(i).fill(value);
      }
      await page.getByRole('button', { name: 'Vérifier' }).first().click();
      if (first && learn) {
        // La correction « La réponse : mot · mot » révèle les mots à retrouver.
        const line = page.getByText(/La réponse :/);
        if ((await line.count()) > 0) {
          const text = (await line.first().innerText()).replace(/^.*La réponse\s*:\s*/, '');
          learned.push(...text.split('·').map((w) => w.trim()).filter(Boolean));
        }
      }
    }
    const next = page.getByRole('button', { name: /La chanson continue|Voir mon score/ });
    if ((await next.count()) > 0) {
      await next.first().click();
      await page.waitForTimeout(150);
      continue;
    }
    const manual = page.getByRole('button', { name: 'Suivant' });
    if ((await manual.count()) > 0) {
      await manual.first().click();
      await page.waitForTimeout(150);
      continue;
    }
    await page.waitForTimeout(150);
  }
  throw new Error('Karaoké non terminé (boucle)');
}

await page.goto(BASE);
await page.waitForSelector('text=Mboka', { timeout: 15000 });
console.log('\n1. Accueil');
ok('accueil affiché');
await page.screenshot({ path: `${OUT}/01-accueil.png` });

// --- Leçon 1 complète (parcours « méthode Wlingua », fiche §5) ---
console.log('\n2. Leçon 1 « Se présenter » — parcours Wlingua');
await clickButton('Se présenter');
await page.waitForSelector('text=Objectif de la leçon');
ok('écran objectif affiché');
await clickButton('Commencer');
await page.waitForSelector('text=Vocabulaire');
ok('premier bloc de vocabulaire (3 mots) affiché');
await clickButton('Continuer');
await page.waitForSelector('text=Question 1 /');
ok('question IMMÉDIATE sur ce qu’on vient de voir (méthode Wlingua)');
await page.screenshot({ path: `${OUT}/02a-lecon-question.png` });

await answerLessonQuestion();
const sawReview = await completeLesson();
if (sawReview) ok('révision cumulative rencontrée dans le parcours');
else fail('aucune question de révision cumulative');
await page.waitForSelector('text=Leçon terminée');
ok('écran « Leçon terminée » affiché');
const scoreLine = await page.getByText(/bonnes réponses/).count();
if (scoreLine > 0) ok('bilan : score de bonnes réponses affiché');
else fail('bilan : score absent');
await page.screenshot({ path: `${OUT}/02-lecon-finie.png` });

// persistance
const prog = await readProgress();
if (prog && Object.keys(prog.completedLessons ?? {}).length >= 1)
  ok('progression persistée (IndexedDB)');
else fail('progression non persistée', JSON.stringify(prog));

const fin = page.getByRole('link', { name: /Terminer/ });
await fin.first().waitFor({ state: 'visible', timeout: 8000 });
await fin.first().click();
await page.waitForSelector('text=Continuer');
await page.waitForTimeout(400);
const homeHasStreak = await page.getByText(/1 jour/).count();
if (homeHasStreak > 0) ok('streak visible sur l’accueil');
else fail('streak non visible');
await page.screenshot({ path: `${OUT}/03-accueil-apres-lecon.png` });

// --- Révision ---
console.log('\n3. Révision');
await page.goto(BASE + '#/review');
await page.waitForTimeout(600);
const due = await page.getByText(/carte/).count();
const emptyState = await page.getByText('Rien à réviser').count();
if (due > 0 || emptyState > 0) ok('page révision accessible');
else fail('page révision inattendue');
if (emptyState === 0) {
  // nouvelle carte due seulement demain -> état vide attendu ; vérifier la carte sinon
  const flip = page.getByText('Voir la réponse');
  if ((await flip.count()) > 0) {
    await clickButton('Voir la réponse');
    await page.waitForSelector('text=Bien', { timeout: 5000 });
    ok('carte retournée (traduction affichée)');
    await clickButton('Bien');
    await page.waitForTimeout(300);
  }
}
await page.screenshot({ path: `${OUT}/04-revision.png` });

// --- Progression ---
console.log('\n4. Progression');
await page.goto(BASE + '#/progress');
await page.waitForSelector('text=Ma progression');
ok('page progression affichée');
const xpShown = await page.getByText(/XP/).count();
if (xpShown > 0) ok('XP affichée');
await page.screenshot({ path: `${OUT}/05-progression.png` });

// --- Packs & modules métiers ---
console.log('\n5. Packs & modules métiers');
await page.goto(BASE + '#/packs');
await page.waitForSelector('text=Packs de leçons');
ok('page packs affichée');
const moduleHeading = await page.getByText(/Modules métiers/).count();
if (moduleHeading > 0) ok('section « Modules métiers » visible');
else fail('modules métiers absents de la page packs');
for (const t of [
  'Chauffeur',
  'Sécurité',
  'Hôtellerie',
  'Aéroport',
  'Vente & Commerce',
  'Guides touristiques',
  'Centres d’appels',
]) {
  const n = await page.getByText(t).count();
  if (n > 0) ok(`module « ${t} » visible`);
  else fail(`module « ${t} » introuvable`);
}
const subscribeCta = await page.getByRole('button', { name: /S’abonner — .*FCFA\/mois/ }).count();
if (subscribeCta >= 3) ok(`${subscribeCta} packs payants avec l’abonnement mensuel (paywall visible)`);
else fail('packs payants attendus manquants', `${subscribeCta}`);
await page.screenshot({ path: `${OUT}/06-packs.png` });

// --- 6. Essai gratuit puis déblocage du pack « Voyage & Entretien » ---
console.log('\n6. Essai gratuit + déblocage payant (simulation FCFA)');
// 1re leçon d'un pack payant : accessible sans déblocage
await page.goto(BASE + '#/lesson/l-ville');
await page.waitForSelector('text=Objectif de la leçon', { timeout: 8000 });
const freeBanner = await page.getByText(/essai gratuite du pack/i).count();
if (freeBanner > 0) ok('1re leçon gratuite : bannière d’essai affichée');
else fail('bannière d’essai gratuite absente');
// les leçons suivantes restent verrouillées
await page.goto(BASE + '#/lesson/l-aeroport');
await page.waitForSelector('text=Leçon verrouillée', { timeout: 8000 });
ok('leçon non-essai verrouillée avant déblocage');
// idem sur un module métier : leçon 1 accessible, leçon 2 verrouillée
await page.goto(BASE + '#/lesson/ch-1-accueil');
await page.waitForSelector('text=Objectif de la leçon', { timeout: 8000 });
ok('leçon d’essai du module Chauffeur accessible');
await page.goto(BASE + '#/lesson/ch-2-prix');
await page.waitForSelector('text=Leçon verrouillée', { timeout: 8000 });
ok('leçon 2 du module Chauffeur verrouillée');

// Abonnement mensuel unique (fiche §12.2) : compte requis, puis paiement SIMULÉ
// (aucun service de paiement configuré) qui ouvre TOUS les packs.
await page.goto(BASE + '#/packs');
await page.waitForSelector('text=Packs de leçons');
await page.getByRole('button', { name: /S’abonner — .*FCFA\/mois/ }).first().click();
await page.waitForSelector('text=S’abonner — tous les packs', { timeout: 5000 });
ok('modale d’abonnement affichée');
await page.waitForSelector('text=Se connecter / m’inscrire', { timeout: 5000 });
ok('compte requis avant l’achat (fiche §12.4)');
await clickButton('Se connecter / m’inscrire');
await page.waitForSelector('text=Se connecter', { timeout: 8000 });
await clickButton('Je n’ai pas de compte — m’inscrire');
await page.waitForSelector('text=Créer un compte', { timeout: 8000 });
await page.locator('input[type="email"]').fill(`e2e-${Date.now()}@mboka.test`);
await page.locator('input[type="password"]').fill('motdepasse123');
await clickButton('Créer mon compte');
await page.waitForSelector('text=Packs de leçons', { timeout: 8000 });
ok('compte de démonstration créé (local, aucun serveur) — retour sur les packs');
await page.getByRole('button', { name: /S’abonner — .*FCFA\/mois/ }).first().click();
await page.waitForSelector('text=S’abonner — tous les packs', { timeout: 5000 });
await page.getByRole('button', { name: /S’abonner pour/ }).first().click();
await page.waitForSelector('text=Abonnement actif !', { timeout: 10000 });
ok('paiement simulé : abonnement actif');
await clickButton('Plus tard');
await page.waitForTimeout(400);
const stillPaywalled = await page.getByRole('button', { name: /S’abonner — .*FCFA\/mois/ }).count();
if (stillPaywalled === 0) ok('tous les packs ouverts par l’abonnement');
else fail('packs encore verrouillés après abonnement', `${stillPaywalled}`);
// ouvrir une leçon profonde du pack 2 (débloqué par l’abonnement)
await page.goto(BASE + '#/lesson/l-entretien');
await page.waitForSelector('text=Objectif de la leçon', { timeout: 8000 });
ok('leçon profonde accessible avec l’abonnement');
await page.goto(BASE + '#/packs');
await page.waitForTimeout(300);

// --- 7. Révision SRS avec carte échue ---
console.log('\n7. Révision SRS (carte échue injectée)');
await page.evaluate(
  () =>
    new Promise((resolve) => {
      const d = new Date();
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const req = indexedDB.open('mboka-talk');
      req.onsuccess = () => {
        const tx = req.result.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(
          [
            {
              id: 'vocab:test:0',
              kind: 'vocab',
              lessonId: 'l-se-presenter',
              en: 'hello',
              fr: 'bonjour',
              box: 0,
              dueAt: key,
              reviews: 0,
              lapses: 0,
            },
          ],
          'srs',
        );
        tx.oncomplete = () => resolve();
      };
    }),
);
await page.goto(BASE + '#/review');
await page.reload();
await page.waitForSelector('text=hello', { timeout: 8000 });
ok('carte due affichée');
await clickButton('Voir la réponse');
await page.waitForSelector('text=bonjour', { timeout: 5000 });
ok('traduction révélée');
await clickButton('Bien');
await page.waitForSelector('text=Séance terminée', { timeout: 8000 });
ok('séance de révision terminée');
await page.screenshot({ path: `${OUT}/07-revision-srs.png` });

// --- 8. Module « Sons difficiles » (gratuit, zéro IA vocale) ---
console.log('\n8. Sons difficiles (préenregistré, offline)');
await page.goto(BASE + '#/packs');
await page.waitForSelector('text=Sons difficiles', { timeout: 8000 });
ok('section « Sons difficiles » visible sur la page packs');
const soundRows = await page
  .locator('section')
  .filter({ hasText: 'Sons difficiles' })
  .locator('a')
  .count();
if (soundRows >= 9) ok('les 9 sons sont listés');
else fail('les 9 sons ne sont pas tous listés', `${soundRows} lignes`);
// audio préenregistré accessible (hors-ligne après 1re ouverture)
const audioRes = await page.request.get(BASE + 'audio/sounds/th/think.mp3');
if (audioRes.status() === 200) ok('fichier audio préenregistré accessible (th/think.mp3)');
else fail('fichier audio préenregistré introuvable', `HTTP ${audioRes.status()}`);
const manifestRes = await page.request.get(BASE + 'audio/sounds/manifest.json');
if (manifestRes.status() === 200) ok('manifest audio accessible');
else fail('manifest audio introuvable', `HTTP ${manifestRes.status()}`);

await page.goto(BASE + '#/sound/th');
await page.waitForSelector('text=Le « th » : think / this', { timeout: 8000 });
ok('page son « th » ouverte');
await clickButton('Commencer');
await page.waitForSelector('text=Écoute la paire', { timeout: 8000 });
ok('étape « Écoute la paire » (paires A/B)');
await clickButton('Continuer');

// quiz de discrimination : 5 questions à 2 options
await page.waitForSelector('text=Discrimination', { timeout: 8000 });
ok('étape « Discrimination »');
for (let q = 1; q <= 5; q++) {
  const opt = page.locator('button.btn-outline').first();
  await opt.waitFor({ state: 'visible', timeout: 8000 });
  await opt.click();
  const nxt = page.getByRole('button', { name: /Question suivante|Voir mon bilan/ });
  await nxt.first().waitFor({ state: 'visible', timeout: 8000 });
  await nxt.first().click();
}

await page.waitForSelector('text=Mots d’exemple', { timeout: 8000 });
ok('étape « Mots d’exemple »');
await clickButton('Continuer');

// shadowing : auto-évaluation, cocher toutes les phrases
await page.waitForSelector('text=Shadowing', { timeout: 8000 });
ok('étape « Shadowing »');
const shadowBtns = page.getByRole('button', { name: /J’ai répété/ });
const nShadow = await shadowBtns.count();
if (nShadow >= 3) ok(`${nShadow} phrases de shadowing listées`);
else fail('phrases de shadowing insuffisantes', `${nShadow}`);
for (let i = 0; i < nShadow; i++) await shadowBtns.nth(i).click();
await clickButton('Continuer');
await page.waitForSelector('text=Son travaillé', { timeout: 8000 });
ok('écran « Son travaillé » affiché');
const prog2 = await readProgress();
if (prog2 && prog2.soundsCompleted && prog2.soundsCompleted.th)
  ok('son « th » enregistré dans la progression (+15 XP)');
else fail('son « th » non enregistré', JSON.stringify(prog2?.soundsCompleted));
await page.screenshot({ path: `${OUT}/08-sons-difficiles.png` });

// --- 9. Tronc commun (fiche §3) : pack gratuit étendu + leçon quotidienne ---
console.log('\n9. Tronc commun (fiche projet §3)');
await page.goto(BASE + '#/packs');
await page.waitForSelector('text=Packs de leçons', { timeout: 8000 });
// fiche d'urgence « quotidien » visible sur le pack gratuit
const dailySheet = await page
  .locator('section, div')
  .filter({ hasText: 'Fiche d’urgence du quotidien' })
  .count();
if (dailySheet > 0) ok('fiche d’urgence « quotidien » présente sur le pack gratuit');
else fail('fiche d’urgence « quotidien » absente');
const summary = await page.getByText('10 phrases à connaître').count();
if (summary >= 1) ok('fiche d’urgence : 10 phrases listées');
else fail('fiche d’urgence : phrases manquantes');
// les 6 nouvelles leçons du tronc sont jouables (liens présents)
for (const t of [
  'Urgences : demander de l’aide',
  'Chez le médecin et à la pharmacie',
  'Téléphone, WhatsApp et mobile money',
  'Heures, jours et rendez-vous',
  'Commander à manger',
  'Comprendre et se faire comprendre',
]) {
  const n = await page.getByRole('link', { name: new RegExp(t) }).count();
  if (n > 0) ok(`leçon tronc « ${t} » listée`);
  else fail(`leçon tronc « ${t} » absente`);
}

// leçon « Urgences » menée au bout (pipeline complet)
await page.goto(BASE + '#/lesson/t-urgence');
await page.waitForSelector('text=Objectif de la leçon', { timeout: 8000 });
ok('leçon « Urgences : demander de l’aide » ouverte');
await clickButton('Commencer');
await clickButton('Continuer');
await page.waitForSelector('text=Question 1 /', { timeout: 8000 });
ok('exercices immédiats de la leçon tronc');
await completeLesson();
await page.waitForSelector('text=Leçon terminée', { timeout: 8000 });
ok('leçon « Urgences » terminée (bilan affiché)');
const prog3 = await readProgress();
if (prog3 && prog3.completedLessons && prog3.completedLessons['t-urgence'])
  ok('leçon tronc enregistrée dans la progression');
else fail('leçon tronc non enregistrée', JSON.stringify(prog3?.completedLessons));
await page.screenshot({ path: `${OUT}/09-tronc-commun.png` });

// --- 10. Verbes modaux (onglet Grammaire : cours + jeu de quiz) ---
console.log('\n10. Verbes modaux (grammaire + jeu de quiz)');
await page.goto(BASE + '#/grammar');
await page.waitForSelector('text=Grammaire', { timeout: 8000 });
ok('onglet « Grammaire » affiché');
const modauxPack = await page.getByText('Verbes modaux').count();
if (modauxPack > 0) ok('cours « Verbes modaux » visible sur la page Grammaire');
else fail('cours « Verbes modaux » introuvable sur Grammaire');
// les modaux ne sont plus dans Packs (déplacés)
await page.goto(BASE + '#/packs');
await page.waitForSelector('text=Packs de leçons', { timeout: 8000 });
const modauxInPacks = await page.getByText('Verbes modaux').count();
if (modauxInPacks === 0) ok('les modaux ne sont plus dans Packs (déplacés)');
else fail('les modaux apparaissent encore dans Packs');
await page.goto(BASE + '#/grammar');
await page.waitForSelector('text=Grammaire', { timeout: 8000 });
const quizCard = await page.getByText(/Quiz Verbes modaux/).count();
if (quizCard > 0) ok('carte du jeu de quiz visible');
else fail('carte du jeu de quiz introuvable');

// leçon « CAN » menée au bout (cours + exercices auto-générés)
await page.goto(BASE + '#/lesson/m-can');
await page.waitForSelector('text=Objectif de la leçon', { timeout: 8000 });
ok('leçon « CAN » ouverte (cours + explications)');
await clickButton('Commencer');
await clickButton('Continuer');
await page.waitForSelector('text=Question 1 /', { timeout: 8000 });
ok('exercices immédiats de la leçon modaux');
await completeLesson();
await page.waitForSelector('text=Leçon terminée', { timeout: 8000 });
ok('leçon « CAN » terminée (bilan affiché)');
const prog4 = await readProgress();
if (prog4 && prog4.completedLessons && prog4.completedLessons['m-can'])
  ok('leçon modaux enregistrée dans la progression');
else fail('leçon modaux non enregistrée', JSON.stringify(prog4?.completedLessons));

// jeu de quiz : 10 questions, réponses + explications, score final
await page.goto(BASE + '#/quiz/modaux');
await page.waitForSelector('text=Quiz — Verbes modaux', { timeout: 8000 });
ok('page du jeu de quiz ouverte');
for (let i = 0; i < 10; i++) {
  const opt = page.locator('button.btn-outline').first();
  await opt.waitFor({ state: 'visible', timeout: 8000 });
  await opt.click();
  // explication pédagogique affichée après chaque réponse
  const expl = await page.getByText(/Bonne réponse|Bien joué|bonne réponse/i).count();
  if (i === 0 && expl === 0) fail('explication pédagogique absente après la 1re réponse');
  const nxt = page.getByRole('button', { name: /Question suivante|Voir mon score/ });
  await nxt.first().waitFor({ state: 'visible', timeout: 8000 });
  await nxt.first().click();
}
await page
  .getByText(/bonnes réponses/)
  .first()
  .waitFor({ state: 'visible', timeout: 8000 });
ok('écran de score affiché (10 questions jouées)');
const prog5 = await readProgress();
if (prog5 && typeof prog5.modalQuizBest === 'number')
  ok(`record du quiz sauvegardé (${prog5.modalQuizBest}/10)`);
else fail('record du quiz non sauvegardé', JSON.stringify(prog5?.modalQuizBest));
await page.screenshot({ path: `${OUT}/10-quiz-modaux.png` });
// rejouer une partie (nouveau tirage)
await clickButton('Rejouer');
await page.waitForSelector('text=Question 1 / 10', { timeout: 8000 });
ok('partie relancée (nouveau tirage)');

// --- 11. Grammaire progressive A1 → B2 (fiche §5.2) ---
console.log('\n11. Grammaire progressive A1 → B2');
await page.goto(BASE + '#/grammar');
await page.waitForSelector('text=Grammaire', { timeout: 8000 });
for (const h of [
  'A1 · Fondations',
  'A2 · Passé, futur et modaux',
  'B1 · Travail et nuance',
  'B2 · Précision',
]) {
  const n = await page.getByText(h).count();
  if (n > 0) ok(`niveau « ${h} » affiché`);
  else fail(`niveau « ${h} » introuvable`);
}
// la leçon A1 ouvre et affiche la règle grammaticale à l'écran
await page.goto(BASE + '#/lesson/g-a1-be');
await page.waitForSelector('text=Objectif de la leçon', { timeout: 8000 });
const ruleBox = await page.getByText(/La règle/).count();
if (ruleBox > 0) ok('la règle grammaticale est affichée dans l’intro');
else fail('encart « La règle » absent de la leçon');
await clickButton('Commencer');
await clickButton('Continuer');
await page.waitForSelector('text=Question 1 /', { timeout: 8000 });
ok('exercices immédiats de la leçon de grammaire');
await completeLesson();
await page.waitForSelector('text=Leçon terminée', { timeout: 8000 });
ok('leçon de grammaire terminée (bilan affiché)');
const prog6 = await readProgress();
if (prog6 && prog6.completedLessons && prog6.completedLessons['g-a1-be'])
  ok('leçon de grammaire enregistrée dans la progression');
else fail('leçon de grammaire non enregistrée', JSON.stringify(prog6?.completedLessons));
await page.screenshot({ path: `${OUT}/11-grammaire.png` });

// --- 12. Anglais réel + réflexes culturels (fiche §5.3/§5.4) ---
console.log('\n12. Anglais réel & réflexes culturels');
await page.goto(BASE + '#/real-english');
await page.waitForSelector('text=Anglais réel', { timeout: 8000 });
ok('page « Anglais réel » ouverte');
const whatsUp = await page.getByText(/what.?s up/i).count();
if (whatsUp > 0) ok('expressions réelles affichées');
else fail('dictionnaire d’expressions vide');
const addBtn = page.getByRole('button', { name: /Réviser cette expression/ }).first();
await addBtn.waitFor({ state: 'visible', timeout: 8000 });
await addBtn.click();
await page.waitForSelector('text=Dans ta révision', { timeout: 8000 });
ok('expression ajoutée à la révision SRS (carte real:)');
await page.screenshot({ path: `${OUT}/12-anglais-reel.png` });
await page.goto(BASE + '#/culture');
await page.waitForSelector('text=Réflexes culturels', { timeout: 8000 });
ok('page « Réflexes culturels » ouverte');
for (const t of ['Miles', 'Dollars', 'Formel']) {
  const n = await page.getByText(new RegExp(t, 'i')).count();
  if (n > 0) ok(`réflexe culturel « ${t} » présent`);
  else fail(`réflexe culturel « ${t} » absent`);
}
await page.screenshot({ path: `${OUT}/12-culture.png` });

// --- 13. Chansons : karaoké synchronisé (fiche §11.2/§11.3) ---
console.log('\n13. Chansons : karaoké synchronisé (LingoClip / Sounter)');
await page.goto(BASE + '#/songs');
await page.waitForSelector('text=Apprendre par les chansons', { timeout: 8000 });
ok('liste des chansons affichée');
await page.locator('a[href*="#/songs/"]').first().click();
await page.waitForSelector('text=Lancer le karaoké synchronisé', { timeout: 8000 });
ok('fiche chanson ouverte (lignes clés, expressions, vidéo)');
await clickButton('Lancer le karaoké synchronisé');
await page.waitForSelector('text=Ma difficulté', { timeout: 8000 });
ok('écran de démarrage du karaoké : la difficulté est au choix');
for (const level of ['Débutant', 'Intermédiaire', 'Avancé', 'Expert']) {
  const n = await page.getByRole('button', { name: level, exact: true }).count();
  if (n > 0) ok(`palier « ${level} » proposé`);
  else fail(`palier « ${level} » absent`);
}
await clickButton('Avancé');
await clickButton('Lancer le karaoké');
await page.waitForSelector('text=à retrouver', { timeout: 8000 });
const blanks = await page
  .locator('input[placeholder="Mot manquant…"], input[placeholder="Mot anglais…"]')
  .count();
if (blanks === 3) ok('palier Avancé : 3 mots masqués à retrouver');
else fail('nombre de mots masqués inattendu', `${blanks}`);
const band = await page.getByText(/Karaoké ·/).count();
if (band > 0) ok('bande de paroles synchronisée affichée avec le score');
else fail('bande de paroles absente');
await page.screenshot({ path: `${OUT}/13-karaoke.png` });
// 1re session : tout est faux → 0 point, et un mot masqué ne doit PAS être lisible.
const maskedInBand = await page.getByText('____').count();
if (maskedInBand >= 3) ok('mots masqués réellement cachés dans la bande de paroles');
else fail('les mots masqués restent lisibles dans la bande', `${maskedInBand}`);
const answers = await playKaraoke({ learn: true });
if (answers.length === 3) ok(`correction affichée et retenue (${answers.join(' · ')})`);
else fail('correction de la 1re ligne non lisible', `${answers.length}`);
await page.getByText(/points/).first().waitFor({ state: 'visible', timeout: 8000 });
ok('score final du karaoké affiché');
const zeroScore = await page.getByText('0 points').count();
if (zeroScore > 0) ok('session ratée : 0 point (aucun record volé)');
const noRecord = await page.getByText(/Nouveau record personnel/).count();
if (noRecord === 0) ok('pas de record annoncé pour une session à 0 point');
else fail('record annoncé à tort pour 0 point');

// 2e session : on rejoue et on retrouve la 1re ligne → les points et le record arrivent.
await clickButton('Rejouer');
await playKaraoke({ answers });
await page.getByText(/\d+ points/).first().waitFor({ state: 'visible', timeout: 8000 });
const scored = await page.getByText(/[1-9]\d* points/).count();
if (scored > 0) ok('rejouer avec les bons mots rapporte des points');
else fail('aucun point gagné malgré les bons mots');
const newRecord = await page.getByText(/Nouveau record personnel/).count();
if (newRecord > 0) ok('meilleur score personnel annoncé');
else fail('record personnel non affiché');
await page.screenshot({ path: `${OUT}/13b-karaoke-score.png` });
const settings = await readSettings();
if (settings && settings.songDifficulty === 'avance') ok('difficulté choisie mémorisée (réglage)');
else fail('difficulté non mémorisée', JSON.stringify(settings?.songDifficulty));
await page.getByRole('button', { name: 'Terminer' }).first().click();
await page.waitForSelector('text=Compréhension ·', { timeout: 8000 });
ok('enchaînement sur le travail du vocabulaire de la chanson');
const progKaraoke = await readProgress();
const bestKey = Object.keys(progKaraoke?.songKaraokeBest ?? {})[0];
if (bestKey) ok(`meilleur score karaoké persisté (${bestKey} : ${progKaraoke.songKaraokeBest[bestKey]} pts)`);
else fail('meilleur score karaoké non persisté', JSON.stringify(progKaraoke?.songKaraokeBest));

console.log('\n=== Résumé ===');
if (errors.length === 0) {
  console.log('AUCUNE ERREUR — parcours V1 validé ✓');
} else {
  console.log(`${errors.length} problème(s) :`);
  for (const e of errors) console.log(' - ' + e);
}
console.log('\nLogs navigateur (extraits) :');
for (const l of logs.slice(0, 15)) console.log(' ' + l);

await browser.close();
process.exit(errors.length > 0 ? 1 : 0);
