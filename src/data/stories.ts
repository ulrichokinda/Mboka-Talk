// Histoires courtes (fiche §10) : créations originales ou adaptations libres de
// contes traditionnels du domaine public (orature ouest-africaine) — jamais de
// reproduction de recueils littéraires sous droit (§10.1 point 4). Vocabulaire
// du corpus, structures alignées sur la grammaire progressive (§5.2), ancrage
// culturel fort (prénoms, FCFA, mobile money, la traite du matin).

import type { Story } from '../types';
// Extension explicite : `scripts/gen-audio.mjs` importe ce module directement
// avec Node (type stripping natif), qui n'invente pas les extensions .ts.
import { SOURCED_STORIES } from './storiesSourced.ts';

// Histoires originales/contes adaptés — écrits et calibrés pour Mboka Talk.
const ORIGINAL_STORIES: Story[] = [
  // ==================== Niveau A1 ====================
  {
    id: 'st-a1-marche-matin',
    title: { en: 'The Market at Six', fr: 'Le marché à six heures' },
    origin: { kind: 'original', note: 'original' },
    level: 'a1',
    intro: 'Le premier jour de Chantal au marché d’Adjamé. Vocabulaire : accueil, prix, nombres.',
    paragraphs: [
      {
        en: 'Chantal is seventeen. She sells fabric with her aunt. The market opens at six.',
        fr: 'Chantal a dix-sept ans. Elle vend du tissu avec sa tante. Le marché ouvre à six heures.',
      },
      {
        en: 'At six, the market is noisy. Women carry big baskets. Motorbikes pass fast.',
        fr: 'À six heures, le marché est bruyant. Des femmes portent de grands paniers. Des motos passent vite.',
      },
      {
        en: 'A client comes. He is Mr Kofi. He wants yellow fabric.',
        fr: 'Un client arrive. C’est M. Kofi. Il veut du tissu jaune.',
      },
      {
        en: '"How much is it?" he asks. "Five thousand francs," says Chantal. She is happy.',
        fr: '« C’est combien ? » demande-t-il. « Cinq mille francs, » dit Chantal. Elle est contente.',
      },
      {
        en: 'He pays with mobile money. "Thank you, come again!" she says.',
        fr: 'Il paie par mobile money. « Merci, revenez ! » dit-elle.',
      },
    ],
    glossary: [
      { en: 'fabric', fr: 'le tissu' },
      { en: 'noisy', fr: 'bruyant' },
      { en: 'baskets', fr: 'les paniers' },
      { en: 'client', fr: 'le client' },
      { en: 'mobile money', fr: 'le paiement mobile' },
    ],
    questions: [
      { q: 'Où travaille Chantal ?', options: ['Au marché', 'À l’hôpital', 'À l’école'], answer: 'Au marché', explain: '« She sells fabric with her aunt » — au marché d’Adjamé.' },
      { q: 'À quelle heure le marché ouvre-t-il ?', options: ['À six heures', 'À huit heures', 'À dix heures'], answer: 'À six heures', explain: '« The market opens at six. »' },
      { q: 'Que veut M. Kofi ?', options: ['Du tissu jaune', 'Du riz', 'Un téléphone'], answer: 'Du tissu jaune', explain: '« He wants yellow fabric. »' },
      { q: 'Comment le client paie-t-il ?', options: ['Par mobile money', 'En euros', 'Il ne paie pas'], answer: 'Par mobile money', explain: '« He pays with mobile money. »' },
    ],
    relatedLessons: ['l-ville', 'ch-2-prix'],
  },
  {
    id: 'st-a1-lelievre-faim',
    title: { en: 'The Hare and the Season of Hunger', fr: 'Le lièvre et la saison de faim' },
    origin: { kind: 'folktale', note: 'conte traditionnel d’Afrique de l’Ouest, adaptation libre' },
    level: 'a1',
    intro: 'Un petit animal, une grande faim, une leçon de sagesse. Conte du Sahel adapté.',
    paragraphs: [
      {
        en: 'In the dry season, food is rare. The hare is hungry. He walks all day.',
        fr: 'En saison sèche, la nourriture est rare. Le lièvre a faim. Il marche toute la journée.',
      },
      {
        en: 'He sees a big mango tree. The mangoes are high. Very high.',
        fr: 'Il voit un grand manguier. Les mangues sont hautes. Très hautes.',
      },
      {
        en: 'The tortoise passes. "Help me," says the hare. The tortoise says nothing.',
        fr: 'La tortue passe. « Aide-moi, » dit le lièvre. La tortue ne dit rien.',
      },
      {
        en: 'The hare jumps. One, two, three times. He falls. The tortoise laughs.',
        fr: 'Le lièvre saute. Une, deux, trois fois. Il tombe. La tortue rit.',
      },
      {
        en: '"Wait for the wind," she says. At night, the wind blows. Two mangoes fall. The hare understands: patience is strength.',
        fr: '« Attends le vent, » dit-elle. La nuit, le vent souffle. Deux mangues tombent. Le lièvre comprend : la patience est une force.',
      },
    ],
    glossary: [
      { en: 'dry season', fr: 'la saison sèche' },
      { en: 'rare', fr: 'rare' },
      { en: 'hungry', fr: 'affamé' },
      { en: 'jumps', fr: 'saute' },
      { en: 'wind', fr: 'le vent' },
      { en: 'patience', fr: 'la patience' },
    ],
    questions: [
      { q: 'Quelle saison est-ce dans l’histoire ?', options: ['La saison sèche', 'La saison des pluies', 'L’hiver'], answer: 'La saison sèche', explain: '« In the dry season, food is rare. »' },
      { q: 'Pourquoi le lièvre ne prend-il pas les mangues ?', options: ['Elles sont trop hautes', 'L’arbre est gardé', 'Il n’aime pas ça'], answer: 'Elles sont trop hautes', explain: '« The mangoes are high. Very high. »' },
      { q: 'Qui aide le lièvre ?', options: ['La tortue, avec un conseil', 'Le lion', 'Personne'], answer: 'La tortue, avec un conseil', explain: '« Wait for the wind, » she says.' },
      { q: 'Quelle est la leçon du conte ?', options: ['La patience est une force', 'Il faut sauter plus haut', 'Les mangues sont bonnes'], answer: 'La patience est une force', explain: '« Patience is strength » — la morale du conte.' },
    ],
  },

  // ==================== Niveau A2 ====================
  {
    id: 'st-a2-chauffeur-pluie',
    title: { en: 'The Rain and the Fare', fr: 'La pluie et la course' },
    origin: { kind: 'original', note: 'original — prolonge le module Chauffeur' },
    level: 'a2',
    intro: 'Moussa, chauffeur, et un soir d’orage à Bamako. Vocabulaire : négociation, délais, promesses.',
    paragraphs: [
      {
        en: 'Moussa drove taxis for three years. He knew every street of Bamako. But that evening, the rain changed everything.',
        fr: 'Moussa conduisait des taxis depuis trois ans. Il connaissait chaque rue de Bamako. Mais ce soir-là, la pluie a tout changé.',
      },
      {
        en: 'At seven, the rain arrived. The roads became rivers. Every person wanted a taxi, and no taxi could move.',
        fr: 'À sept heures, la pluie est arrivée. Les routes sont devenues des rivières. Chaque personne voulait un taxi, et aucun taxi ne pouvait avancer.',
      },
      {
        en: 'A woman knocked on the window. "My daughter is at the hospital. Please," she said. Moussa looked at the flooded road. He said yes.',
        fr: 'Une femme a frappé à la vitre. « Ma fille est à l’hôpital. S’il vous plaît, » a-t-elle dit. Moussa a regardé la route inondée. Il a dit oui.',
      },
      {
        en: 'The usual fare was 2,000 francs. He didn’t ask for more. For forty minutes, he pushed through the water.',
        fr: 'Le prix habituel était de 2 000 francs. Il n’a pas demandé plus. Pendant quarante minutes, il a avancé dans l’eau.',
      },
      {
        en: 'At the hospital, the woman gave him 5,000 francs. "This is what I have," she said. Moussa took 2,000. "The fare is the fare," he said. "Your daughter needs the rest."',
        fr: 'À l’hôpital, la femme lui a donné 5 000 francs. « C’est ce que j’ai, » a-t-elle dit. Moussa a pris 2 000. « Le prix est le prix, » a-t-il dit. « Votre fille a besoin du reste. »',
      },
      {
        en: 'He drove home slowly. The rain had stopped. He didn’t make money that night. He made a name.',
        fr: 'Il a rentré chez lui lentement. La pluie s’était arrêtée. Il n’a pas gagné d’argent ce soir-là. Il s’est fait un nom.',
      },
    ],
    glossary: [
      { en: 'flooded', fr: 'inondé' },
      { en: 'knocked', fr: 'a frappé (à la vitre)' },
      { en: 'usual', fr: 'habituel' },
      { en: 'pushed through', fr: 'a forcé le passage' },
      { en: 'fare', fr: 'le prix de la course' },
      { en: 'made a name', fr: 's’est fait une réputation' },
    ],
    questions: [
      { q: 'Pourquoi tous les clients voulaient-ils un taxi ce soir-là ?', options: ['À cause de la pluie', 'C’était le week-end', 'Les bus étaient gratuits'], answer: 'À cause de la pluie', explain: '« The rain arrived. The roads became rivers. »' },
      { q: 'Où la femme devait-elle aller ?', options: ['À l’hôpital', 'Au marché', 'À l’aéroport'], answer: 'À l’hôpital', explain: '« My daughter is at the hospital. »' },
      { q: 'Combien Moussa a-t-il demandé ?', options: ['Le prix habituel', 'Le double', 'Cinq mille francs'], answer: 'Le prix habituel', explain: '« The usual fare was 2,000 francs. He didn’t ask for more. »' },
      { q: 'Que signifie la dernière phrase ?', options: ['Sa réputation vaut plus que l’argent', 'Il a gagné beaucoup d’argent', 'Il a perdu son travail'], answer: 'Sa réputation vaut plus que l’argent', explain: '« He didn’t make money that night. He made a name. »' },
    ],
    relatedLessons: ['ch-1-accueil', 'ch-2-prix'],
  },
  {
    id: 'st-a2-anansi-riviere',
    title: { en: 'Why the Spider Lives in Corners', fr: 'Pourquoi l’araignée vit dans les coins' },
    origin: { kind: 'folktale', note: 'conte traditionnel d’Anansi (orature akan), adaptation libre' },
    level: 'a2',
    intro: 'Le conte classique de l’araignée qui voulait garder toutes les sagesse pour elle.',
    paragraphs: [
      {
        en: 'Long ago, all the wisdom of the world was in one pot. Anansi the spider owned the pot. She was very proud.',
        fr: 'Il y a longtemps, toute la sagesse du monde était dans une marmite. Anansi l’araignée possédait la marmite. Elle était très fière.',
      },
      {
        en: 'She decided to hide the pot at the top of the tallest tree. "Then I will be the only wise one," she thought.',
        fr: 'Elle décida de cacher la marmite au sommet du plus grand arbre. « Alors je serai la seule sage, » pensa-t-elle.',
      },
      {
        en: 'She tied the pot with a rope, in front of her belly. She started to climb. But with the pot in front, she couldn’t climb well.',
        fr: 'Elle attacha la marmite avec une corde, devant son ventre. Elle commença à grimper. Mais avec la marmite devant, elle ne pouvait pas bien grimper.',
      },
      {
        en: 'Her small son passed below. "Mother," he said, "tie the pot on your back. Climbing is easier."',
        fr: 'Son petit fils passa en dessous. « Mère, » dit-il, « attache la marmite sur ton dos. Grimper est plus facile. »',
      },
      {
        en: 'Anansi climbed, climbed, and reached the top. But she was angry. A child was wiser than her!',
        fr: 'Anansi grimpait, grimpait, et atteignit le sommet. Mais elle était fâchée. Un enfant était plus sage qu’elle !',
      },
      {
        en: 'She dropped the pot. It broke on a rock. The wisdom flew everywhere — to every person, in every corner of the world. That is why the spider hides in corners: she is still ashamed.',
        fr: 'Elle lâcha la marmite. Elle se brisa sur un rocher. La sagesse s’envola partout — vers chaque personne, dans chaque coin du monde. C’est pourquoi l’araignée se cache dans les coins : elle a encore honte.',
      },
    ],
    glossary: [
      { en: 'wisdom', fr: 'la sagesse' },
      { en: 'pot', fr: 'la marmite' },
      { en: 'proud', fr: 'fière' },
      { en: 'rope', fr: 'la corde' },
      { en: 'belly', fr: 'le ventre' },
      { en: 'dropped', fr: 'a lâché' },
      { en: 'ashamed', fr: 'honteuse' },
    ],
    questions: [
      { q: 'Que contenait la marmite ?', options: ['Toute la sagesse du monde', 'De l’or', 'La nourriture d’hiver'], answer: 'Toute la sagesse du monde', explain: '« All the wisdom of the world was in one pot. »' },
      { q: 'Pourquoi Anansi ne pouvait-elle pas grimper ?', options: ['La marmite était devant son ventre', 'L’arbre était mouillé', 'Elle était fatiguée'], answer: 'La marmite était devant son ventre', explain: '« With the pot in front, she couldn’t climb well. »' },
      { q: 'Qui a donné la bonne solution ?', options: ['Son petit fils', 'La tortue', 'Le chef du village'], answer: 'Son petit fils', explain: '« Tie the pot on your back, » said her small son.' },
      { q: 'Pourquoi l’araignée se cache-t-elle dans les coins, selon le conte ?', options: ['Elle a honte', 'Elle dort', 'Elle prépare un piège'], answer: 'Elle a honte', explain: '« She is still ashamed » — l’explication du conte.' },
    ],
  },

  // ==================== Niveau B1 ====================
  {
    id: 'st-b1-reception-nuit',
    title: { en: 'The Night Manager', fr: 'La gérante de nuit' },
    origin: { kind: 'original', note: 'original — prolonge le module Hôtellerie' },
    level: 'b1',
    intro: 'Aminata a travaillé à la réception depuis cinq ans. Ce client-là, elle ne l’oubliera pas. Present perfect, conditionnels.',
    paragraphs: [
      {
        en: 'Aminata has worked at the Hôtel du Fleuve for five years. She has seen everything: lost passports, broken air conditioning, guests who shout. Nothing surprises her anymore.',
        fr: 'Aminata travaille à l’Hôtel du Fleuve depuis cinq ans. Elle a tout vu : passeports perdus, climatisations en panne, clients qui crient. Rien ne la surprend plus.',
      },
      {
        en: 'That night, an old man arrived at two in the morning. He had no reservation, and he had lost his wallet. If she had followed the rules, she would have refused him.',
        fr: 'Cette nuit-là, un vieil homme est arrivé à deux heures du matin. Il n’avait pas de réservation, et il avait perdu son portefeuille. Si elle avait suivi les règles, elle l’aurait refusé.',
      },
      {
        en: 'She looked at his hands. They were the hands of a teacher. "Where have you come from?" she asked. "Ouagadougou. My daughter. She has just had a baby," he said.',
        fr: 'Elle a regardé ses mains. C’étaient les mains d’un enseignant. « D’où venez-vous ? » a-t-elle demandé. « De Ouagadougou. Ma fille. Elle vient d’avoir un bébé, » a-t-il dit.',
      },
      {
        en: 'Aminata made a decision. She gave him the small room at the end of the corridor. "You will pay when you can," she said. "If you cannot, you will pay with stories."',
        fr: 'Aminata a pris une décision. Elle lui a donné la petite chambre au bout du couloir. « Vous paierez quand vous pourrez, » a-t-elle dit. « Si vous ne pouvez pas, vous paierez avec des histoires. »',
      },
      {
        en: 'He stayed four nights. Every evening, he told her about the villages he had taught in — thirty years of schools without electricity.',
        fr: 'Il est resté quatre nuits. Chaque soir, il lui parlait des villages où il avait enseigné — trente ans d’écoles sans électricité.',
      },
      {
        en: 'On the last morning, he left a letter. Inside: 30,000 francs, and a promise. "Your hotel will never lose money because of kindness." Ten years later, it hasn’t.',
        fr: 'Le dernier matin, il a laissé une lettre. À l’intérieur : 30 000 francs, et une promesse. « Votre hôtel ne perdra jamais d’argent à cause de la gentillesse. » Dix ans plus tard, ce n’est pas arrivé.',
      },
    ],
    glossary: [
      { en: 'has worked', fr: 'travaille (depuis)' },
      { en: 'reservation', fr: 'la réservation' },
      { en: 'wallet', fr: 'le portefeuille' },
      { en: 'followed the rules', fr: 'avait suivi les règles' },
      { en: 'decision', fr: 'la décision' },
      { en: 'corridor', fr: 'le couloir' },
      { en: 'kindness', fr: 'la gentillesse' },
    ],
    questions: [
      { q: 'Depuis combien de temps Aminata travaille-t-elle à l’hôtel ?', options: ['Cinq ans', 'Deux ans', 'Dix ans'], answer: 'Cinq ans', explain: '« Aminata has worked at the Hôtel du Fleuve for five years. »' },
      { q: 'Pourquoi le vieil homme n’avait-il pas payé ?', options: ['Il avait perdu son portefeuille', 'L’hôtel était gratuit', 'Sa fille avait payé'], answer: 'Il avait perdu son portefeuille', explain: '« He had lost his wallet. »' },
      { q: 'Que proposait l’hypothèse « if she had followed the rules » ?', options: ['Refuser le client', 'Appeler la police', 'Baisser le prix'], answer: 'Refuser le client', explain: '« She would have refused him » — le contraire de ce qu’elle a fait.' },
      { q: 'Comment le client a-t-il « payé » pendant son séjour ?', options: ['Avec des histoires', 'Avec des photos', 'Il n’a rien donné'], answer: 'Avec des histoires', explain: '« You will pay with stories » — et il a raconté ses trente ans d’écoles.' },
      { q: 'Que disait la promesse de la lettre ?', options: ['La gentillesse ne fera jamais perdre d’argent à l’hôtel', 'Il reviendrait chaque année', 'Il offrirait une chambre'], answer: 'La gentillesse ne fera jamais perdre d’argent à l’hôtel', explain: '« Your hotel will never lose money because of kindness. »' },
    ],
    relatedLessons: ['ho-1-reservation', 'ho-3-demandes'],
  },
  {
    id: 'st-b1-tortue-tambour',
    title: { en: 'The Tortoise and the Drum', fr: 'La tortue et le tambour' },
    origin: { kind: 'folktale', note: 'conte traditionnel (orature du fleuve Niger), adaptation libre' },
    level: 'b1',
    intro: 'Si les animaux avaient organisé un concours de tambour, qui l’aurait gagné ? Pas celui qu’on croit.',
    paragraphs: [
      {
        en: 'The animals of the river had never heard music before. One day, a hunter forgot his drum near the water. The animals gathered.',
        fr: 'Les animaux du fleuve n’avaient jamais entendu de musique. Un jour, un chasseur oublia son tambour près de l’eau. Les animaux se rassemblèrent.',
      },
      {
        en: 'The elephant hit the drum with all his strength. The sound was loud — and ugly. The hippopotamus tried. The sound was flat. The monkey played fast, then faster, then nothing at all.',
        fr: 'L’éléphant frappa le tambour de toute sa force. Le son était fort — et laid. L’hippopotame essaya. Le son était plat. Le singe joua vite, puis plus vite, puis plus rien du tout.',
      },
      {
        en: 'The animals laughed at the tortoise when she asked for her turn. "You are the slowest of us all," they said. "How could you make music?"',
        fr: 'Les animaux se moquèrent de la tortue quand elle demanda son tour. « Tu es la plus lente d’entre nous, » dirent-ils. « Comment pourrais-tu faire de la musique ? »',
      },
      {
        en: 'The tortoise listened before she played. She heard the river behind the drum. She hit slowly — boom. She waited. Boom. She waited longer. Boom.',
        fr: 'La tortue écouta avant de jouer. Elle entendit le fleuve derrière le tambour. Elle frappa lentement — boum. Elle attendit. Boum. Elle attendit plus longtemps. Boum.',
      },
      {
        en: 'Nobody laughed. The sound was not fast, and it was not loud. But it was deep, like the river at night. The animals had never felt that before.',
        fr: 'Personne ne rit. Le son n’était ni rapide, ni fort. Mais il était profond, comme le fleuve la nuit. Les animaux n’avaient jamais ressenti cela.',
      },
      {
        en: 'The hunter came back for his drum. He took it, and he took the tortoise too. Today, when you hear a slow, deep rhythm, the elders say: that is the tortoise, still playing. She has been playing for a hundred years.',
        fr: 'Le chasseur revint chercher son tambour. Il le prit, et il prit la tortue aussi. Aujourd’hui, quand tu entends un rythme lent et profond, les anciens disent : c’est la tortue, qui joue encore. Elle joue depuis cent ans.',
      },
    ],
    glossary: [
      { en: 'gathered', fr: 'se sont rassemblés' },
      { en: 'strength', fr: 'la force' },
      { en: 'flat', fr: 'plat (son)' },
      { en: 'asked for her turn', fr: 'a demandé son tour' },
      { en: 'deep', fr: 'profond' },
      { en: 'elders', fr: 'les anciens' },
    ],
    questions: [
      { q: 'Pourquoi les animaux se sont-ils rassemblés ?', options: ['Un tambour oublié', 'Une fête du village', 'Une crue du fleuve'], answer: 'Un tambour oublié', explain: '« A hunter forgot his drum near the water. »' },
      { q: 'Quel était le problème du jeu du singe ?', options: ['Trop vite, puis plus rien', 'Trop fort', 'Trop lent'], answer: 'Trop vite, puis plus rien', explain: '« The monkey played fast, then faster, then nothing at all. »' },
      { q: 'Pourquoi les animaux se moquaient-ils de la tortue ?', options: ['Elle était la plus lente', 'Elle ne parlait pas', 'Elle était petite'], answer: 'Elle était la plus lente', explain: '« You are the slowest of us all. »' },
      { q: 'Qu’a entendu la tortue « derrière le tambour » ?', options: ['Le fleuve', 'Les autres animaux', 'Le chasseur'], answer: 'Le fleuve', explain: '« She heard the river behind the drum. »' },
      { q: 'Que symbolise le rythme lent et profond ?', options: ['La tortue qui joue encore', 'Le chasseur qui revient', 'L’orage qui arrive'], answer: 'La tortue qui joue encore', explain: '« That is the tortoise, still playing. »' },
    ],
    relatedLessons: ['gu-2-sites', 'gu-3-groupe'],
  },
];

/**
 * Catalogue complet : 6 histoires originales/adaptées + 16 textes sous licence
 * libre importés (African Storybook, CC BY 4.0 — attribution obligatoire).
 * 22 histoires au total : 8 A1, 7 A2, 7 B1.
 */
export const STORIES: Story[] = [...ORIGINAL_STORIES, ...SOURCED_STORIES];

export const STORY_BY_ID: Record<string, Story> = Object.fromEntries(
  STORIES.map((s) => [s.id, s]),
);

/**
 * Déblocage doux (fiche §10.5) : la 1re histoire A1 est ouverte dès le départ ;
 * les autres suivent le nombre de leçons terminées (ou le placement §6.3).
 * Renvoie null si l'histoire est ouverte à tous.
 */
export function storyUnlockThreshold(story: Story): number | null {
  if (story.level === 'a1' && story.id === STORIES.find((s) => s.level === 'a1')?.id) return null;
  return story.level === 'a1' ? 5 : story.level === 'a2' ? 10 : 20;
}
