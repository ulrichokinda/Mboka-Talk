// Interface française — langue de repli (fiche §8.1).
//
// Ce dictionnaire ne contient QUE des clés réellement demandées par l'interface :
// une clé qu'aucun écran n'utilise ne peut jamais s'afficher, c'est du code mort.
// Le contenu pédagogique reste EN/FR (fiche §8.6 : traduire l'anglais à
// apprendre n'a pas de sens pédagogique).
//
// Ajouter une langue = créer src/i18n/<lang>.ts avec les mêmes clés et
// l'enregistrer dans LANGUAGES. Toute clé absente retombe sur le français.

export const fr: Record<string, string> = {
  // Navigation permanente (BottomNav)
  'nav.home': 'Accueil',
  'nav.path': 'Parcours',
  'nav.review': 'Réviser',
  'nav.grammar': 'Grammaire',
  'nav.stories': 'Histoires',
  'nav.packs': 'Packs',
  'nav.settings': 'Réglages',

  // Accueil
  'home.songs': 'Apprendre par les chansons',
  'home.songs.desc':
    'Gospel, rap, RnB, chants populaires : écoute, suis les lignes clés, ralentis, puis révise le vocabulaire.',
  'songs.online': 'Vidéo : connexion requise',

  // Parcours de leçon (méthode Wlingua : explication → pratique immédiate)
  'lesson.notFound': 'Leçon introuvable.',
  'lesson.home': 'Retour à l’accueil',
  'lesson.quit': 'Quitter la leçon',
  'lesson.start': 'Commencer',
  'lesson.continue': 'Continuer',
  'lesson.back': 'Retour',
  'lesson.check': 'Vérifier',
  'lesson.progress': '{pct}%',
  'lesson.block': 'Étape {part} / {total}',
  'lesson.question': 'Question {n} / {total}',
  'lesson.duration': '{min} min',
  'lesson.goalLabel': 'Objectif',
  'lesson.situationLabel': 'Mise en situation',
  'lesson.tip': 'Astuce',
  'lesson.rule': 'La règle',
  'lesson.ruleTable': 'Table de conjugaison de ce temps',
  'lesson.cardCount':
    '💪 À la fin : {words} mots et {phrases} phrases ajoutés à ta révision personnelle.',
  'lesson.step.goal': 'Objectif de la leçon',
  'lesson.step.vocab': 'Vocabulaire',
  'lesson.step.phrases': 'Phrases clés',
  'lesson.step.dialogue': 'Mise en situation',
  'lesson.step.practice': 'À toi de jouer',
  'lesson.step.review': 'Révision',
  'lesson.replay': 'Réécouter',
  'lesson.reset': 'Effacer',
  'lesson.input.placeholder': 'Écris en anglais…',
  'lesson.correct': 'Bien joué !',
  'lesson.wrong': 'Pas tout à fait.',
  'lesson.answerIs': 'Bonne réponse : {answer}',
  'lesson.q.choice': 'Comment dit-on « {fr} » en anglais ?',
  'lesson.q.type': 'Écris en anglais : « {fr} »',
  'lesson.q.blank': 'Complète la phrase : « {sentence} »',
  'lesson.q.order': 'Remets les mots dans l’ordre — {fr}',
  'lesson.order.placeholder': 'Touche les mots dans le bon ordre',
  'lesson.q.listen': 'Écoute et choisis le sens de la phrase',
  'lesson.feedback.word': '« {fr} » = « {en} ».',
  'lesson.feedback.phrase': '« {en} » = {fr}',
  'lesson.feedback.example': 'Exemple : « {en} » — {fr}',
  'lesson.locked.title': 'Leçon verrouillée',
  'lesson.locked.desc':
    'Cette leçon fait partie du pack « {pack} ». L’abonnement mensuel ouvre tous les packs d’un coup — depuis l’onglet Packs.',
  'lesson.locked.cta': 'S’abonner — tous les packs',
  'lesson.preview': 'Leçon d’essai gratuite du pack « {pack} »',
  'lesson.preview.cta': 'S’abonner',
  'lesson.done.title': 'Leçon terminée !',
  'lesson.done.score': '{correct}/{total} bonnes réponses',
  'lesson.done.xp': '+{xp} XP · {cards} cartes dans ta révision personnelle',
  'lesson.done.review': 'Réviser maintenant',
  'lesson.done.home': 'Terminer',
  'lesson.done.hint':
    'Tes nouvelles cartes sont prêtes : réviser maintenant ancre mieux. Ensuite, la répétition espacée te les rappellera au bon moment.',
};
