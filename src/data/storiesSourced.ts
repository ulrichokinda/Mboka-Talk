// Histoires sous licence libre importées (fiche §10.1.4) : textes CC BY 4.0
// publiés par African Storybook (africanstorybook.org). L'attribution est
// obligatoire sous CC BY : chaque histoire porte son auteur, sa page source et
// le lien de licence, affichés en pied de lecteur. Textes relus/édités par
// African Storybook (vivier de qualité), fusionnés en 4-6 paragraphes courts
// pour tenir le format de l'app (60-320 mots). Aucun texte sous droit réservé.

import type { Story } from '../types';

const ASB = 'African Storybook';
const ASB_LICENSE = 'CC BY 4.0';
const ASB_LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/deed.fr';

/** Crédit obligatoire CC BY, à afficher en bas de chaque histoire importée. */
function attribution(
  author: string,
  id: number,
  country: string,
): Story['attribution'] {
  return {
    author,
    sourceName: ASB,
    sourceUrl: `https://africanstorybook.org/reader.php?id=${id}&d=0&a=1`,
    license: ASB_LICENSE,
    licenseUrl: ASB_LICENSE_URL,
    country,
  };
}

export const SOURCED_STORIES: Story[] = [
  // ==================== Niveau A1 ====================
  {
    id: 'st-a1-souris-brave',
    title: { en: 'Brave Little Rat', fr: 'Le petit rat courageux' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook', 40490, 'Afrique australe'),
    level: 'a1',
    intro: 'Un tout petit animal sauve un grand. Ne juge jamais personne sur sa taille.',
    paragraphs: [
      {
        en: 'One day, Elephant met Rat and laughed. "You are so small. Any animal can eat you," he said. Then they went their own ways.',
        fr: 'Un jour, l’Éléphant rencontra le rat et se mit à rire. « Tu es si petit. N’importe quel animal peut te manger, » dit-il. Puis ils partirent chacun de leur côté.',
      },
      {
        en: 'Another day, Rat saw Lion hiding in the tall grass. Lion was watching Antelope, waiting to catch him.',
        fr: 'Un autre jour, le rat vit le lion caché dans les hautes herbes. Le lion regardait l’antilope, attendant de l’attraper.',
      },
      {
        en: 'Rat wanted to save Antelope. When Lion moved, Rat jumped on his back and sank her teeth into his neck.',
        fr: 'Le rat voulut sauver l’antilope. Quand le lion bougea, le rat sauta sur son dos et planta ses dents dans son cou.',
      },
      {
        en: 'Lion roared and jumped in the air. Antelope ran away. The next day, Elephant felt bad for laughing.',
        fr: 'Le lion rugit et bondit en l’air. L’antilope s’enfuit. Le lendemain, l’éléphant eut honte d’avoir ri.',
      },
      {
        en: '"Forgive me," said Elephant. "I forgive you," said Rat. "Do not judge anyone by their size!"',
        fr: '« Pardonne-moi, » dit l’éléphant. « Je te pardonne, » dit le rat. « Ne juge jamais personne sur sa taille ! »',
      },
    ],
    glossary: [
      { en: 'small', fr: 'petit' },
      { en: 'grass', fr: 'l’herbe' },
      { en: 'save', fr: 'sauver' },
      { en: 'roared', fr: 'a rugi' },
      { en: 'forgive', fr: 'pardonner' },
      { en: 'size', fr: 'la taille' },
    ],
    questions: [
      { q: 'Pourquoi l’éléphant rit-il du rat ?', options: ['Parce qu’il est petit', 'Parce qu’il court vite', 'Parce qu’il est fort'], answer: 'Parce qu’il est petit', explain: '« You are so small. Any animal can eat you. »' },
      { q: 'Qui le rat veut-il sauver ?', options: ['L’antilope', 'La zèbre', 'L’éléphant'], answer: 'L’antilope', explain: 'Rat saw Lion watching Antelope, waiting to catch him.' },
      { q: 'Comment le rat sauve-t-il l’antilope ?', options: ['En mordant le lion', 'En criant', 'En construisant un mur'], answer: 'En mordant le lion', explain: 'Rat jumped on his back and sank her teeth into his neck.' },
      { q: 'Quelle est la morale de l’histoire ?', options: ['Ne juge pas sur la taille', 'Les éléphants sont forts', 'Les rats sont rapides'], answer: 'Ne juge pas sur la taille', explain: '« Do not judge anyone by their size! »' },
    ],
  },
  {
    id: 'st-a1-ane-malin',
    title: { en: 'The Clever Donkey', fr: 'L’âne malin' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook', 40488, 'Afrique australe'),
    level: 'a1',
    intro: 'Un âne piégé par une hyène s’en sort par l’astuce. Vocabulaire : ruse, piège, fuite.',
    paragraphs: [
      {
        en: 'A farmer went to market and forgot to feed his donkey. The hungry donkey opened the door and went out to eat.',
        fr: 'Un fermier alla au marché et oublia de nourrir son âne. L’âne affamé ouvrit la porte et sortit manger.',
      },
      {
        en: 'Walking, he stood on a sharp thorn. It hurt, but he kept going. Then a hungry hyena came.',
        fr: 'En marchant, il mit le pied sur une épine vive. Cela fit mal, mais il continua. Puis une hyène affamée arriva.',
      },
      {
        en: '"I am hungry. I will eat you," said the hyena. "First take out this thorn," said the donkey. "It can hurt your throat."',
        fr: '« J’ai faim. Je vais te manger, » dit la hyène. « Sors d’abord cette épine, » dit l’âne. « Elle peut t’écorcher la gorge. »',
      },
      {
        en: 'The hyena pulled out the thorn. The donkey kicked him hard in the head and ran away fast.',
        fr: 'La hyène retira l’épine. L’âne lui donna un grand coup de sabot dans la tête et s’enfuit à toutes jambes.',
      },
      {
        en: 'The donkey came home. The farmer was surprised to see him safe and grazing outside.',
        fr: 'L’âne rentra à la maison. Le fermier fut surpris de le retrouver saut et paissant dehors.',
      },
    ],
    glossary: [
      { en: 'feed', fr: 'nourrir' },
      { en: 'thorn', fr: 'l’épine' },
      { en: 'hyena', fr: 'la hyène' },
      { en: 'throat', fr: 'la gorge' },
      { en: 'kicked', fr: 'a donné un coup de pied' },
      { en: 'grazing', fr: 'paissant' },
    ],
    questions: [
      { q: 'Pourquoi l’âne sort-il de l’étable ?', options: ['Il avait faim', 'Il voulait jouer', 'Le fermier l’a chassé'], answer: 'Il avait faim', explain: 'The farmer forgot to feed his donkey. The hungry donkey opened the door.' },
      { q: 'Que demande l’âne à la hyène ?', options: ['De retirer l’épine', 'De le manger', 'De le suivre'], answer: 'De retirer l’épine', explain: '« First take out this thorn… It can hurt your throat. »' },
      { q: 'Comment l’âne s’échappe-t-il ?', options: ['En donnant un coup de pied', 'En criant', 'En nageant'], answer: 'En donnant un coup de pied', explain: 'The donkey kicked him hard in the head and ran away fast.' },
      { q: 'Que prouve cette histoire ?', options: ['La ruse vaut mieux que la force', 'Il faut manger beaucoup', 'Les hyènes sont gentilles'], answer: 'La ruse vaut mieux que la force', explain: 'L’âne piégé s’en sort par l’intelligence, pas par la force.' },
    ],
  },
  {
    id: 'st-a1-animaux-pattes',
    title: { en: 'How Animals Got Their Legs', fr: 'Comment les animaux ont eu des pattes' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook and Dorcas Wepukhulu', 20884, 'Ouganda'),
    level: 'a1',
    intro: 'Le jour où chaque animal reçut ses pattes — sauf un. Conte court sur la patience.',
    paragraphs: [
      {
        en: 'Long ago, animals had no legs. Only people had legs. It was hard for animals to crawl.',
        fr: 'Il y a longtemps, les animaux n’avaient pas de pattes. Seuls les humains en avaient. C’était dur pour les animaux de ramper.',
      },
      {
        en: 'Maguru decided to give legs to every animal. Different animals crawled to his house all day.',
        fr: 'Maguru décida de donner des pattes à chaque animal. Tous les jours, les animaux venaient ramper chez lui.',
      },
      {
        en: 'Maguru gave legs to animals and birds. Some danced, others fell down. Millipede came last.',
        fr: 'Maguru donna des pattes aux animaux et aux oiseaux. Certains dansèrent, d’autres tombèrent. Le mille-pattes vint en dernier.',
      },
      {
        en: 'Maguru gave Millipede all the remaining legs. "I will move faster than others!" he said happily.',
        fr: 'Maguru donna au mille-pattes toutes les pattes restantes. « Je me déplacerai plus vite que les autres ! » dit-il joyeusement.',
      },
      {
        en: 'Then Snake came. "Please give me legs," he said. But there were none left. Snake still waits today.',
        fr: 'Puis le serpent vint. « S’il te plaît, donne-moi des pattes, » dit-il. Mais il n’en restait plus. Le serpent attend encore aujourd’hui.',
      },
    ],
    glossary: [
      { en: 'legs', fr: 'les pattes' },
      { en: 'crawl', fr: 'ramper' },
      { en: 'danced', fr: 'ont dansé' },
      { en: 'remaining', fr: 'restantes' },
      { en: 'faster', fr: 'plus vite' },
      { en: 'snake', fr: 'le serpent' },
    ],
    questions: [
      { q: 'Avant, qui avait des pattes ?', options: ['Seulement les humains', 'Seulement les oiseaux', 'Tous les animaux'], answer: 'Seulement les humains', explain: 'Only people had legs. It was hard for animals to crawl.' },
      { q: 'Qui distribuait les pattes ?', options: ['Maguru', 'Le serpent', 'Le mille-pattes'], answer: 'Maguru', explain: 'Maguru decided to give legs to every animal.' },
      { q: 'Pourquoi le mille-pattes a-t-il beaucoup de pattes ?', options: ['Il était le dernier venu', 'Il était le premier', 'Il les a prises'], answer: 'Il était le dernier venu', explain: 'Maguru gave Millipede all the remaining legs.' },
      { q: 'Que reste-t-il au serpent ?', options: ['Rien, il attend encore', 'Quatre pattes', 'Deux pattes'], answer: 'Rien, il attend encore', explain: 'But there were none left. Snake still waits today.' },
    ],
  },
  {
    id: 'st-a1-singe-secheresse',
    title: { en: 'Monkey and the Drought', fr: 'Le singe et la sécheresse' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('Jane Taylor and African Storybook', 19767, 'Afrique de l’Est'),
    level: 'a1',
    intro: 'La sécheresse pousse le singe à quitter le village. Il revient avec une leçon : il y a assez pour tous.',
    paragraphs: [
      {
        en: 'The rains did not come. The land was very dry. Monkey left home to look for water and food.',
        fr: 'Les pluies ne sont pas venues. La terre était très sèche. Le singe quitta son foyer pour chercher de l’eau et à manger.',
      },
      {
        en: 'She walked over hills and valleys. She came to a place named Tirkol. There she ate fruit and got fat, but she missed her friends.',
        fr: 'Elle traversa collines et vallées. Elle arriva dans un lieu nommé Tirkol. Là, elle mangea des fruits et devint grasse, mais elle pensait à ses amis.',
      },
      {
        en: 'So Monkey made the long journey home. The other monkeys were joyful to see her. "Where is this wonderful place?" they asked.',
        fr: 'Alors le singe fit le long voyage du retour. Les autres singes furent joyeux de la revoir. « Où est ce merveilleux lieu ? » demandèrent-ils.',
      },
      {
        en: '"I will take you there," said Monkey. They loved Tirkol and decided to stay forever. But the monkeys from Tirkol were worried.',          fr: '« Je vous y emmènerai, » dit le singe. Ils aimèrent Tirkol et décidèrent d’y rester pour toujours. Mais les singes de Tirkol s’inquiétaient.',
      },
      {
        en: '"These new monkeys will eat all our fruit," they said, and went to fight. "Why fight?" asked an elder. "There is enough fruit for all!"',
        fr: '« Ces nouveaux singes mangeront tous nos fruits, » dirent-ils, et allèrent se battre. « Pourquoi se battre ? » demanda un ancien. « Il y a assez de fruits pour tous ! »',
      },
    ],
    glossary: [
      { en: 'rains', fr: 'les pluies' },
      { en: 'dry', fr: 'sec' },
      { en: 'journey', fr: 'le voyage' },
      { en: 'joyful', fr: 'joyeux' },
      { en: 'worried', fr: 'inquiet' },
      { en: 'enough', fr: 'assez' },
    ],
    questions: [
      { q: 'Pourquoi le singe quitte-t-il le village ?', options: ['La sécheresse, pas d’eau ni de nourriture', 'Il va à la fête', 'Il cherche ses parents'], answer: 'La sécheresse, pas d’eau ni de nourriture', explain: 'The rains did not come. The land was very dry.' },
      { q: 'Comment s’appelle le lieu où elle trouve des fruits ?', options: ['Tirkol', 'Nile', 'Sahel'], answer: 'Tirkol', explain: 'She came to a place named Tirkol.' },
      { q: 'De quoi les singes de Tirkol ont-ils peur ?', options: ['Que les nouveaux mangent tout le fruit', 'De la pluie', 'Du chasseur'], answer: 'Que les nouveaux mangent tout le fruit', explain: '« These new monkeys will eat all our fruit. »' },
      { q: 'Que dit l’ancien pour empêcher le combat ?', options: ['Il y a assez de fruits pour tous', 'Il faut partir', 'Il faut se battre'], answer: 'Il y a assez de fruits pour tous', explain: '« Why fight? There is enough fruit for all! »' },
    ],
  },
  {
    id: 'st-a1-singe-crocodile',
    title: { en: 'Ape and Crocodile', fr: 'Le singe et le crocodile' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('Jane Taylor and African Storybook', 19749, 'Afrique de l’Est'),
    level: 'a1',
    intro: 'Face à un crocodile qui veut le manger, le singe trouve une ruse pour s’enfuir.',
    paragraphs: [
      {
        en: 'Ape meets Crocodile by the lake. "Where do you live?" asks Ape. "In the lake," says Crocodile. "I live in the trees," says Ape.',
        fr: 'Le singe rencontre le crocodile près du lac. « Où vis-tu ? » demande le singe. « Dans le lac, » dit le crocodile. « Moi, je vis dans les arbres, » dit le singe.',
      },
      {
        en: '"Can you swim?" asks Crocodile. "I cannot swim," says Ape. "I can teach you. We are friends. Do not be afraid," says Crocodile.',
        fr: '« Sais-tu nager ? » demande le crocodile. « Je ne sais pas nager, » dit le singe. « Je peux t’apprendre. Nous sommes amis. N’aie pas peur, » dit le crocodile.',
      },
      {
        en: '"My uncle is sick. He needs meat," says Crocodile. Ape is very afraid. Will Crocodile eat her? She has an idea.',
        fr: '« Mon oncle est malade. Il a besoin de viande, » dit le crocodile. Le singe a très peur. Vait-il la manger ? Il a une idée.',
      },
      {
        en: '"I will give you my heart for him. My heart is in a tree on the land," says Ape. "Will you fetch it?" asks Crocodile. "Yes," says Ape.',
        fr: '« Je lui donnerai mon cœur. Mon cœur est dans un arbre sur la terre, » dit le singe. « Vas-tu le chercher ? » demande le crocodile. « Oui, » dit le singe.',
      },
      {
        en: 'Crocodile swims back to land. Ape runs to the trees. "You lied!" says Crocodile. "We are not friends. You want to eat me!" says Ape.',
        fr: 'Le crocodile regagne la terre. Le singe court vers les arbres. « Tu as menti ! » dit le crocodile. « Nous ne sommes pas amis. Tu veux me manger ! » dit le singe.',
      },
    ],
    glossary: [
      { en: 'lake', fr: 'le lac' },
      { en: 'swim', fr: 'nager' },
      { en: 'afraid', fr: 'effrayé' },
      { en: 'meat', fr: 'la viande' },
      { en: 'heart', fr: 'le cœur' },
      { en: 'lied', fr: 'a menti' },
    ],
    questions: [
      { q: 'Où vivent le singe et le crocodile ?', options: ['Lac et arbres', 'Montagne et mer', 'Ville et forêt'], answer: 'Lac et arbres', explain: '« In the lake… I live in the trees. »' },
      { q: 'Que veut le crocodile ?', options: ['Manger le singe (viande pour son oncle)', 'Apprendre à nager', 'Jouer'], answer: 'Manger le singe (viande pour son oncle)', explain: '« My uncle is sick. He needs meat. »' },
      { q: 'Quelle ruse utilise le singe ?', options: ['Son cœur est dans un arbre', 'Il appelle un ami', 'Il se jette à l’eau'], answer: 'Son cœur est dans un arbre', explain: '« My heart is in a tree on the land. »' },
      { q: 'Comment se termine l’histoire ?', options: ['Le singe s’enfuit dans les arbres', 'Le crocodile le mange', 'Ils deviennent amis'], answer: 'Le singe s’enfuit dans les arbres', explain: 'Crocodile swims back to land. Ape runs to the trees.' },
    ],
  },
  {
    id: 'st-a1-jackal-ingrat',
    title: { en: 'The Ungrateful Jackal', fr: 'Le chacal ingrat' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook and Dorcas Wepukhulu', 20876, 'Afrique australe'),
    level: 'a1',
    intro: 'Le lapin libère le chacal d’un rocher, mais le chacal refuse sa récompense. Un vieil homme tranche.',
    paragraphs: [
      {
        en: 'Hungry Jackal was hunting. He chased a mouse under a big rock. As he dug, the rock fell on his paw. He called for help.',
        fr: 'Le chacal affamé chassait. Il poursuivit une souris sous un gros rocher. En creusant, le rocher lui tomba sur la patte. Il appela à l’aide.',
      },
      {
        en: 'Rabbit came and agreed to help because Jackal promised him dinner. Rabbit pushed the rock until it rolled off the paw.',
        fr: 'Le lapin vint et accepta d’aider, car le chacal lui promit un dîner. Le lapin poussa le rocher jusqu’à ce qu’il roule hors de la patte.',
      },
      {
        en: 'Rabbit asked for his reward. But Jackal threatened to eat him! They found an old man to judge their case.',
        fr: 'Le lapin demanda sa récompense. Mais le chacal menaça de le manger ! Ils trouvèrent un vieil homme pour juger leur affaire.',
      },
      {
        en: 'The man said, "Let me see the rock." He asked Rabbit to show how he pushed. Rabbit pushed until the rock was back on the paw.',
        fr: 'L’homme dit : « Montrez-moi le rocher. » Il demanda au lapin de montrer comment il avait poussé. Le lapin poussa jusqu’à ce que le rocher revienne sur la patte.',
      },
      {
        en: '"Now it is fair. Let us go home," said the man. The man and Rabbit went. Jackal was left trapped under the rock.',
        fr: '« Maintenant, c’est juste. Rentrons à la maison, » dit l’homme. L’homme et le lapin s’en allèrent. Le chacal resta piégé sous le rocher.',
      },
    ],
    glossary: [
      { en: 'hunting', fr: 'chassait' },
      { en: 'rock', fr: 'le rocher' },
      { en: 'paw', fr: 'la patte' },
      { en: 'reward', fr: 'la récompense' },
      { en: 'judge', fr: 'juger' },
      { en: 'trapped', fr: 'piégé' },
    ],
    questions: [
      { q: 'Comment le chacal est-il coincé ?', options: ['Un rocher tombe sur sa patte', 'Il tombe dans un trou', 'Il se cogne'], answer: 'Un rocher tombe sur sa patte', explain: 'the rock fell on his paw.' },
      { q: 'Pourquoi le lapin aide-t-il ?', options: ['Le chacal promet un dîner', 'Il est gentil', 'Il est forcé'], answer: 'Le chacal promet un dîner', explain: 'Rabbit agreed to help because Jackal promised him dinner.' },
      { q: 'Que fait le vieil homme pour trancher ?', options: ['Il demande de remettre le rocher sur la patte', 'Il appelle la police', 'Il donne à manger'], answer: 'Il demande de remettre le rocher sur la patte', explain: 'Rabbit pushed until the rock was back on the paw.' },
      { q: 'Que devient le chacal à la fin ?', options: ['Il reste piégé', 'Il s’enfuit', 'Il devient ami'], answer: 'Il reste piégé', explain: 'Jackal was left trapped under the rock.' },
    ],
  },

  // ==================== Niveau A2 ====================
  {
    id: 'st-a2-kaldi-cafe',
    title: { en: 'Kaldi and the Coffee Fruit', fr: 'Kaldi et le fruit du café' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook', 22410, 'Éthiopie'),
    level: 'a2',
    intro: 'La légende éthiopienne de la découverte du café. Vocabulaire : berger, amertume, moine.',
    paragraphs: [
      {
        en: 'Coffee is a small plant that makes red berries. The little seeds inside these berries are what we call coffee beans.',
        fr: 'Le café est une petite plante qui produit des baies rouges. Les petites graines à l’intérieur de ces baies sont ce qu’on appelle les grains de café.',
      },
      {
        en: 'Kaldi was a young shepherd in Ethiopia. One day he saw his goats look full of energy after eating red berries. He decided to chew some himself.',
        fr: 'Kaldi était un jeune berger en Éthiopie. Un jour, il vit ses chèvres pleines d’énergie après avoir mangé des baies rouges. Il décida d’en mâcher aussi.',
      },
      {
        en: 'The taste was very bitter in his mouth! But after a while, Kaldi felt suddenly awake and full of strength. He picked some leaves and red fruit and took them home.',
        fr: 'Le goût était très amer dans sa bouche ! Mais après un moment, Kaldi se sentit soudain éveillé et plein de force. Il cueillit des feuilles et des fruits rouges et les rapporta chez lui.',
      },
      {
        en: 'Days later, he carried some to a monastery. Two monks secretly followed him to check if his story was true.',
        fr: 'Quelques jours plus tard, il en porta au monastère. Deux moines le suivirent en secret pour vérifier si son histoire était vraie.',
      },
      {
        en: 'The monks boiled the fruit. They threw the rest on the fire and smelled a wonderful aroma. Since then, people drink coffee to stay awake.',
        fr: 'Les moines firent bouillir le fruit. Ils jetèrent le reste sur le feu et sentirent un merveilleux arôme. Depuis, les gens boivent du café pour rester éveillés.',
      },
    ],
    glossary: [
      { en: 'berries', fr: 'les baies' },
      { en: 'shepherd', fr: 'le berger' },
      { en: 'bitter', fr: 'amer' },
      { en: 'energy', fr: 'l’énergie' },
      { en: 'monastery', fr: 'le monastère' },
      { en: 'aroma', fr: 'l’arôme' },
    ],
    questions: [
      { q: 'D’où vient le café, selon la légende ?', options: ['D’Éthiopie', 'Du Ghana', 'Du Maroc'], answer: 'D’Éthiopie', explain: 'Kaldi was a young shepherd in Ethiopia.' },
      { q: 'Que remarqua Kaldi chez ses chèvres ?', options: ['Elles avaient beaucoup d’énergie', 'Elles dormaient', 'Elles fuyaient'], answer: 'Elles avaient beaucoup d’énergie', explain: 'his goats look full of energy after eating red berries.' },
      { q: 'Quel goût avait le fruit ?', options: ['Amer', 'Sucré', 'Salé'], answer: 'Amer', explain: 'The taste was very bitter!' },
      { q: 'Que firent les moines du reste du fruit ?', options: ['Ils le jetèrent sur le feu', 'Ils le plantèrent', 'Ils le vendirent'], answer: 'Ils le jetèrent sur le feu', explain: 'They threw the rest on the fire and smelled a wonderful aroma.' },
    ],
  },
  {
    id: 'st-a2-arbre-ami',
    title: { en: 'Pontshibobo’s Tree', fr: 'L’arbre de Pontshibobo' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook', 15297, 'Afrique australe'),
    level: 'a2',
    intro: 'Un arbre parle et aide un jeune homme — puis a besoin d’amitié en retour.',
    paragraphs: [
      {
        en: 'Pontshibobo was a very good and respectful young man. He had a friend called Hippo who was not like him.',
        fr: 'Pontshibobo était un jeune homme très bon et respectueux. Il avait un ami appelé Hippo qui n’était pas comme lui.',
      },
      {
        en: 'One day Hippo wanted him to smoke. "If you don’t smoke with me, you can’t be my friend," he said. Pontshibobo went home and cried under a tree.',
        fr: 'Un jour, Hippo voulut qu’il fume. « Si tu ne fumes pas avec moi, tu ne peux pas être mon ami, » dit-il. Pontshibobo rentra chez lui et pleura sous un arbre.',
      },
      {
        en: 'The tree spoke! "Why are you crying?" Pontshibobo explained. "I want a house and a family," he said.',
        fr: 'L’arbre parla ! « Pourquoi pleures-tu ? » Pontshibobo expliqua. « Je veux une maison et une famille, » dit-il.',
      },
      {
        en: '"Take my leaves and branches and build your house," said the tree. Pontshibobo built a small house, married and had children. But he forgot his friend the tree.',
        fr: '« Prends mes feuilles et mes branches et construis ta maison, » dit l’arbre. Pontshibobo bâtit une petite maison, se maria et eut des enfants. Mais il oublia son ami l’arbre.',
      },
      {
        en: 'The tree grew sick and said, "I need a friend, or I will die." Pontshibobo heard him, hugged the tree, and the tree grew new leaves. They were friends forever.',
        fr: 'L’arbre devint malade et dit : « J’ai besoin d’un ami, ou je vais mourir. » Pontshibobo l’entendit, serra l’arbre dans ses bras, et l’arbre fit pousser de nouvelles feuilles. Ils furent amis pour toujours.',
      },
    ],
    glossary: [
      { en: 'respectful', fr: 'respectueux' },
      { en: 'smoke', fr: 'fumer' },
      { en: 'branches', fr: 'les branches' },
      { en: 'married', fr: 's’est marié' },
      { en: 'grew sick', fr: 'est tombé malade' },
      { en: 'hugged', fr: 'a serré dans ses bras' },
    ],
    questions: [
      { q: 'Pourquoi Pontshibobo pleure-t-il sous l’arbre ?', options: ['Hippo ne veut plus être son ami s’il ne fume pas', 'Il a perdu son argent', 'L’arbre est mort'], answer: 'Hippo ne veut plus être son ami s’il ne fume pas', explain: '« If you don’t smoke with me, you can’t be my friend. »' },
      { q: 'Que peut faire l’arbre ?', options: ['Parler', 'Voler', 'Chanter'], answer: 'Parler', explain: 'The tree spoke!' },
      { q: 'Que donne l’arbre à Pontshibobo ?', options: ['Ses feuilles et ses branches pour une maison', 'De l’argent', 'Un animal'], answer: 'Ses feuilles et ses branches pour une maison', explain: '« Take my leaves and branches and build your house. »' },
      { q: 'Pourquoi l’arbre devient-il malade ?', options: ['Il est seul et a besoin d’un ami', 'Il a faim', 'Il est brûlé'], answer: 'Il est seul et a besoin d’un ami', explain: '« I need a friend, or I will die. »' },
    ],
  },
  {
    id: 'st-a2-atieno-soleil',
    title: { en: 'Atieno’s Friend', fr: 'L’amie d’Atieno' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook', 23686, 'Nigeria'),
    level: 'a2',
    intro: 'Atieno, fille de pêcheur, se sent seule face aux autres enfants. Le soleil devient son amie.',
    paragraphs: [
      {
        en: 'In a lakeside village lived a young girl named Atieno. Her father was a famous fisherman with his own little canoe.',
        fr: 'Dans un village au bord du lac vivait une jeune fille nommée Atieno. Son père était un pêcheur célèbre avec sa propre pirogue.',
      },
      {
        en: 'Atieno loved to watch the boys play football. "Let me play," she begged. They laughed: "Go play with the girls." The girls said her legs were too long.',
        fr: 'Atieno aimait regarder les garçons jouer au football. « Laissez-moi jouer, » supplia-t-elle. Ils rirent : « Va jouer avec les filles. » Les filles dirent qu’elle avait les jambes trop longues.',
      },
      {
        en: 'Sad, Atieno danced alone with the sun each morning. The sun became her friend. One day, the sun did not rise.',
        fr: 'Triste, Atieno dansait seule avec le soleil chaque matin. Le soleil devint son amie. Un jour, le soleil ne se leva pas.',
      },
      {
        en: 'Cocks did not crow, birds did not sing, and her father did not go fishing. Atieno was very sad. "Where is my friend, the sun?"',
        fr: 'Les coqs ne chantaient pas, les oiseaux non plus, et son père n’allait pas pêcher. Atieno était très triste. « Où est mon amie, le soleil ? »',
      },
      {
        en: 'She kicked a ball into the cloudy sky. The clouds cleared and the sun appeared. Atieno brought her friend back. "My friend, the sun is back!"',
        fr: 'Elle envoya un ballon dans le ciel nuageux. Les nuages se dissipèrent et le soleil apparut. Atieno ramena son amie. « Mon amie, le soleil est de retour ! »',
      },
    ],
    glossary: [
      { en: 'village', fr: 'le village' },
      { en: 'fisherman', fr: 'le pêcheur' },
      { en: 'begged', fr: 'a supplié' },
      { en: 'alone', fr: 'seule' },
      { en: 'clouds', fr: 'les nuages' },
      { en: 'appeared', fr: 'est apparu' },
    ],
    questions: [
      { q: 'Pourquoi les autres enfants rient-ils d’Atieno ?', options: ['Ils disent qu’elle a les jambes trop longues', 'Elle est trop jeune', 'Elle ne parle pas'], answer: 'Ils disent qu’elle a les jambes trop longues', explain: 'The girls said her legs were too long.' },
      { q: 'Qui devient l’amie d’Atieno ?', options: ['Le soleil', 'Un garçon', 'Un poisson'], answer: 'Le soleil', explain: 'The sun became her friend.' },
      { q: 'Que se passe-t-il un jour ?', options: ['Le soleil ne se leva pas', 'Il pleut', 'Son père part'], answer: 'Le soleil ne se leva pas', explain: 'One day, the sun did not rise.' },
      { q: 'Comment le soleil revient-il ?', options: ['Après qu’elle envoie un ballon dans les nuages', 'À minuit', 'Le lendemain'], answer: 'Après qu’elle envoie un ballon dans les nuages', explain: 'She kicked a ball into the cloudy sky. The clouds cleared and the sun appeared.' },
    ],
  },
  {
    id: 'st-a2-orphelins',
    title: { en: 'Keeper and His Special Nursery', fr: 'Keeper et son orphelinat spécial' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook', 13640, 'Afrique australe'),
    level: 'a2',
    intro: 'Keeper accueille des animaux orphelins : éléphanteau, girafe, lionceaux. Un métier de cœur.',
    paragraphs: [
      {
        en: 'This is the story of Keeper and his nursery for orphaned animals. Last month was a busy month at the nursery.',
        fr: 'Voici l’histoire de Keeper et de son orphelinat pour animaux orphelins. Le mois dernier fut bien chargé à l’orphelinat.',
      },
      {
        en: 'The first to arrive was one-year-old Nomsa. She was thin and sad, but soon she got stronger and played with the other animals every day.',
        fr: 'La première à arriver fut Nomsa, un an. Elle était maigre et triste, mais elle devint vite plus forte et joua avec les autres animaux.',
      },
      {
        en: 'One day a helicopter landed. Inside was Ndiwa, a small elephant only five days old. Keeper fed her with a bottle.',
        fr: 'Un jour, un hélicoptère atterrit. À l’intérieur se trouvait Ndiwa, une petite éléphante de cinq jours. Keeper la nourrit au biberon.',
      },
      {
        en: 'One night, Ambia the giraffe arrived. She was weak after her long journey. Because of her long neck, Keeper held the bottle high.',
        fr: 'Une nuit, arriva Ambia la girafe. Elle était faible après son long voyage. À cause de son long cou, Keeper tint le biberon très haut.',
      },
      {
        en: 'The last orphans were three hungry cubs: Kopi, Kepi and Keji. The team worked hard every day so that one day these animals could look after themselves and return to the wild.',
        fr: 'Les derniers orphelins furent trois lionceaux affamés : Kopi, Kepi et Keji. L’équipe travaille dur pour qu’un jour ces animaux retournent dans la nature.',
      },
    ],
    glossary: [
      { en: 'nursery', fr: 'l’orphelinat' },
      { en: 'orphaned', fr: 'orphelins' },
      { en: 'thin', fr: 'maigre' },
      { en: 'helicopter', fr: 'l’hélicoptère' },
      { en: 'weak', fr: 'faible' },
      { en: 'cubs', fr: 'les lionceaux' },
    ],
    questions: [
      { q: 'Que fait Keeper ?', options: ['Il s’occupe d’animaux orphelins', 'Il pêche', 'Il vole'], answer: 'Il s’occupe d’animaux orphelins', explain: 'Keeper and his nursery for orphaned animals.' },
      { q: 'Comment Nomsa se sent-elle en arrivant ?', options: ['Maigre et triste', 'Contente', 'En colère'], answer: 'Maigre et triste', explain: 'She was thin and sad.' },
      { q: 'Comment Ndiwa arrive-t-elle ?', options: ['En hélicoptère', 'À pied', 'En bateau'], answer: 'En hélicoptère', explain: 'One day a helicopter landed.' },
      { q: 'Pourquoi Keeper tient-il le biberon haut pour Ambia ?', options: ['À cause de son long cou', 'Parce qu’il est assis', 'Pour la taquiner'], answer: 'À cause de son long cou', explain: 'Because of her long neck, Keeper held the bottle high.' },
    ],
  },
  {
    id: 'st-a2-jus-citron',
    title: { en: 'Let’s Make Lemon Juice', fr: 'Faisons du jus de citron' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook and Nomsa Mdlalose', 36041, 'Afrique australe'),
    level: 'a2',
    intro: 'Une recette de jus de citron partagé entre amis. Vocabulaire de la cuisine et des quantités.',
    paragraphs: [
      {
        en: 'Here is a jug of lemon juice. It is cold and sweet. There are eight of us. How can we share it equally?',
        fr: 'Voici une carafe de jus de citron. Il est froid et sucré. Nous sommes huit. Comment le partager à parts égales ?',
      },
      {
        en: 'We can measure eight equal parts on the jug. Cut a string to the height of the juice, then fold it into eight equal parts.',
        fr: 'On peut mesurer huit parts égales sur la carape. Coupe une ficelle à la hauteur du jus, puis plie-la en huit parts égales.',
      },
      {
        en: 'Mark the parts on the jug. Now pour eight equal amounts. When it is finished, we want to drink more! How do you make it?',
        fr: 'Marque les parts sur la carafe. À présent, sers huit parts égales. Quand c’est fini, on en veut encore ! Comment le prépare-t-on ?',
      },
      {
        en: 'For the juice: seven cups of water, two cups of sugar, and the juice of one cup of lemons. Squeeze about seven ripe lemons.',
        fr: 'Pour le jus : sept tasses d’eau, deux tasses de sucre, et le jus d’environ sept citrons mûrs à presser.',
      },
      {
        en: 'Mix the sugar and lemon juice with two cups of cold water. Stir until the sugar dissolves, then mix in five more cups of cold water.',
        fr: 'Mélange le sucre et le jus de citron avec deux tasses d’eau froide. Remue jusqu’à dissolution du sucre, puis ajoute cinq tasses d’eau froide.',
      },
    ],
    glossary: [
      { en: 'jug', fr: 'la carafe' },
      { en: 'equally', fr: 'à parts égales' },
      { en: 'string', fr: 'la ficelle' },
      { en: 'sugar', fr: 'le sucre' },
      { en: 'squeeze', fr: 'presser' },
      { en: 'dissolves', fr: 'se dissout' },
    ],
    questions: [
      { q: 'Combien de personnes doivent partager le jus ?', options: ['Huit', 'Deux', 'Cinq'], answer: 'Huit', explain: 'There are eight of us.' },
      { q: 'Comment mesure-t-on les parts égales ?', options: ['Avec une ficelle pliée', 'Avec une cuillère', 'Au hasard'], answer: 'Avec une ficelle pliée', explain: 'Cut a string… then fold it into eight equal parts.' },
      { q: 'Combien de citrons faut-il environ ?', options: ['Sept', 'Un', 'Vingt'], answer: 'Sept', explain: 'Squeeze about seven ripe lemons.' },
      { q: 'Que fait-on avant d’ajouter l’eau restante ?', options: ['On remue pour dissoudre le sucre', 'On chauffe', 'On gèle'], answer: 'On remue pour dissoudre le sucre', explain: 'Stir until the sugar dissolves.' },
    ],
  },

  // ==================== Niveau B1 ====================
  {
    id: 'st-b1-bouche-main',
    title: { en: 'Mouth and Hand', fr: 'La bouche et la main' },
    origin: { kind: 'sourced', note: 'conte de sagesse ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook', 24467, 'Afrique australe'),
    level: 'b1',
    intro: 'Deux amis, un chien perdu et retrouvé. Conte sur l’entraide et la confiance.',
    paragraphs: [
      {
        en: 'Long ago, Mouth and Hand were two friends who shared everything they had. After Mouth’s wife died, Hand’s machete went missing near the grave where they had buried her.',
        fr: 'Il y a longtemps, la Bouche et la Main étaient deux amis. Après la mort de la femme de la Bouche, la machette de la Main disparut près de la tombe.',
      },
      {
        en: 'Mouth feared he had lost his friend’s machete, so he went to Hand to ask forgiveness.',
        fr: 'La Bouche craignit d’avoir perdu la machette de son ami, et alla voir la Main pour demander pardon.',
      },
      {
        en: 'On the way home, Mouth found a dog carrying the machete. From then on he called the dog his Helper.',
        fr: 'Sur le chemin du retour, la Bouche trouva un chien qui portait la machette. Dès lors, elle appela le chien son Aide.',
      },
      {
        en: 'Later, Hand had no hunting dog of his own, so he borrowed Helper from his friend. The dog obeyed him and did everything he asked of him.',
        fr: 'Plus tard, la Main n’avait plus de chien de chasse, et emprunta l’Aide à son ami. Le chien faisait tout ce qu’on lui demandait.',
      },
      {
        en: 'One day Helper got lost in the forest while they were hunting. Hand returned without him, and Mouth was very unhappy about it. He told Hand to bring his Helper back, and the two friends had a long argument about it.',
        fr: 'Un jour, l’Aide se perdit dans la forêt. La Main rentra sans lui, et la Bouche fut très mécontente. Elle dit à la Main de lui rapporter son Aide.',
      },
    ],
    glossary: [
      { en: 'machete', fr: 'la machette' },
      { en: 'missing', fr: 'disparue' },
      { en: 'forgiveness', fr: 'le pardon' },
      { en: 'helper', fr: 'l’aide' },
      { en: 'borrowed', fr: 'a emprunté' },
      { en: 'forest', fr: 'la forêt' },
    ],
    questions: [
      { q: 'Que perd Hand près de la tombe ?', options: ['Sa machette', 'Son chien', 'Son argent'], answer: 'Sa machette', explain: 'Hand’s machete went missing near the grave.' },
      { q: 'Que fait la Bouche en trouvant la machette ?', options: ['Elle appelle le chien son Aide', 'Elle la cache', 'Elle la vend'], answer: 'Elle appelle le chien son Aide', explain: 'From then on he called the dog his Helper.' },
      { q: 'Pourquoi la Main emprunte-t-elle le chien ?', options: ['Il n’a plus de chien de chasse', 'Il veut le vendre', 'Il part en voyage'], answer: 'Il n’a plus de chien de chasse', explain: 'Later, Hand had no hunting dog, so he borrowed Helper.' },
      { q: 'Comment se termine l’histoire ?', options: ['L’Aide se perd et la Bouche veut le récupérer', 'La Main vend le chien', 'Les deux amis se réconcilient'], answer: 'L’Aide se perd et la Bouche veut le récupérer', explain: 'He told Hand to bring his Helper back.' },
    ],
  },
  {
    id: 'st-b1-ernst-mangouste',
    title: { en: 'Ernst and the Jackal', fr: 'Ernst et le chacal' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook', 17484, 'Afrique australe'),
    level: 'b1',
    intro: 'Un chacal malin, un garçon qui aide, et une dette de gratitude payée chaque jour.',
    paragraphs: [
      {
        en: 'One day a jackal fell sick in the bush. His stomach hurt badly, and only human medicine could help him, so he dragged himself all the way to a town clinic.',
        fr: 'Un jour, un chacal tomba malade. Il avait mal au ventre, et seule la médecine humaine pouvait l’aider, alors il se traîna jusqu’à une clinique de la ville.',
      },
      {
        en: '"Go away! This place is for sick people, not animals," shouted the nurse. So the clever jackal made a plan.',
        fr: '« Va-t’en ! C’est un endroit pour les malades, pas pour les animaux, » cria l’infirmière. Alors le malin chacal fit un plan.',
      },
      {
        en: 'He asked a waiting boy named Ernst to fetch the medicine for him, promising a fat bird every day in return. Ernst was hungry himself and felt sorry for the poor animal.',
        fr: 'Il demanda à un garçon qui attendait, prénommé Ernst, d’aller chercher le médicament, en promettant un gros oiseau chaque jour. Ernst avait faim et eut pitié de lui.',
      },
      {
        en: 'Ernst brought the medicine and gave it to him. The jackal licked it up, recovered at once, and ran off over the veld without even looking back at the boy.',
        fr: 'Ernst apporta le médicament. Le chacal le lécha, guérit aussitôt, et s’enfuit dans la savane sans se retourner.',
      },
      {
        en: 'That night the family went hungry, because they had no food in the house. But each morning a fat bird waited on the doorstep, and this went on for years, until Ernst grew up and became an animal doctor.',
        fr: 'Cette nuit-là, la famille dormit à jeun. Mais chaque matin, un gros oiseau attendait sur le seuil, jusqu’à ce qu’Ernst grandisse et devienne médecin des animaux.',
      },
    ],
    glossary: [
      { en: 'jackal', fr: 'le chacal' },
      { en: 'sick', fr: 'malade' },
      { en: 'clinic', fr: 'la clinique' },
      { en: 'fetch', fr: 'aller chercher' },
      { en: 'at once', fr: 'tout de suite' },
      { en: 'doorstep', fr: 'le seuil de la porte' },
    ],
    questions: [
      { q: 'Pourquoi le chacal va-t-il à la clinique ?', options: ['Il est malade', 'Il a faim', 'Il veut voir le garçon'], answer: 'Il est malade', explain: 'One day a jackal fell sick. Only human medicine could help him.' },
      { q: 'Que promet le chacal à Ernst ?', options: ['Un oiseau chaque jour', 'De l’argent', 'Un sac'], answer: 'Un oiseau chaque jour', explain: 'promising a fat bird every day.' },
      { q: 'Que fait le chacal une fois guéri ?', options: ['Il s’enfuit sans se retourner', 'Il remercie Ernst', 'Il reste à la clinique'], answer: 'Il s’enfuit sans se retourner', explain: 'ran off over the veld without looking back.' },
      { q: 'Que reçoit la famille chaque matin ?', options: ['Un gros oiseau sur le seuil', 'Du pain', 'Rien'], answer: 'Un gros oiseau sur le seuil', explain: 'each morning a fat bird waited on the doorstep.' },
      { q: 'Que devient Ernst en grandissant ?', options: ['Médecin des animaux', 'Chasseur', 'Vendeur'], answer: 'Médecin des animaux', explain: 'until Ernst grew up and became an animal doctor.' },
    ],
  },
  {
    id: 'st-b1-ugali-poisson',
    title: { en: 'Ugali and Fish', fr: 'Ugali et le Poisson' },
    origin: { kind: 'sourced', note: 'conte de sagesse ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook', 24477, 'Afrique de l’Est'),
    level: 'b1',
    intro: 'Ugali et le Poisson sont amis, mais le Poisson trahit la confiance. Un conte sur l’amitié bâtie sur le mensonge.',
    paragraphs: [
      {
        en: 'Long ago, Ugali and Fish lived together in a village by the water, and they grew up to be close friends who did everything together.',
        fr: 'Il y a longtemps, Ugali et le Poisson vivaient ensemble dans un village et devinrent de très bons amis.',
      },
      {
        en: 'One day, Fish asked Ugali to accompany him to the lake for a swim. At the shore, Fish dived in first and swam out happily for a while.',
        fr: 'Un jour, le Poisson demanda à Ugali de l’accompagner au lac. Sur la rive, le Poisson plongea le premier et nagea un moment.',
      },
      {
        en: '"Now it is your turn," said Fish. Ugali answered, "I cannot swim. If I dive in, I will drown and dissolve."',
        fr: '« À ton tour maintenant, » dit le Poisson. Ugali répondit : « Je ne sais pas nager. Si je plonge, je me noierai et me dissoudrai. »',
      },
      {
        en: 'Fish persuaded him, saying, "Please try. You will not dissolve, and if you drown, I will rescue you myself." So Ugali agreed and jumped in, but he could not float at all.',
        fr: 'Le Poisson le persuada : « Essaye, s’il te plaît. Si tu te noies, je te sauverai. » Mais quand Ugali ne put flotter, le Poisson ne le sauva pas.',
      },
      {
        en: 'A man nearby heard Fish complaining and came to ask what was wrong. Fish called the stupid Ugali a fool, so the man rescued Ugali from the water and ended their quarrel for good.',
        fr: 'Un homme entendit le Poisson et demanda ce qui n’allait pas. Le Poisson traita Ugali d’idiot. L’homme sauva Ugali et mit fin à leur conflit.',
      },
    ],
    glossary: [
      { en: 'close friends', fr: 'amis proches' },
      { en: 'shore', fr: 'la rive' },
      { en: 'dive', fr: 'plonger' },
      { en: 'drown', fr: 'se noyer' },
      { en: 'persuaded', fr: 'a persuadé' },
      { en: 'rescue', fr: 'sauver' },
    ],
    questions: [
      { q: 'Pourquoi Ugali refuse-t-il de plonger ?', options: ['Il ne sait pas nager', 'Il a froid', 'Il est malade'], answer: 'Il ne sait pas nager', explain: '« I cannot swim. If I dive in, I will drown and dissolve. »' },
      { q: 'Que promet le Poisson ?', options: ['Le sauver s’il se noie', 'Lui apprendre à nager', 'Lui donner à manger'], answer: 'Le sauver s’il se noie', explain: '« If you drown, I will rescue you. »' },
      { q: 'Que fait le Poisson quand Ugali coule ?', options: ['Il ne le sauve pas', 'Il appelle de l’aide', 'Il plonge'], answer: 'Il ne le sauve pas', explain: 'Fish did not rescue him.' },
      { q: 'Qui finit par sauver Ugali ?', options: ['Un homme qui entend le Poisson', 'Le crocodile', 'Le pêcheur'], answer: 'Un homme qui entend le Poisson', explain: 'A man heard Fish… The man rescued Ugali.' },
    ],
  },
  {
    id: 'st-b1-flamants',
    title: { en: 'Why Flamingos Are Pink', fr: 'Pourquoi les flamants roses sont roses' },
    origin: { kind: 'sourced', note: 'texte documentaire libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook', 36036, 'Afrique de l’Est'),
    level: 'b1',
    intro: 'Le rose des flamants vient de leur nourriture. Un texte informatif sur ces grands oiseaux des lacs salés.',
    paragraphs: [
      {
        en: 'Flamingos are large birds with pink, red or orange feathers. In fact, they get their colour from the food they eat, which contains a natural dye.',
        fr: 'Les flamants sont de grands oiseaux aux plumes roses, rouges ou orange. Ils tirent leur couleur de leur nourriture, qui contient un colorant naturel.',
      },
      {
        en: 'They eat shrimps, crabs and tiny water plants that grow in the lakes. If they cannot get this special food for a long time, they slowly become white.',
        fr: 'Ils mangent des crevettes, des crabes et de petites plantes aquatiques. S’ils ne trouvent pas cette nourriture, ils deviennent blancs.',
      },
      {
        en: 'Many flamingos lived in Africa then, near lakes and lagoons. They can survive where the water is very salty, and even toxic to humans.',
        fr: 'Beaucoup de flamants vivent en Afrique, près des lacs et des lagunes. Ils peuvent vivre là où l’eau est très salée, même toxique pour les humains.',
      },
      {
        en: 'They have long thin legs that helped them walk in water, webbed feet for the soft mud, and long necks and curved bills to catch food under the surface.',
        fr: 'Ils ont de longues pattes fines pour marcher dans l’eau, des pattes palmées pour la boue, et un long cou et un bec courbé pour attraper leur nourriture sous l’eau.',
      },
      {
        en: 'Flamingos lived in large groups called colonies, sometimes numbering over a million birds. They played an important role, because they kept the salty lakes healthy.',
        fr: 'Les flamants vivent en groupes appelés colonies, parfois d’un million d’oiseaux. Ils jouent un rôle important en maintenant les lacs salés en bonne santé.',
      },
    ],
    glossary: [
      { en: 'feathers', fr: 'les plumes' },
      { en: 'dye', fr: 'le colorant' },
      { en: 'salty', fr: 'salé' },
      { en: 'webbed feet', fr: 'les pattes palmées' },
      { en: 'curved bills', fr: 'les becs courbés' },
      { en: 'colonies', fr: 'les colonies' },
    ],
    questions: [
      { q: 'D’où vient le rose des flamants ?', options: ['De leur nourriture', 'Du soleil', 'De leur âge'], answer: 'De leur nourriture', explain: 'They get their colour from their food, which contains a natural dye.' },
      { q: 'Que deviennent-ils sans cette nourriture ?', options: ['Blancs', 'Noirs', 'Gris'], answer: 'Blancs', explain: 'If they cannot get this food, they become white.' },
      { q: 'Où peuvent-ils vivre ?', options: ['Là où l’eau est très salée', 'Dans le désert sec', 'En ville'], answer: 'Là où l’eau est très salée', explain: 'They can live where water is very salty, even toxic to humans.' },
      { q: 'Comment attrapent-ils leur nourriture sous l’eau ?', options: ['Avec un long cou et un bec courbé', 'Avec les pattes', 'Avec la queue'], answer: 'Avec un long cou et un bec courbé', explain: 'long necks and curved bills to catch food under water.' },
    ],
  },
  {
    id: 'st-b1-roi-foret',
    title: { en: 'The New King of the Forest', fr: 'Le nouveau roi de la forêt' },
    origin: { kind: 'sourced', note: 'texte libre ' + ASB + ' (CC BY 4.0), adapté au format court' },
    attribution: attribution('African Storybook', 35085, 'Afrique australe'),
    level: 'b1',
    intro: 'Les animaux de la forêt s’affrontent pour devenir le nouveau roi — et le vainqueur n’est pas celui qu’on attendait.',
    paragraphs: [
      {
        en: 'One day the King of the Forest decided that it was time to find the next king. He called all the animals together and told them, “The new king will have to win a competition.”',
        fr: 'Un jour, le roi de la forêt décida qu’il était temps de trouver le prochain roi. Il rassembla tous les animaux et leur dit : « Le nouveau roi devra gagner une compétition. »',
      },
      {
        en: 'He explained the rule: “Anyone who wants to be king must throw my magic spear. The spear must stand on its sharp point. The first animal to do that will be the next King of the Forest.” All the animals were very excited.',
        fr: 'Il expliqua la règle : « Celui qui veut être roi doit lancer ma lance magique. La lance doit se planter sur sa pointe. Le premier animal qui y arrive sera le nouveau roi de la forêt. » Tous les animaux étaient très excités.',
      },
      {
        en: 'Elephant threw the spear first. The magic spear failed to stand on its sharp point and fell flat on the ground. Elephant was very angry. Wild Pig tried next, but he failed too and walked away angry.',
        fr: 'L’éléphant lança la lance en premier. La lance magique ne se planta pas sur sa pointe et tomba à plat sur le sol. L’éléphant était très en colère. Le phacochère essaya ensuite, mais il échoua lui aussi et partit fâché.',
      },
      {
        en: 'Then came Baboon. He threw the spear with all his strength, but it flew into the sky and fell flat on the ground. He too failed, and sat down with disbelief.',
        fr: 'Puis vint le babouin. Il lança la lance de toutes ses forces, mais elle s’envola dans le ciel et retomba à plat sur le sol. Il échoua lui aussi et s’assit, incrédule.',
      },
      {
        en: 'At the end, Deer shouted, “It is my turn!” All the animals looked at him with disbelief and laughed. Deer ignored them, took the spear and threw it with all his strength.',
        fr: 'À la fin, le cerf cria : « C’est mon tour ! » Tous les animaux le regardèrent avec incrédulité et rirent. Le cerf les ignora, prit la lance et la lança de toutes ses forces.',
      },
      {
        en: 'The spear made a curve and landed in the ground on its sharp point. The animals were surprised. They could not believe that Deer would be the new King of the Forest. A ceremony was organised, and Deer became the new king.',
        fr: 'La lance décrivit une courbe et se planta dans le sol sur sa pointe. Les animaux furent surpris. Ils ne pouvaient pas croire que le cerf serait le nouveau roi de la forêt. Une cérémonie fut organisée, et le cerf devint le nouveau roi.',
      },
    ],
    glossary: [
      { en: 'competition', fr: 'la compétition' },
      { en: 'spear', fr: 'la lance' },
      { en: 'sharp', fr: 'pointu' },
      { en: 'ground', fr: 'le sol' },
      { en: 'strength', fr: 'la force' },
      { en: 'disbelief', fr: 'l’incrédulité' },
      { en: 'curve', fr: 'la courbe' },
    ],
    questions: [
      { q: 'Pourquoi le roi de la forêt organise-t-il une compétition ?', options: ['Pour choisir le prochain roi', 'Pour trouver de la nourriture', 'Pour fêter la saison des pluies'], answer: 'Pour choisir le prochain roi', explain: '« It was time for him to find the next King. »' },
      { q: 'Combien d’animaux échouent avant le cerf ?', options: ['Trois : l’éléphant, le phacochère et le babouin', 'Un seul', 'Aucun'], answer: 'Trois : l’éléphant, le phacochère et le babouin', explain: 'Elephant, Wild Pig and Baboon all failed.' },
      { q: 'Comment les animaux réagissent-ils quand le cerf réussit ?', options: ['Ils sont surpris et n’y croient pas', 'Ils sont furieux', 'Ils partent sans rien dire'], answer: 'Ils sont surpris et n’y croient pas', explain: '« They could not believe that Deer would be the new King. » — « would » pour le futur vu du passé.' },
      { q: 'Quelle leçon tire-t-on de l’histoire ?', options: ['Ne pas juger sur les apparences', 'Il faut toujours lancer une lance', 'Les plus grands gagnent toujours'], answer: 'Ne pas juger sur les apparences', explain: 'Les animaux ont ri du cerf avant de le voir gagner.' },
    ],
  },
];

export const SOURCED_BY_ID: Record<string, Story> = Object.fromEntries(
  SOURCED_STORIES.map((s) => [s.id, s]),
);
