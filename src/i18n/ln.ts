// Interface en lingala (fiche §8.1 — pilote RD Congo / Congo-Brazzaville).
//
// Mêmes clés que le français, et RIEN de plus : une clé qu'aucun écran ne
// demande ne s'affichera jamais. Traductions à faire valider par des locuteurs
// natifs avant diffusion large ; toute clé absente retombe sur le français.

export const ln: Record<string, string> = {
  // Navigation permanente (BottomNav)
  'nav.home': 'Ekati',
  'nav.path': 'Nzela',
  'nav.review': 'Kosolola lisusu',
  'nav.grammar': 'Mokoli',
  'nav.stories': 'Bamayemi',
  'nav.packs': 'Bipacki',
  'nav.settings': 'Bobongisi',

  // Accueil
  'home.songs': 'Koyekola na nzembo',
  'home.songs.desc':
    'Gospel, rap, RnB, nzembo ya bato : yoka, landa makomi ya nzembo, kitisa mbala, mpe botali maloba.',
  'songs.online': 'Vidéo : internet esengeli',

  // Parcours ya matéya (méthode Wlingua : malimbolo → masano ya mbala moko)
  'lesson.notFound': 'Matéya emonani te.',
  'lesson.home': 'Kozonga na ekati',
  'lesson.quit': 'Kobima na matéya',
  'lesson.start': 'Kobanda',
  'lesson.continue': 'Kokoba',
  'lesson.back': 'Kozonga',
  'lesson.check': 'Kotala',
  'lesson.progress': '{pct}% ya mosala',
  'lesson.block': 'Etapa {part} kati na {total}',
  'lesson.question': 'Motuna {n} kati na {total}',
  'lesson.duration': '{min} miniti',
  'lesson.goalLabel': 'Mokano',
  'lesson.situationLabel': 'Esika ya solosolo',
  'lesson.tip': 'Toli',
  'lesson.rule': 'Mibeko',
  'lesson.ruleTable': 'Table ya conjugation ya ntango oyo',
  'lesson.cardCount': '💪 Na suka : {words} maloba mpe {phrases} mafraze ekokota na botali na yo.',
  'lesson.step.goal': 'Mokano ya matéya',
  'lesson.step.vocab': 'Maloba ya sika',
  'lesson.step.phrases': 'Mafraze ya ntina',
  'lesson.step.dialogue': 'Esika ya solosolo',
  'lesson.step.practice': 'Esika na yo',
  'lesson.step.review': 'Botali lisusu',
  'lesson.replay': 'Yoka lisusu',
  'lesson.reset': 'Kolimwisa',
  'lesson.input.placeholder': 'Koma na lingɛlɛ́za…',
  'lesson.correct': 'Kitoko !',
  'lesson.wrong': 'Ezali malamu te.',
  'lesson.answerIs': 'Eyano ya malamu : {answer}',
  'lesson.q.choice': 'Ndenge nini bakolobaka « {fr} » na lingɛlɛ́za ?',
  'lesson.q.type': 'Koma na lingɛlɛ́za : « {fr} »',
  'lesson.q.blank': 'Kokokisa fraze : « {sentence} »',
  'lesson.q.order': 'Tia maloba na molongo ya malamu — {fr}',
  'lesson.order.placeholder': 'Finá maloba na molongo ya malamu',
  'lesson.q.listen': 'Yoka mpe pona ntina ya fraze',
  'lesson.feedback.word': '« {fr} » ezali « {en} ».',
  'lesson.feedback.phrase': '« {en} » ezali {fr}',
  'lesson.feedback.example': 'Ndakisa : « {en} » — {fr}',
  'lesson.locked.title': 'Matéya ekangami',
  'lesson.locked.desc':
    'Matéya oyo ezali na packi « {pack} ». Abonnement ya sanza efungolaka bapacki nyonso — na onglet Packs.',
  'lesson.locked.cta': 'Kosomba abonnement — bapacki nyonso',
  'lesson.preview': 'Matéya ya essai ya ofele ya packi « {pack} »',
  'lesson.preview.cta': 'Kosomba abonnement',
  'lesson.done.title': 'Matéya esili !',
  'lesson.done.score': '{correct}/{total} biyano ya malamu',
  'lesson.done.xp': '+{xp} XP · {cards} bákarate na botali na yo',
  'lesson.done.review': 'Kotala sikoyo',
  'lesson.done.home': 'Kosuka',
  'lesson.done.hint':
    'Bákarate na yo ya sika ezali pona yo : kotala sikoyo esungaka kokanga na motó. Sima, répétition espacée ekosakola yango na ntango ya malamu.',
};
