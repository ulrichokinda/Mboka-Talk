# Fiche projet — Mboka Talk 🇨🇬🗣️→🌍

**Version 2.6 · octobre 2026 · document maître** (la V1 livrée du code reste décrite dans `README.md` ; cette fiche fixe le cap produit et s'enrichit à chaque priorité validée). Cette révision ajoute la **Priorité 12** (comptes & paiement : Firebase Auth, passerelle SasPay, codes d'accès) et affine la **Priorité 11** (chansons) : recalage manuel des horodatages (§11.2 point 5) et renforcement SRS à l'échec du quiz (§11.4 point 5).

> **Comment lire cette fiche :** chaque décision priorisée s'ajoute comme section numérotée.
> La **Priorité 1** (contenu par métier, panafricain) est documentée en section 1, la
> **Priorité 2** (module « Sons difficiles », discrimination phonétique sans IA) en section 2,
> la **Priorité 3** (cadrage du contenu MVP, « tronc commun ») en section 3, la
> **Priorité 4** (streak & défi quotidien léger) en section 4, la **Priorité 5** (profondeur
> pédagogique : grammaire progressive, anglais réel, culture, SRS généralisé) en section 5, la
> **Priorité 6** (compétences pratiques : écoute progressive, écrit guidé, tests de niveau et de
> progression) en section 6, la **Priorité 7** (rappel intelligent, tableau de bord, parrainage) en
> section 7, la **Priorité 8** (ancrage local : i18n, voix africaines, data saver, mobile money) en
> section 8, la **Priorité 9** (module conjugaison anglaise) en section 9, la **Priorité 10**
> (histoires courtes) en section 10, la **Priorité 11** (apprendre par les chansons) en section 11, la
> **Priorité 12** (comptes & paiement — Firebase Auth et passerelle SasPay) en section 12.

---

## 0. Positionnement produit (rappel du cap)

**Cible : toute l'Afrique francophone** — pas un pays. Marchés principaux : Côte d'Ivoire, Sénégal,
Cameroun, RDC, Congo-Brazzaville, Mali, Bénin, Burkina, Togo, Niger, Guinée, Gabon, Madagascar,
Tchad, RCA, Comores, Haïti (diaspora/tourisme).

**Contraintes produit non négociables :**

- 💰 **Prix en FCFA** (zone UEMOA + CEMAC) et équivalents locaux hors zone (RDC : USD/CDF ;
  Guinée : GNF ; Madagascar : MGA ; Comores : KMF). Pay-as-you-go, sans abonnement.
- 📱 **Paiement mobile money** : Orange Money, MTN MoMo, Moov Money, **Wave** (Sénégal, CIV,
  Mali, Burkina), Airtel Money (RDC, Madagascar), Free Money, M-Pesa (Comores), etc.
- 📴 **100 % hors-ligne** après installation ; pas de streaming audio/vidéo.
- ⚡ **Compatible entrée de gamme Android** (Android 7+, 1-2 Go RAM, 30-50 Mo installés),
  sessions courtes (5-8 min), peu de données mobiles.

**Différenciation face à Duolingo, Babbel, Elsa Speak, FunEasyLearn :**

1. Payable en FCFA via mobile money, sans carte bancaire ni prix en euros.
2. Léger et offline : pas besoin de data pour travailler.
3. **Contenu « par métier » ancré dans les situations de travail réelles** en Afrique
   francophone, co-construit avec les professionnels eux-mêmes — l'avantage que les
   concurrents internationaux n'ont pas sur ce terrain.
4. Interface et pédagogie 100 % en français, adaptées à des apprenants non débutants en
   informatique.

---

## 1. PRIORITÉ 1 — Contenu par métier (V1 panafricain)

### 1.1 Objectif

> ✅ **État d'avancement (septembre 2026) :** la Priorité 1 est **implémentée dans l'app** —
> 7 modules métiers et 38 leçons jouables dans `src/data/professions/`, 1re leçon gratuite par
> pack, fiches d'urgence, exemples ancrés dans plusieurs pays. Restent à faire : enregistrements
> audio réels, validation terrain approfondie des dialogues, paiement mobile money réel.

Donner à un travailleur francophone (chauffeur, vigile, réceptionniste, vendeur, guide…) de quoi
**tenir une conversation de travail en anglais avec un client anglophone** : accueillir, comprendre,
répondre, négocier, gérer une réclamation, encaisser. Ce n'est pas de l'anglais général : c'est
l'anglais _du poste_, appris vite, par situation, hors-ligne.

Chaque module suit le modèle de leçon déjà en place dans l'app (objectif → vocabulaire → phrases
clés → dialogue mis en situation → petit test → bilan) et alimente la révision espacée existante.
Un module = **un pack de leçons payant** dans l'architecture actuelle (`Packs` + `lessons.ts`).

### 1.2 Méthode d'authenticité (non négociable)

Le contenu doit refléter **ce qui se dit vraiment au travail**, pas un anglais de manuel :

- **Validation terrain obligatoire avant enregistrement.** Chaque module est relu par des
  professionnels en exercice (ateliers courts payés) : chauffeurs de gare routière et d'aéroport,
  vigiles d'immeubles/commerces, réceptionnistes et femmes/valets de chambre d'hôtels,
  vendeurs de marché et de boutique, guides, agents de centres d'appels télécoms/banques.
- **Corpus de phrases réelles** : les scénarios ci-dessous sont des reconstitutions de situations
  documentées ; ils doivent être corrigés/enrichis avec les mots exacts employés sur le terrain
  (formules de courtoisie, prix, objets, trajets, appellations « sir/madam », etc.).
- **Audio par des voix locales anglophones** (nigériane, ghanéenne, kényane, sud-africaine…)
  enregistrées en bas débit (Opus/MP3) ; la synthèse vocale actuelle sert en attendant.
- **Exemples ancrés dans plusieurs pays** : on n'apprend pas l'anglais avec des exemples que
  seul un Congolais reconnaît. Varier villes, lieux et situations (Abidjan, Dakar, Douala,
  Kinshasa, Cotonou, Bamako…) sans référence à un seul pays.

### 1.3 Format type d'un module métier

| Élément               | Définition                                                                                                       |
| --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Nombre de leçons      | 4 à 6 par module (une leçon = une situation de travail réelle)                                                   |
| Durée d'une leçon     | 6-8 minutes, offline, avec écoute/répétition                                                                     |
| Structure d'une leçon | Objectif → vocabulaire (6-8 mots) → phrases clés (4-5) → dialogue (5-7 répliques) → test → bilan                 |
| Types d'exercices     | Quiz choix multiple, écoute et comprends (TTS → audio réel), association ; le tout auto-généré comme aujourd'hui |
| Révision              | Les mots et phrases du métier rejoignent les cartes SRS de l'app                                                 |
| Bonus module          | « Fiche d'urgence » (10 phrases à connaître absolument, mode rapide)                                             |
| Déblocage             | 1re leçon du module gratuite ; pack complet payant (FCFA, simulation → mobile money)                             |

**Note produit :** le module doit tenir dans ~1-2 Mo de contenu audio par pack pour rester sous la
contrainte de taille et se charger hors-ligne.

---

### 1.4 Les sept modules prioritaires

#### 1.4.1 🚕 Chauffeur (taxi, VTC, interurbain)

**Qui & où :** chauffeurs de taxi en ville et à l'aéroport, chauffeurs VTC (Bolt, Uber, Yango,
Heetch…), chauffeurs interurbains (minibus, sept-places, benskin…) — Abidjan, Dakar, Douala,
Kinshasa, Brazzaville, Cotonou, Lomé, Yaoundé…

**Situations types :**

1. Prendre un client anglophone à l'aéroport (panneau, heure d'arrivée, vol retardé).
2. Négocier la course **avant** de démarrer (« Combien pour aller à… ? ») et donner un prix ferme.
3. Comprendre la destination, les étapes et les demandes de détour.
4. Gérer le paiement : espèces, monnaie, ou mobile money.
5. Passager pressé, en retard à son vol ou à une réunion.
6. Appel téléphonique du client : « Je suis à la sortie B », « Ma réunion est finie plus tôt ».
7. Trajet interurbain : gare routière, départ quand le véhicule est plein, bagages.
8. Incident : panne, contrôle de police, passager qui veut descendre en cours de route.

**Phrases clés prioritaires (à valider sur le terrain) :**

| English                                         | Français                                        |
| ----------------------------------------------- | ----------------------------------------------- |
| Where are you going, sir?                       | Où allez-vous, monsieur ?                       |
| How much is it to the airport?                  | C'est combien pour l'aéroport ?                 |
| I'll take you for 3,000 francs.                 | Je vous y emmène pour 3 000 francs.             |
| Is that cash or mobile money?                   | Espèces ou mobile money ?                       |
| Do you have smaller change?                     | Avez-vous de la petite monnaie ?                |
| I can't go below 2,500.                         | Je ne peux pas descendre en dessous de 2 500.   |
| Please fasten your seatbelt.                    | Attachez votre ceinture, s'il vous plaît.       |
| Wait here, I'll come back in ten minutes.       | Attendez ici, je reviens dans dix minutes.      |
| My car broke down.                              | Ma voiture est en panne.                        |
| Your hotel is on the left, near the big market. | Votre hôtel est à gauche, près du grand marché. |

**Scène type (reconstitution, à valider) :** client anglophone à la sortie de l'aéroport, nuit,
valise ; le chauffeur propose un prix forfaitaire clair avant le départ, confirme le paiement par
mobile money, gère la circulation et le dépôt à l'hôtel.

**Format module « Chauffeur » (6 leçons) :**

1. Accueillir et comprendre la destination
2. Négocier et annoncer le prix (FCFA, forfait vs compteur)
3. En route : détours, circulation, indications
4. Paiement et monnaie (cash + mobile money)
5. Au téléphone avec le client (retards, changements de lieu)
6. Situations difficiles (panne, contrôle, client mécontent) + fiche d'urgence

**À valider avec de vrais chauffeurs :** les montants usuels par ville (trajet aéroport-centre,
course intra-muros), les expressions locales pour « gare routière », « il faut faire le plein »,
les phrases exactes de négociation, et le vocabulaire des applications VTC.

---

#### 1.4.2 🛡️ Agent de sécurité / vigile

**Qui & où :** vigiles d'immeubles de bureaux, banques, hôtels, supermarchés, résidences,
entrepôts ; agents de sécurité privée (groupes de gardiennage très présents à Abidjan, Dakar,
Douala, Kinshasa). Contact régulier avec clients/visiteurs anglophones (ONG, pétroliers,
diaspora, touristes).

**Situations types :**

1. Contrôle d'accès : « Bonjour monsieur, puis-je voir votre badge/pièce d'identité ? »
2. Enregistrer un visiteur (registre, nom, société, heure d'entrée/sortie).
3. Indiquer où aller (bureau de X, parking, salle de réunion).
4. Refuser poliment l'accès à une zone interdite.
5. Gérer une personne qui insiste, s'énerve ou veut entrer sans autorisation.
6. Annonce d'un incendie/évacuation ; premiers secours ; appeler la police/les pompiers.
7. Fouille/contrôle de sacs ou de véhicules à l'entrée d'un site sensible.
8. Compte-rendu simple à son supérieur ou au client (incidents, objets trouvés).

**Phrases clés prioritaires :**

| English                                        | Français                                             |
| ---------------------------------------------- | ---------------------------------------------------- |
| Good morning. Can I see your ID/badge, please? | Bonjour. Puis-je voir votre pièce d'identité/badge ? |
| Please sign in here.                           | Veuillez vous inscrire ici.                          |
| Who are you here to see?                       | Qui venez-vous voir ?                                |
| I'll call the office to confirm.               | Je vais appeler le bureau pour confirmer.            |
| I'm sorry, this area is restricted.            | Désolé, cette zone est interdite.                    |
| Please wait here.                              | Attendez ici, s'il vous plaît.                       |
| Please stay calm.                              | Restez calme, s'il vous plaît.                       |
| I'm going to call my supervisor.               | Je vais appeler mon responsable.                     |
| Fire! Please leave the building.               | Au feu ! Veuillez quitter le bâtiment.               |
| The meeting room is on the 3rd floor.          | La salle de réunion est au 3e étage.                 |

**Scène type :** un visiteur anglophone sans badge se présente à la réception d'une société
pétrolière ; le vigile l'accueille, vérifie son rendez-vous par téléphone, l'enregistre, lui montre
le chemin et signale son départ. Deuxième scène : un homme insiste pour entrer dans une zone
interdite sans autorisation ; refus poli et ferme, appel du supérieur.

**Format module « Sécurité » (5 leçons) :**

1. Accueillir et contrôler l'accès (badge, identité)
2. Enregistrer les visiteurs et les orienter
3. Refuser poliment (zones interdites, horaires)
4. Situations de crise (incendie, évacuation, personne agressive, urgences)
5. Compte-rendu et appel radio/téléphone + fiche d'urgence

**À valider avec de vrais vigiles/agents :** les procédures réelles des sociétés de gardiennage,
le registre des visiteurs, le vocabulaire des talkies-walkies et les consignes de sécurité standard.

---

#### 1.4.3 🏨 Hôtellerie & restauration (dont réception d'hôtel 5 étoiles)

**Qui & où :** réceptionnistes (day/night), personnel de la conciergerie, bagagistes, femmes et
valets de chambre, serveurs, chefs de rang, barmen — hôtels de standing à Abidjan, Dakar,
Kinshasa, Douala, Cotonou, Brazzaville (clientèle affaires, ONU, ONG, compagnies pétrolières,
touristes) ; restaurants, snack-bars, maquis haut de gamme.

**Situations types (réception 5 étoiles) :**

1. Réservation : recevoir un appel ou un client sans réservation (disponibilités, tarifs, nuitée).
2. Check-in : passeport, fiche, précautions (caution), chambre, ascenseur, wifi.
3. Check-out : facture, mini-bar, coffre, départ taxi/aéroport, remerciements.
4. Demandes clients : réveil, bagages, navette aéroport, chambre supplémentaire, lit bébé.
5. **Réclamations** : climatisation/wifi en panne, bruit, chambre pas prête — s'excuser, proposer une solution, escalader.
6. Restauration : prendre la commande, conseiller, gérer une allergie, servir, addition, pourboire.
7. Femme/valet de chambre : service en chambre, « ne pas déranger », linge, mini-bar.
8. Urgences : client malade, coffre-fort oublié, objet perdu, départ anticipé.

**Phrases clés prioritaires :**

| English                                                         | Français                                                                  |
| --------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Do you have a reservation, madam?                               | Avez-vous une réservation, madame ?                                       |
| I'm afraid we're fully booked tonight.                          | Je regrette, nous sommes complets ce soir.                                |
| A standard room is 45,000 francs per night, breakfast included. | Une chambre standard est à 45 000 francs la nuit, petit-déjeuner compris. |
| May I see your passport, please?                                | Puis-je voir votre passeport ?                                            |
| Your room is on the 5th floor. Here is your key card.           | Votre chambre est au 5e étage. Voici votre carte-clé.                     |
| Breakfast is served from 6:30 to 10:00.                         | Le petit-déjeuner est servi de 6 h 30 à 10 h.                             |
| I'm very sorry. I'll send someone to fix it right away.         | Je suis vraiment désolé. J'envoie quelqu'un tout de suite.                |
| Would you like a wake-up call at 6 a.m.?                        | Souhaitez-vous un réveil à 6 h ?                                          |
| Can I take your order?                                          | Puis-je prendre votre commande ?                                          |
| How would you like your steak?                                  | Quelle cuisson pour votre steak ?                                         |
| Is everything all right with your meal?                         | Tout se passe bien avec votre repas ?                                     |
| Here is your bill.                                              | Voici votre addition.                                                     |

**Scène type (réception) :** à 23 h, un voyageur d'affaires anglophone sans réservation arrive ;
toutes les chambres standard sont prises, mais une suite est disponible à un tarif supérieur ;
le réceptionniste propose le tarif, encaisse la caution par mobile money, explique le
petit-déjeuner et la navette, puis fait porter les bagages. Scène 2 : réclamation climatisation à
2 h du matin — excuses, technicien de garde, geste commercial (petit-déjeuner offert).

**Format module « Hôtellerie & restauration » (6 leçons) :**

1. Réception : accueillir et gérer les réservations
2. Check-in et check-out (documents, caution, facture)
3. Répondre aux demandes (réveil, bagages, navette, wifi)
4. Gérer les réclamations avec calme
5. Restaurant : prendre la commande et servir
6. Femme/valet de chambre & service en chambre + fiche d'urgence

**À valider avec de vrais réceptionnistes/serveurs :** les procédures réelles des hôtels
(caution, formulaires, horaires de check-out), les prix moyens par ville et catégorie, et les
phrases utilisées avec les clients anglophones (et leur accent : nigérian, américain, indien…).

---

#### 1.4.4 ✈️ Personnel aéroportuaire & agents de bord

**Qui & où :** agents d'enregistrement et d'embarquement, agents d'escale, bagagistes,
personnel au sol (sûreté, passerelle), hôtesses et stewards des compagnies desservant
Abidjan, Dakar, Douala, Kinshasa, Brazzaville, Cotonou, Lomé, Bamako…

**Situations types :**

1. Enregistrement : passeport, billet, bagages (poids, excédent), siège.
2. Bagages en excédent : faire payer en FCFA, donner le reçu.
3. Embarquement : annoncer les groupes, vérifier carte d'embarquement, orienter.
4. Vol retardé/annulé : annoncer, expliquer, réacheminer, gérer les passagers mécontents.
5. Passager qui a perdu un bagage ou un objet ; passager en correspondance pressé.
6. Annonces en anglais (retards, porte, embarquement) — voix claire et lente.
7. À bord : accueil, consignes de sécurité, service, passager qui a peur en avion, turbulences.
8. Passager à mobilité réduite, enfant seul, personne âgée.

**Phrases clés prioritaires :**

| English                                                | Français                                                     |
| ------------------------------------------------------ | ------------------------------------------------------------ |
| Good morning. Your passport and boarding pass, please. | Bonjour. Passeport et carte d'embarquement, s'il vous plaît. |
| How many bags are you checking in?                     | Combien de bagages en soute ?                                |
| Your bag is 3 kilos overweight.                        | Votre bagage est en excédent de 3 kilos.                     |
| The excess baggage fee is 5,000 francs.                | Les frais d'excédent sont de 5 000 francs.                   |
| We are now boarding rows 10 to 20.                     | Nous embarquons maintenant les rangées 10 à 20.              |
| Flight AT 532 to Paris is delayed by one hour.         | Le vol AT 532 pour Paris est retardé d'une heure.            |
| Please proceed to gate 7.                              | Rendez-vous à la porte 7, s'il vous plaît.                   |
| May I have your hand luggage tag, please?              | Puis-je avoir l'étiquette de votre bagage à main ?           |
| Please fasten your seatbelt.                           | Attachez votre ceinture, s'il vous plaît.                    |
| We will be landing in 20 minutes.                      | Nous atterrissons dans 20 minutes.                           |

**Scène type (escale) :** vol régional retardé, salle d'embarquement pleine ; un passager
anglophone s'inquiète de rater sa correspondance à Paris ; l'agent vérifie son itinéraire,
l'annonce clairement, le rassure sur la correspondance protégée et l'oriente vers la porte
d'embarquement dès l'annonce. Scène 2 (cabine) : passager nerveux pendant des turbulences.

**Format module « Aéroport & agents de bord » (5 leçons) :**

1. Enregistrement et bagages (poids, excédent, sièges)
2. Annonces et embarquement (retards, portes, groupes)
3. Passagers mécontents et imprévus (annulation, réacheminement)
4. À bord : accueil et consignes de sécurité
5. Service en vol et passagers particuliers + fiche d'urgence

**À valider avec de vrais agents :** procédures des compagnies locales/internationales, annonces
types, tarifs d'excédent réels, et le vocabulaire des correspondances et des cartes d'embarquement.

---

#### 1.4.5 🛒 Vendeurs et commerçants (marché, boutique, import-export)

**Qui & où :** vendeurs de marché, boutiques de quartier, commerces de vêtements/électronique,
grossistes, importateurs-exportateurs, e-commerçants. C'est le métier le plus pratiqué et celui
où l'anglais rapporte immédiatement (touristes, expatriés, clients d'Abidjan à Dakar en passant
par Kinshasa, fournisseurs chinois/turcs/indien).

**Situations types :**

1. Accueillir et engager la conversation (compliment, besoin du client).
2. Montrer les produits, expliquer qualité/provenance, tailles et couleurs.
3. Négocier le prix (déjà couvert en V1, à décliner par produit et par client).
4. Vente en gros / demi-gros : quantités, prix de gros, remise.
5. Paiement : espèces, mobile money, reçu ; monnaie à rendre.
6. Réclamation/échange : politique d'échange, garantie, remboursement.
7. Client régulier/étranger : fidélisation, « je vous garde l'article », livraison.
8. **Fournisseurs étrangers** (import-export) : commandes par téléphone/WhatsApp, prix FOB,
   délais, quantité, conteneur/colis.

**Phrases clés prioritaires :**

| English                                    | Français                                      |
| ------------------------------------------ | --------------------------------------------- |
| Welcome! What are you looking for?         | Bienvenue ! Que cherchez-vous ?               |
| This fabric is 100% cotton.                | Ce tissu est 100 % coton.                     |
| What size do you wear?                     | Quelle taille portez-vous ?                   |
| For you, I can do 8,000 — final price.     | Pour vous, je peux faire 8 000 — prix final.  |
| That's my best price.                      | C'est mon dernier prix.                       |
| I'm sorry, we don't exchange after 7 days. | Désolé, pas d'échange après 7 jours.          |
| How many pieces do you need?               | De combien de pièces avez-vous besoin ?       |
| I'll send you the price list by WhatsApp.  | Je vous envoie la liste de prix par WhatsApp. |
| Cash or mobile money?                      | Espèces ou mobile money ?                     |
| Can you confirm the delivery date?         | Pouvez-vous confirmer la date de livraison ?  |

**Scène type (boutique) :** une cliente anglophone hésite entre deux pagnes ; la vendeuse
explique la qualité, la différence de prix, propose une remise pour deux pièces, encaisse par
mobile money et donne le reçu. Scène 2 (importateur) : appel WhatsApp avec un fournisseur pour
commander 200 pièces, confirmer le prix unitaire et le délai d'expédition.

**Format module « Vente & commerce » (5 leçons) :**

1. Accueillir et comprendre le besoin du client
2. Présenter les produits (qualité, tailles, couleurs, origine)
3. Négocier et conclure (prix final, remise, quantité)
4. Paiement, reçu et monnaie (espèces + mobile money)
5. Après-vente : échanges, réclamations, fournisseurs étrangers + fiche d'urgence

**À valider avec de vrais vendeurs/commerçants :** les produits et lieux réels de chaque marché,
les prix moyens, les pratiques de négociation propres à chaque pays, et le vocabulaire de
l'import-export effectivement utilisé (WhatsApp vocal compris).

---

#### 1.4.6 🧭 Guides touristiques

**Qui & où :** guides urbains et culturels (Abidjan, Dakar/Gorée, Cotonou, Grand-Bassam,
Brazzaville/Kinshasa, Douala/Yaoundé), guides nature (réserve de Bandia, îles de Loos, parc de
la Pendjari, Virunga…), accompagnateurs de groupes, chauffeurs-guides.

**Situations types :**

1. Accueillir un groupe anglophone et se présenter (itinéraire, durée, règles).
2. Commenter les sites (histoire, monuments, culture) en anglais simple.
3. Gérer le groupe : compte, point de rendez-vous, horaires, retardataires.
4. Questions des visiteurs (prix d'entrée, photos, sécurité, toilettes, achats).
5. Marchandage au marché de souvenirs ; recommander un restaurant local.
6. Incident : visiteur perdu, malade, objet volé ; appeler les secours/le consulat.
7. Pourboires et fin de visite : remercier, recueillir les avis.

**Phrases clés prioritaires :**

| English                                            | Français                                               |
| -------------------------------------------------- | ------------------------------------------------------ |
| Welcome to Dakar. I'm your guide for today.        | Bienvenue à Dakar. Je suis votre guide aujourd'hui.    |
| Please stay with the group.                        | Restez avec le groupe, s'il vous plaît.                |
| We'll meet back here at 12:30.                     | Nous nous retrouvons ici à 12 h 30.                    |
| This monument was built in 1960.                   | Ce monument a été construit en 1960.                   |
| Entrance is 2,000 francs per person.               | L'entrée est de 2 000 francs par personne.             |
| Photos are allowed, but no flash inside.           | Photos autorisées, mais pas de flash à l'intérieur.    |
| Keep your valuables close.                         | Gardez vos objets de valeur près de vous.              |
| Does anyone need a restroom break?                 | Quelqu'un a-t-il besoin de faire une pause ?           |
| Any questions so far?                              | Des questions jusqu'ici ?                              |
| Thank you for coming. I hope you enjoyed the tour. | Merci d'être venus. J'espère que la visite vous a plu. |

**Scène type :** groupe de touristes anglophones devant un monument ; le guide donne l'heure de
retour, répond aux questions sur les prix et la sécurité, puis emmène le groupe au marché aux
souvenirs où il aide à négocier. Scène 2 : un visiteur s'est éloigné — le guide le retrouve, reste
calme et recadre gentiment les consignes.

**Format module « Guide touristique » (5 leçons) :**

1. Accueillir un groupe et donner les consignes
2. Présenter les sites (dates, histoire, culture, en anglais simple)
3. Gérer le groupe (heure, compte, retardataires, photos)
4. Acheter, marchander et recommander (souvenirs, restaurants, transport)
5. Incidents et fin de visite + fiche d'urgence

**À valider avec de vrais guides :** les sites et anecdotes par ville (ne pas inventer l'histoire
locale), les consignes réellement données, et la façon dont ils expliquent la culture
francophone à des visiteurs anglophones.

---

#### 1.4.7 ☎️ Centre d'appels / service client

**Qui & où :** agents de centres d'appels télécoms (Orange, MTN, Moov, Vodacom…), banques,
assurances, compagnies aériennes, plateformes e-commerce — hubs à Dakar, Abidjan, Douala,
Casablanca (offshore)… Clients anglophones : appels entrants internationaux, diaspora,
entreprises.

**Situations types :**

1. Ouvrir l'appel (formule de politesse + présentation + offre d'aide).
2. Identifier le besoin et reformuler (« Let me make sure I understand… »).
3. Vérifier l'identité du client (code, nom, numéro) — en toute sécurité.
4. Mettre en attente, transférer, demander un rappel.
5. Expliquer une procédure (réinitialisation de mot de passe, activation, litige).
6. **Client en colère** : écouter, s'excuser, rester calme, proposer une solution.
7. Promettre un suivi et tenir la promesse (référence de dossier, délai, rappel).
8. Clore l'appel poliment et demander si tout est clair.

**Phrases clés prioritaires :**

| English                                                                    | Français                                                                        |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Thank you for calling Mboka Telecom. My name is Grace. How can I help you? | Merci d'appeler Mboka Telecom. Je m'appelle Grace. Comment puis-je vous aider ? |
| Can I have your phone number, please?                                      | Puis-je avoir votre numéro de téléphone ?                                       |
| Can you confirm your date of birth?                                        | Pouvez-vous confirmer votre date de naissance ?                                 |
| Let me put you on hold for a moment.                                       | Je vous mets en attente un instant.                                             |
| I'll transfer you to the billing department.                               | Je vous transfère au service facturation.                                       |
| I understand, sir. I'm very sorry about that.                              | Je comprends, monsieur. Je suis vraiment désolé.                                |
| Let me look into that for you.                                             | Laissez-moi vérifier cela pour vous.                                            |
| Your reference number is 4521.                                             | Votre numéro de dossier est le 4521.                                            |
| I'll call you back within one hour.                                        | Je vous rappelle dans l'heure.                                                  |
| Is there anything else I can help you with?                                | Puis-je vous aider pour autre chose ?                                           |

**Scène type :** client anglophone en colère car sa ligne a été coupée sans prévenir ; l'agent
écoute sans couper la parole, s'excuse, vérifie le compte, explique la cause (facture impayée ou
incident), propose une solution immédiate (rétablissement, code promo) et un rappel avec numéro
de dossier. Scène 2 : appel simple de réinitialisation de mot de passe, guidé étape par étape.

**Format module « Centre d'appels » (6 leçons) :**

1. Ouvrir l'appel et identifier le besoin
2. Vérifier l'identité et accéder au compte
3. Guider une procédure simple étape par étape
4. Mise en attente, transfert et rappel
5. Client mécontent : écoute active et solutions
6. Clore l'appel et gérer le suivi + fiche d'urgence

**À valider avec de vrais agents :** les scripts d'ouverture réels des opérateurs/banques, les
procédures d'identification, le vocabulaire des systèmes (ticket, référence, remboursement,
litige) et les techniques de gestion des clients difficiles réellement enseignées.

---

### 1.5 Contenu transversal commun (réutilisable)

Un socle commun sert plusieurs modules et évite de tout réécrire :

- Nombres, heures, dates, prix en FCFA (déjà en V1, à généraliser aux devises locales hors zone FCFA).
- Paiement mobile money : Orange Money, MTN MoMo, Wave, Moov, Airtel, Free Money.
- Politesse professionnelle : sir/madam, « please », « I'm sorry », « of course ».
- Voyelles/vocabulaire des lieux : aéroport, gare, hôtel, marché, banque, centre commercial.
- Comprendre plusieurs accents anglophones (Afrique de l'Ouest anglophone, Amérique du Nord,
  Royaume-Uni, Inde) — avec de vrais enregistrements.
- Phrases d'urgence transverses : appeler à l'aide, urgence médicale, police, incendie.

### 1.6 Livraison et indicateurs

**Phasage proposé (à valider) :**

| Phase           | Modules                                                         | Justification                                                                                                 |
| --------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Phase 1 (pilot) | Chauffeur + Vente & commerce                                    | Fréquence de contact anglophone la plus élevée, base d'emploi la plus large, contenu validable rapidement     |
| Phase 2         | Hôtellerie & restauration + Sécurité                            | Clientèle affaires/ONG/tourisme déjà présente ; partenariats possibles avec hôtels et sociétés de gardiennage |
| Phase 3         | Aéroport & agents de bord + Centre d'appels + Guide touristique | Univers plus réglementés, à faire avec des partenaires (compagnies, centres d'appels, guides)                 |

**Indicateurs de succès d'un module :**

- % d'apprenants qui terminent le module (rétention par pack) ;
- score moyen au test de fin de module (cible > 80 %) ;
- test de terrain : mise en situation réelle filmée (le chauffeur/vendeur tient la conversation) ;
- avis des professionnels validateurs sur l'authenticité des dialogues.

---

## 2. PRIORITÉ 2 — Module « Sons difficiles » (discrimination phonétique sans IA)

### 2.1 Objectif et positionnement

> ✅ **État d'avancement (septembre 2026) :** implémenté dans l'app — 9 sons, 165 fichiers audio
> préenregistrés (1,9 Mo, mis en cache à la première écoute), quiz de discrimination, shadowing, lié aux
> modules métiers. Voir `src/data/sounds.ts`, `src/pages/SoundLessonPage.tsx`,
> `scripts/gen-audio.mjs`.

Elsa Speak et consorts analysent la prononciation phonème par phonème via IA : c'est coûteux
(serveur, abonnement), centré sur l'accent américain, et hors de portée de l'entrée de gamme
Android. Mboka Talk vise le **même bénéfice pédagogique** (conscience phonémique) avec une
approche **zéro IA vocale et zéro coût serveur** : de l'écoute, de la comparaison de paires, et
une répétition que l'apprenant s'auto-évalue. L'oreille s'entraîne sans micro.

**Pourquoi ça marche :** la première barrière d'un francophone face à l'anglais n'est pas de
« produire » un son mais de l'**entendre** et de le distinguer des sons de sa langue. La
conscience phonémique s'entraîne par la discrimination auditive répétée — exactement ce que fait
ce module, hors-ligne, avec de l'audio préenregistré.

### 2.2 Sélection des sons prioritaires (Afrique francophone)

9 focus livrés, choisis par difficulté documentée pour un locuteur francophone (et non pas
congolais uniquement : communs à toute l'Afrique francophone, avec des notes de substrat) :

| #   | Son                                                      | Pourquoi c'est dur                                               | Substrat / remarque                                                     | Lié aux modules métiers                                         |
| --- | -------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------- |
| 1   | **« th »** think/this (/θ/ /ð/)                          | Absent du français ; remplacé par s/t/f et z/d                   | Le son qui trahit le francophone le plus vite                           | Hôtellerie (thank you), centres d'appels (three), vente         |
| 2   | **« h » aspiré** house/happy (/h/)                       | Muet en français (« hôtel », « heure »)                          | On l'oublie partout ; « hotel » et « house » exigent le souffle         | Hôtellerie (hello), centres d'appels, sécurité (who), aéroport  |
| 3   | **i court/long** ship/sheep (/ɪ/ /iː/)                   | Un seul « i » en français                                        | Ship/sheep, bit/beat, live/leave ; **chip/cheap** pour le vendeur       | Vente, aéroport (seat), hôtellerie, chauffeur                   |
| 4   | **u court/long** full/fool (/ʊ/ /uː/)                    | Le /ʊ/ n'existe pas ; tout devient « ou »                        | **full/fool**, foot/food (restaurant), look/Luke                        | Hôtellerie (fully booked), guide, chauffeur, vente              |
| 5   | **v / w** very/wary (/v/ /w/)                            | Proches ou confondus dans plusieurs langues d'Afrique de l'Ouest | **Substrat wolof, bambara, dioula…** : « wery good » pour « very good » | Vente, hôtellerie, chauffeur, guide                             |
| 6   | **« r » anglais** right/road (/ɹ/)                       | Guttural ou roulé en français ; le /ɹ/ ne vibre pas              | Beaucoup gardent le « r » français ; right/light, road/load             | **Chauffeur** (turn right), sécurité, vente, guide              |
| 7   | **è / a ouvert** bed/bad (/ɛ/ /æ/)                       | Un seul « è » en français                                        | bed/bad (l'hôtel !), men/man, bag, taxi                                 | Hôtellerie, chauffeur, sécurité, vente                          |
| 8   | **Terminaisons -ed / -s** (/t/ /d/ /ɪd/ · /s/ /z/ /ɪz/)  | Finales avalées en français ; la finale change le temps/le sens  | worked/played/wanted, cats/dogs/watches, bag/back                       | Hôtellerie (worked at…), centres d'appels, vente, chauffeur     |
| 9   | **Groupes s + consonne** school/stop (/sk-/ /st-/ /sp-/) | Le français insère un « e » (« école ») → « éschool »            | Très répandu chez les francophones ; stop/top, speak/peak               | **Chauffeur** (stop), centres d'appels (speak), vente, sécurité |

**Pourquoi pas plus de sons en V1 :** 9 focus couvrent les erreurs les plus fréquentes et les
plus gênantes en situation de travail. Chaque focus ajouté coûte ~20 fichiers audio ; l'ajout
est trivial (voir §2.4) — on enrichira par vagues (diphtongues /eɪ/ /oʊ/, consonnes finales
paires voisées, intonation de phrase) selon les données d'usage.

### 2.3 Format pédagogique (5 étapes, ~5 min, sans micro)

1. **Découverte** — pourquoi c'est dur + astuce d'articulation + lien vers les modules métiers
   où ce son compte.
2. **Écoute la paire** — chaque paire minimale (A/B) s'écoute en alternance, avec boutons
   séparés et lecture enchaînée « A puis B » : l'oreille compare.
3. **Discrimination** — QCM : un mot de la paire est joué, l'utilisateur choisit ce qu'il a
   entendu. Correction avec explication de la différence. **Pas de micro, pas d'IA.**
4. **Mots d'exemple** — 6-8 mots du son dans le vocabulaire de travail (chauffeur, vendeur…),
   chacun avec son audio.
5. **Shadowing** — phrases en contexte métier : on écoute, puis on répète **pour soi-même** et
   on coche « je l'ai répété ». Auto-évaluation assumée : l'app ne juge pas, elle rend actif.

Bilan : score d'écoute, +15 XP (une fois par son), encouragement à revenir plus tard. Le format
se prête à la **répétition espacée informelle** (« reviens sur ce son dans quelques jours »).

### 2.4 Contraintes techniques — pipeline audio (zéro serveur)

**Génération (build-time, locale) :** `npm run audio` → `scripts/gen-audio.mjs` collecte tous
les tokens de `src/data/sounds.ts` et délègue à `scripts/gen-audio-edge.py` (edge-tts, les
voix neurales de Microsoft, gratuites) pour produire `public/audio/sounds/<son>/<mot>.mp3` +
`manifest.json` (table token → fichier). **Voix par défaut : en-US-AriaNeural** — choix
pédagogique : pour entraîner des contrastes (θ/ð, ɪ/iː, h…), il faut une voix canonique qui les
prononce tous, ce que les voix africaines actuelles de edge-tts (en-NG, en-KE, en-ZA) ne font
pas toujours (fusion ɪ/iː en anglais nigérian, substitution du θ…). Les **voix anglophones
africaines restent la cible de production** pour l'enregistrement studio des mêmes listes
(§Annexe B.4) et pour le futur contenu « comprendre les accents ».

**Poids & format :** MP3 24 kHz mono (~11 Ko/mot en moyenne) — **1,9 Mo pour les 165 fichiers**,
sous l'objectif de 2 Mo du module. En production, réencodage Opus (~2× plus léger) via ffmpeg.

**Hors-ligne :** l'audio n'est **plus** téléchargé à l'installation. Les fichiers et le manifest
sont mis en cache par le service worker **à la première écoute** (vite-plugin-pwa,
`runtimeCaching` CacheFirst sur `/audio/**/*.mp3`) : un son déjà écouté reste disponible sans
connexion, les autres basculent sur la synthèse vocale du téléphone. Ce choix divise le poids
d'installation de la PWA par ~6 (7,3 Mo → 1,3 Mo) sans priver personne du module.

**Extensibilité (ajouter un son en 3 étapes) :** 1) ajouter l'entrée dans `SOUNDS`
(`src/data/sounds.ts`) ; 2) `npm run audio` (les fichiers existants ne sont pas regénérés) ; 3) `npm run build` (précache). Le générateur échoue fort si un token n'a pas de fichier, et un
test d'intégrité vérifie que le manifest couvre tout le contenu.

### 2.5 Intégration dans le parcours utilisateur

**Décision V1 : module gratuit, accessible dès le début.**

- **Placement :** carte dédiée « 🎧 Sons difficiles — GRATUIT » sur la page Packs (sous les
  modules métiers) + carte de promotion sur l'accueil. Chaque son = une « mini-leçon »
  autonome (`/sound/:id`). Pas de déblocage par progression : le module est un **hook
  d'acquisition** (il prouve immédiatement la différence vs Elsa Speak, sans payer ni
  s'inscrire) et un **outil de rétention** (sessions de 5 min).
- **Lien avec les modules métiers :** chaque son déclare les packs où il compte le plus
  (champ `jobs`) : le « th » renvoie à l'hôtellerie, ship/sheep au vendeur, right/road au
  chauffeur… Le son est travaillé _dans_ le vocabulaire du métier (mots et shadowing), pas en
  isolation. **V2 :** liens croisés inverses — dans une leçon métier, une pastille « 🔊 ce son
  se travaille ici » qui ouvre le focus correspondant ; et déclencher un focus « conseillé »
  après N leçons d'un métier.
- **Évolution possible (à ne pas décider maintenant) :** gating progressif (« débloque le son
  suivant après 3 leçons ») si les données montrent que les utilisateurs se dispersent.

### 2.6 Indicateurs et suite

**Indicateurs V1 :** % d'utilisateurs qui font au moins 2 sons (rétention), score moyen de
discrimination par son (cible > 70 % dès la 1re passe), % de lignes de shadowing cochées,
corrélation sons travaillés ↔ rétention des leçons métiers.

**Suite (V2/V3) :** diphtongues et consonnes finales ; module « comprendre les accents » avec de
vraies voix africaines (Nigeria, Ghana, Kenya, Afrique du Sud) sur les mêmes paires ;
intégration des sons aux fiches d'urgence métiers ; test de terrain : enregistrer l'apprenant
en mise en situation réelle et comparer avant/après le module (sans IA, évaluation humaine).

---

## 3. PRIORITÉ 3 — Cadrage du contenu MVP (« tronc commun »)

### 3.1 Objectif et logique (80/20 localisé)

> ✅ **État d'avancement (septembre 2026) :** le tronc commun est **implémenté dans l'app** — le
> pack gratuit « Premiers pas » compte désormais **12 leçons** (6 existantes + 6 nouvelles :
> urgence/santé, médecin, numérique & mobile money, heures/rendez-vous, commander à manger,
> méta-communication) + **fiche d'urgence « quotidien »** (10 phrases). Restent en V2 : logement
> & courses simples (cat. 7), transport quotidien étendu (cat. 3), audio préenregistré des
> phrases clés.

MosaLingua limite son contenu aux 3 000 mots les plus fréquents (≈ 80 % de l'usage général).
Mboka Talk applique la même logique **en plus resserré** : pas 3 000 mots, mais un **noyau
d'essentiel du quotidien** de l'utilisateur africain francophone type — la vie réelle (argent,
déplacements, urgence, téléphone), pas l'anglais scolaire. Le vocabulaire de niche, lui, vit dans
les modules métiers (§1) : l'app n'est pas un dictionnaire, elle est une **boîte à phrases qui
servent cette semaine**.

Trois principes :

1. **La fréquence d'abord** — chaque mot/phrase doit servir dans une conversation réelle (client,
   voisin, démarche) au moins une fois par semaine pour le profil cible.
2. **L'économie d'effort** — un mot qui débloque plusieurs situations (ex. « please », « how
   much », « where is… ? ») vaut mieux que trois mots de niche.
3. **Zéro doublon** — un mot existe à un seul endroit du parcours ; les modules métiers et le
   tronc se renvoient l'un l'autre plutôt que de se recopier.

### 3.2 Périmètre : 8 catégories « vie réelle »

| #   | Catégorie                          | Contenu visé                                                                                                          | État actuel dans l'app                                                                  |
| --- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1   | **Se présenter & vie sociale**     | Se présenter, saluer (matin/soir), politesse (please, thank you, sorry, excuse me), prendre congé                     | ✅ Couvert (« Se présenter », « Bonjour et au revoir »)                                 |
| 2   | **Nombres, argent & prix**         | Compter, montants FCFA, prix, négociation, paiement cash / mobile money                                               | ✅ Couvert (« Nombres et prix », « Négocier »)                                          |
| 3   | **Se déplacer & directions**       | Demander/donner une direction, taxi, lieux (marché, gare, banque, hôtel), transports                                  | 🟡 Partiel (« Se déplacer en ville ») — à compléter (gare routière, moto-taxi, bus)     |
| 4   | **Santé, urgence & aide**          | « I need help », malade, pharmacie, hôpital, police, objet perdu, accident                                            | ✅ Créé (leçons 7-8 : « Urgences », « Chez le médecin et à la pharmacie »)              |
| 5   | **Communication pro de base**      | Téléphone (décrocher, message, rappel), rendez-vous, confirmation — transversal, sans entrer dans les modules métiers | ✅ Complété (téléphone + rendez-vous dans « Heures, jours et rendez-vous », leçon 10)   |
| 6   | **Téléphone, réseaux & numérique** | Mobile money en anglais, recharge, SMS/code, WhatsApp, wifi, applis                                                   | ✅ Créé (leçon 9 : « Téléphone, WhatsApp et mobile money »)                             |
| 7   | **Vie quotidienne**                | Heure, date, jours, commander à manger, courses simples, logement (électricité, eau, plombier)                        | 🟡 Partiel — heures & commander créés (leçons 10-11) ; courses simples et logement → V2 |
| 8   | **Méta-communication**             | « Sorry, I don't understand », « Can you speak slowly? », « What does… mean? », vérifier qu'on a compris              | ✅ Créé (leçon 12 : « Comprendre et se faire comprendre », le filet de sécurité)        |

> **Fiche d'urgence « quotidien » :** comme pour chaque métier (§1.4), le tronc commun reçoit sa
> propre fiche de 10 phrases transverses (« Help! », « I need a doctor », « Where is the
> hospital? », « Call the police »…) — le même format, adapté à la vie courante.

### 3.3 Critères de sélection du contenu (méthode de décision)

Un mot ou une phrase **entre** dans le tronc commun s'il passe les 4 questions — sinon il va en
module métier, ou en V2+ :

1. **Fréquence réelle (profil cible).** Servira-t-il au moins 1×/semaine dans une conversation de
   la vie courante ou d'un travail générique (accueil, client, collègue anglophone) ? On juge sur
   l'usage réel africain francophone, pas sur un corpus académique général (qui privilégie des
   thèmes scolaires : école, animaux, météo britannique…).
2. **Échec sans lui.** La situation se débloque-t-elle sans ce mot ? Hiérarchie : survie/santé >>
   argent > déplacement > travail générique > social. Un mot de la catégorie du dessus bat un mot
   de la catégorie du dessous.
3. **Rentabilité offline.** Combien de situations couvre-t-il ? « How much is it? » couvre le
   marché, le taxi, l'hôtel, la boutique : il entre. « Pomegranate » (grenade) ne couvre rien de
   quotidien : il sort.
4. **Recoupement métier.** Déjà couvert (ou mieux couvert) par un module métier ? → on ne le met
   pas dans le tronc ; on crée un **renvoi** (« ce mot se travaille dans le module Chauffeur »).
   Le tronc fournit les briques générales (nombres, prix, formules, directions) ; les modules
   fournissent le lexique du poste.

**Garde-fous :** pas de grammaire isolée (temps, prépositions) sans situation — on apprend par
phrases ; pas de vocabulaire de niche sans phrase d'exemple réelle ; chaque mot entre avec son
contexte (où et quand on le dit) ; contenu relu avec la même méthode de validation terrain que
les modules métiers (§1.2) pour les phrases ancrées localement.

### 3.4 Volume cible

| Élément             | Cible MVP                                                                                                                      | Pourquoi                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Mots-clés du tronc  | **≈ 450-550** (vs 3 000 chez MosaLingua)                                                                                       | Le périmètre est ciblé quotidien + travail générique ; le reste vit dans les modules métiers     |
| Phrases clés        | **≈ 250-300** (dont ~60 % avec audio prioritaire)                                                                              | Les phrases font la conversation ; les mots seuls ne suffisent pas                               |
| Leçons du tronc     | **12 leçons de 6-8 min** (~1 h 30 de contenu)                                                                                  | ✅ Livré : 6 leçons de base + 6 nouvelles (catégories 4-8) dans le pack gratuit « Premiers pas » |
| Poids contenu texte | ≈ 200-300 Ko                                                                                                                   | Négligeable — le facteur de poids, c'est l'audio                                                 |
| Audio               | V1 : TTS appareil (comme aujourd'hui) + sons difficiles préenregistrés (1,9 Mo) ; V2 : phrases clés du tronc en Opus (~2-3 Mo) | Tient sous la contrainte 30-50 Mo installés                                                      |
| Temps de parcours   | **2-3 semaines à 5-10 min/jour**                                                                                               | Montre la valeur avant de pousser un module payant                                               |

> Le **pack « Voyage & Entretien »** (payant) reste une extension du tronc (aéroport passager,
> entretien d'embauche) : le tronc gratuit s'arrête au quotidien ; tout ce qui prépare une
> démarche payante spécifique (voyage, emploi) reste monétisé comme aujourd'hui (Annexe A).

### 3.5 Volontairement exclu du MVP (anti-scope-creep)

- **Grammaire explicite** : conjugaisons, temps, articles, syntaxe — on apprend par imitation de
  phrases, jamais par règle isolée (le « pourquoi » grammatical viendra en V3+).
- **Anglais scolaire / académique** : rédaction, dissertation, vocabulaire littéraire, examens
  (TOEIC, IELTS…).
- **Anglais des affaires avancé** : réunions complexes, contrats, négociation internationale — au-delà du socle
  téléphone/rendez-vous et des modules vente & centres d'appels.
- **Vocabulaire de niche** : sports spécifiques, hobbies, cuisine fine, politique, actualité,
  religion (hors formules de politesse), culture anglo-saxonne (fêtes, histoire).
- **Variantes régionales approfondies** : on retient l'usage commun ; « comprendre les accents »
  est un module séparé (V2, §2.6) et pas un doublon de vocabulaire.
- **Lecture/écriture longues** : textes, e-mails rédigés — hors du besoin immédiat (le téléphone
  et les messages courts d'abord). **Assoupli en V1.8 (§6.2)** : les messages courts réels
  (SMS, WhatsApp, e-mail simple ≤ 60 mots) entrent au catalogue — la rédaction longue reste exclue.
- **Le lexique des modules métiers** : jamais dupliqué dans le tronc — renvois croisés (§3.6).

> **Heuristique de coupure :** « Si ce mot ne sert pas dans une conversation réelle de 3 minutes
> cette semaine, c'est V2+. » Toute demande de contenu qui ne passe pas ce test est notée et
> repoussée, pas ajoutée.

### 3.6 Articulation avec les modules métiers et les sons difficiles

**Ordre conseillé du parcours :**

1. **Tronc commun d'abord** (gratuit) : l'utilisateur apprend à survivre et communiquer en
   anglais général — 8 catégories séquencées (social → argent → déplacement → urgence →
   numérique → vie quotidienne → méta-communication en fil rouge).
2. **Module métier au moment du besoin** : dès qu'un contexte professionnel apparaît (nouveau
   client anglophone, embauche, changement de poste), le tronc a posé les briques (prix,
   formules, directions) et le module les spécialise. L'app suggère le module après ~5-8 leçons
   du tronc.
3. **Sons difficiles en parallèle, dès le début** : 5 min/jour sans bloquer la progression —
   c'est un entraînement, pas une étape. Les focus puisent dans les mots du tronc et des métiers
   (le « th » de _thank you_, le « i » de _cheap_…) : écouter un son rappelle le mot déjà vu.

**Règles anti-redondance :**

- Un mot/phrase n'existe qu'à **un seul endroit** (tronc, module métier, ou module sons).
- Le tronc **tagge** chaque mot par catégorie ; un module métier qui a besoin d'un mot du tronc le
  **réutilise** (import) au lieu de le recréer — c'est déjà le cas en code (leçons = données
  partagées).
- Les **liens croisés** (pastilles « ce son se travaille ici », « ce mot est dans le module
  X ») guident l'utilisateur sans dupliquer le contenu (mécanisme prévu §2.5 pour les sons, à
  généraliser au tronc).
- Les cartes de révision SRS restent **une seule file** : un mot du tronc revu après un module
  métier ne crée pas de doublon (clé = leçon d'origine).

### 3.7 Indicateurs du tronc commun

- % d'utilisateurs qui terminent le tronc en 3 semaines (cible > 40 %) ;
- % qui passent ensuite à un module métier payant (cible > 25 % — le tronc est le moteur de
  conversion) ;
- score moyen au test par catégorie (cible > 80 %) ;
- taille installée stable (contenu + audio < 10 Mo hors app) ;
- test de terrain : l'utilisateur tient une conversation réelle de 3 minutes sur une catégorie
  vue (évaluation humaine, sans IA).

---

## 4. PRIORITÉ 4 — Streak & défi quotidien (léger)

### 4.1 Objectif et philosophie

Récupérer le bénéfice d'engagement de Duolingo (revenir chaque jour) **sans sa lourdeur** : pas
de ligues, pas d'animations complexes, pas de monnaie parallèle. Le streak Mboka Talk est un
**encouragement, pas une contrainte** — l'app s'adresse à des travailleurs dont la journée est
imprévisible (courses, coupures, gardes) : la rupture de streak ne doit jamais donner le sentiment
d'un échec. Contrainte de conception : **zéro serveur en temps réel, zéro contenu à créer en
plus** — le système réutilise le contenu déjà en place (tronc commun, modules métiers, sons) et
tourne 100 % hors-ligne sur entrée de gamme.

### 4.2 Mécanisme du streak (déjà en base, à finaliser)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** Le « jour de grâce »
> hebdomadaire vit dans `src/lib/daily.ts` (`applyGrace`, compteur `progress.graceWeek`, semaine
> ancrée sur le lundi) et est appliqué au démarrage de l'app (`store.init()`). Après épuisement
> de la grâce, le streak repart à 1 au prochain jour actif — jamais de remise à zéro vindicative.
> Le mode strict « sans pardon » des réglages reste une option future (défaut = tolérant). Tests :
> `src/lib/daily.test.ts`.

| Règle                      | Décision                                                                                                                                                                                                                                                                                                          |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Jour actif**             | Au moins **une action d'apprentissage** validée dans la journée : fin de leçon (n'importe laquelle), fin d'un focus sons, ou une carte de révision notée — c'est déjà le comportement de `touchActivity()` (store)                                                                                                |
| **Comptage du streak**     | +1 par jour consécutif actif ; 1er jour = 1. Calcul **local** (`lastActiveDay` + date du jour), aucune horloge serveur                                                                                                                                                                                            |
| **Affichage**              | Compteur simple « 🔥 5 » sur l'accueil (mini-carte) + dans l'onglet Progrès. Pas de badge, pas d'animation : le chiffre parle                                                                                                                                                                                     |
| **Rupture de streak**      | **Tolérance « jour de grâce »** : 1 jour manquant par semaine calendaire ne casse pas le streak (l'app propose aussi le mode strict « sans pardon » dans les réglages, défaut = tolérant). Après épuisement de la grâce, le streak repart à 1 dès le jour actif suivant — **jamais de remise à zéro vindicative** |
| **Pourquoi ce choix**      | Le public cible a des journées imprévisibles (coupures de courant, gardes, transport) ; la rigueur Duolingo « tout ou rien » démotiverait plus qu'elle ne motive — le but est la régularité, pas la perfection                                                                                                    |
| **Calcul de la tolérance** | 100 % local : au 1er lancement de chaque journée, si `hier` est manquant mais que la grâce hebdo est disponible, le streak est conservé (compteur de grâce stocké dans le même objet `progress`, ~10 octets)                                                                                                      |

### 4.3 Défi quotidien léger (« La leçon du jour »)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** Carte « Défi du jour » sur
> l'accueil, calculée par `dailyChallenge()` (`src/lib/daily.ts`) : leçon du jour lun-ven (tronc
> d'abord), rejouer une leçon terminée le samedi, un focus sons le dimanche. Récompense **+5 XP**
> une seule fois par jour (`claimDailyBonus`, marqueur `progress.dailyDone`). Tests :
> `src/lib/daily.test.ts`.

**Format unique : une carte « Défi du jour » sur l'accueil**, calculée localement, qui propose
**une seule chose à faire** — piochée dans le contenu existant, sans rotation complexe :

- **Lundi-vendredi :** la **prochaine leçon non terminée** du parcours conseillé (tronc commun,
  puis module métier débloqué) — c'est l'ordre déjà calculé par `nextLesson()`.
- **Samedi :** une **leçon déjà terminée, à rejouer** (consolidation, sans re-gain d'XP de leçon :
  le bonus n'existe qu'à la 1re complétion, mécanique déjà en place contre le « farm »).
- **Dimanche :** un **focus sons non travaillé** (ou déjà travaillé s'ils sont tous faits).

**Complétion du défi = la fin de l'activité proposée** (leçon terminée / son terminé) : le même
événement `touchActivity()` qui alimente le streak clôture le défi. **Récompense : +5 XP bonus**
(une seule fois par jour, stockée dans `progress` — ~10 octets), affichée au bilan. Pas de
pièces, pas de coffres, pas de double monnaie.

**Ce que le défi n'est PAS :** pas un mini-quiz séparé à produire (aucun contenu nouveau à
créer ni à maintenir), pas un minuteur (pas de pression), pas de « re-streak » à racheter.

### 4.4 Volontairement exclu en V1 (anti-scope-creep)

- **Ligues, classements, duel entre amis** : besoin d'un backend et d'une modération — hors
  périmètre solo/offline (piste V3, uniquement si base d'utilisateurs suffisante).
- **Vies/cœurs** : punitive, anti-pédagogique pour des adultes en formation professionnelle.
- **Animations de célébration élaborées** (confettis, mascottes, sons de fanfare) : poids et
  distraction ; le feedback reste un simple « ✅ Défi réussi · +5 XP ».
- **Notifications agressives / répétées** : au plus un rappel local doux par jour (voir §4.6).
- **Monnaie virtuelle, boutique, coffres à ouvrir** : la monnaie de l'app, c'est l'XP — un seul
  compteur, déjà en place.
- **Streak « payant »** (réparer son streak contre du mobile money) : contraire à la promesse
  « encouragement, pas contrainte ».

### 4.5 Contraintes techniques (tenues)

- **100 % offline & local** : streak, grâce et défi dérivent de `lastActiveDay` + `activity`
  (déjà persistés dans IndexedDB) ; aucune horloge serveur, aucune synchronisation requise —
  la « synchronisation quand la connexion revient » n'est même pas nécessaire en V1, car il
  n'y a rien à synchroniser (mono-appareil, pas de compte).
- **Stockage : ~20 octets** de plus dans l'objet `progress` existant (jour de grâce, défi du
  jour déjà réclamé) ; aucune nouvelle table, aucun fichier à télécharger.
- **Logique : ~50 lignes** (calcul de grâce + sélection du défi), exécutées au démarrage —
  négligeable pour un Android entrée de gamme.
- **Pas de contenu nouveau** : le défi pioche dans les leçons/packs/sons existants ; les
  prochaines sections de la fiche (voix IA, Tandem) ne changent rien à ce mécanisme.

### 4.6 Motivation minimale (plus tard, si besoin)

Deux éléments simples, **explicitement hors V1**, à n'activer que si les indicateurs montrent un
décrochage : 1) un **message d'encouragement contextuel** au bilan (« 3 jours d'affilée — votre
anglais avance ») — une phrase locale par palier (3, 7, 14, 30 jours), aucune mécanique nouvelle ; 2) un **rappel local doux et unique** par jour (notification planifiée par l'OS, texte calme : « 5
minutes aujourd'hui ? »), désactivable dans Réglages, jamais relancé dans la même journée.

### 4.7 Indicateurs du streak

- % d'utilisateurs actifs 3 jours/semaine (cible > 45 %) ; 7 jours (cible > 20 %) ;
- durée médiane d'une session (cible : 5-8 min — valider le format « une seule chose ») ;
- % de défis quotidiens complétés (cible > 50 %) ; % de grace days utilisés (surveiller : > 80 %
  signifierait une cadence trop dure pour le public) ;
- corrélation streak ≥ 5 jours → achat d'un module métier (le streak doit servir la conversion,
  pas seulement la rétention).

---

## 5. PRIORITÉ 5 — Profondeur pédagogique (grammaire progressive, anglais réel, culture, SRS généralisé)

> ✅ **État d'avancement (septembre 2026) :** la Priorité 5 est **implémentée dans l'app** —
> SRS généralisé à tout le contenu (cartes `rule:` grammaire, `sound:` sons, `real:` expressions,
> file unique inchangée), **grammaire A1→C2** (parcours 6 niveaux, déblocage à 80 %, 18 leçons
> nouvelles + les 6 leçons modaux reclassées A2/B1, encart « La règle » dès l'intro),
> **35 expressions « anglais réel »** (registre + exemples, ajout à la révision en un tap) et
> **10 réflexes culturels** US/UK. Tout est servi par l'onglet **Grammaire**, reste 100 % offline
> et n'ajoute aucun coût serveur (texte seul, TTS de secours pour l'audio).

### 5.1 Objectif et logique d'ensemble

Passer d'une app « boîte à phrases » à une app où l'utilisateur **comprend ce qu'il dit et
continue de progresser après le tronc commun** — sans jamais retomber dans l'anglais scolaire.
Quatre chantiers, un principe commun : **tout ce qui s'ajoute réutilise le format leçon existant
(objectif → vocabulaire → phrases → dialogue → test → SRS), le contenu déjà écrit et la
contrainte offline**. Rien de ce qui suit ne crée un nouveau type d'écran : la page Grammaire
(onglet dédié, déjà en place avec les modaux) devient la maison des cours progressifs ; les
leçons restent servies par le pipeline standard ; la révision reste une file unique.

### 5.2 Grammaire progressive structurée par niveau (A1 → C2)

**Organisation façon Babbel : un parcours continu en 6 niveaux**, pas des rubriques en vrac.
Chaque niveau = un **parcours de 3-10 leçons** affiché dans l'onglet Grammaire, débloqué
séquentiellement (le niveau N+1 s'ouvre quand 80 % du niveau N est terminé — même mécanique de
progression que les packs). Le niveau affiché s'étiquette A1/A2/B1/B2/C1/C2 pour donner un repère
connu (et un objectif de parcours), sans prétendre à une certification CECRL.

| Niveau                      | Contenu                                                                                                                                                        | Leçons | Articulation avec l'existant                                                                                                                                                                                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A1 — Fondations**         | Present simple (be/have/travail), questions (What/Where/When), impératif, pluriels                                                                             | 8      | Les leçons « Se présenter », « Bonjour », « Nombres » du tronc servent d'introduction pratique : le cours A1 donne la **règle** derrière ce que l'utilisateur a déjà appris — jamais l'inverse                                                        |
| **A2 — Passé et quotidien** | Past simple (réguliers/irréguliers fréquents), was/were, futur proche (going to, will), prpositions temps/lieu, comparatif de base                             | 10     | Le tronc (urgences, médecin, rendez-vous) a déjà utilisé ces structures en contexte ; le cours les rend transférables. Les phrasal verbs quotidiens (get up, go out, come back) entrent ici                                                           |
| **B1 — Travail et nuance**  | Present perfect (expérience), conditionnels 0/1 (if + résultat), passif simple, phrasal verbs pro (fill in, call back, put off, hand in), connecteurs logiques | 10     | C'est le niveau qui sert les **modules métiers** : « call back » est déjà dans la leçon téléphone, « fill in » dans sécurité — le cours B1 systématise. Le conditionnel type « If you pay now, I give you a discount » (négociation) est enseigné ici |
| **B2 — Précision**          | Conditionnel 2 (hypothèse), présent perfect vs past simple, phrasal verbs avancés (turn down, come across, bring up), registres (direct/neutre/formel)         | 8      | Cap vers l'autonomie : entretien d'embauche approfondi (pack payant existant), réclamations complexes (hôtellerie, centres d'appels)                                                                                                                  |
| **C1 — Fluidité et argumentation** | Inversion après adverbe négatif (Never have I…), phrases clivées (It was X that… / What I need is…), passif de reportage (It is said that… / He is said to…), connecteurs d'argumentation (whereas, hence, nevertheless) | 3      | Le niveau des réunions, négociations et écrits professionnels : la structure sert à **mettre en avant** l'information, pas seulement à la rendre correcte                                                                                              |
| **C2 — Nuance et maîtrise** | Subjonctif figé (I insist that he be…), formules figées, idiomes et collocations du travail (get the ball rolling, on the same page), litote et atténuation (not bad, I'm afraid) | 3      | Comprendre ce qui n'est **pas** dit : refus poli, désaccord feutré, humour — le seuil où l'on cesse de traduire mentalement                                                                                                                          |

**Anti-doublon (règle héritée du tronc §3.3) :** un point de grammaire vit dans **un seul**
parcours de niveau. Si un module métier a besoin de la structure, il l'**importe** (la leçon
métier pratique la structure, le cours de Grammaire l'explique — renvoi croisé pastille « ce
point se travaille dans le module X », mécanisme déjà prévu §2.5). Les 6 leçons « Verbes
modaux » actuelles sont **reclassées A2/B1** dans ce parcours (elles couvrent demande polie,
obligation, probabilité — le cœur de B1) et gardent leur page, leurs exercices et leur quiz.

**Format inchangé, pédagogie renforcée :** chaque leçon de grammaire suit le modèle standard,
avec une innovation : le segment « objectif » affiche la **règle en une phrase** (comme pour
les modaux : « Après un modal, jamais de to, jamais de -s ») et le dialogue illustre la règle
en situation métier/quotidienne — la grammaire arrive toujours **après** l'usage, jamais avant.

**Volume et poids :** 36 leçons × ~4 Ko de texte ≈ 150 Ko — négligeable. Audio : TTS appareil
comme aujourd'hui (0 octet) ; priorisation des phrases clés pour le futur réencodage Opus.

### 5.3 Expressions idiomatiques et anglais parlé réel

**Problème visé :** les dialogues actuels sont corrects mais « neutres » ; un utilisateur
téléphonant à un vrai anglophone entendra « What's up? », « No worries », « Got it » —
aujourd'hui ils ne sont nulle part dans l'app.

**Décisions :**

1. **Dictionnaire « anglais réel » (V1.5 de la fiche, ~60 expressions)** dans l'onglet
   Grammaire, format fiche : expression → sens littéral piège → sens réel → registre (informel /
   courant / formel) → 2 exemples en contexte métier. Groupées par intention : saluer
   (« What's up? », « How's it going? »), accepter/refuser (« Sure », « No worries »,
   « I'm afraid not »), réagir (« Got it », « Really? »), remplir (« Hang on », « Let me see »).
   Sélection criterion : ne rentrer que si l'expression est **entendue au moins 1×/semaine**
   dans une conversation pro/quotidienne réelle (même méthode que §3.3) — exit l'argot
   régional ou daté.
2. **Contractions systématisées dans les dialogues existants** : passer en revue les 59 leçons
   et corriger là où un anglophone contracterait naturellement (« I will call you back » →
   « I'll call you back », « It is too expensive » → « It's too expensive »). La forme pleine
   reste dans la traduction française et un champ « note » quand la contraction gêne la
   compréhension (I'll vs I will). Impact contenu : 0 leçon nouvelle ; impact test : les
   phrases SRS changent d'id ( clé = leçon+index ) → migration légère à prévoir côté données.
3. **Une expression « vraie voix » par leçon** : dans chaque leçon nouvelle ou révisée, une
   phrase du dialogue utilise une expression du dictionnaire, marquée d'une pastille
   « 🗣️ anglais réel » qui ouvre la fiche de l'expression. Mécanique identique aux liens
   croisés sons/métier (§2.5, §3.6).

**Volume :** ~60 fiches × 500 octets ≈ 30 Ko ; aucune leçon nouvelle, uniquement l'enrichissement
des dialogues existants.

### 5.4 Culture et contexte anglophone pratique

**Principe :** enseigner ce qui change **le comportement de l'utilisateur** (prix, distances,
formules) — pas les fêtes ni l'histoire (déjà exclus §3.5). Format : fiches courtes intégrées à
l'onglet Grammaire (« Réflexes culturels »), 1 fiche = 1 réflexe actionnable, avec l'exemple
chiffré ou la formule à utiliser.

| Fiche                      | Contenu actionnable                                                                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **US vs UK — unités**      | miles/kmh (1 mile ≈ 1,6 km), gallons/litres ; « How far? » → convertir de tête ; utile chauffeur/guide                                                            |
| **US vs UK — monnaie**     | dollars, livres ; symboles ($10, £10) ; « How much is it in francs ? » ; budgets types (repas, taxi) à titre indicatif                                            |
| **Formel vs informel**     | « Sir/Madam » vs « Hi/Hey » ; « Could you…? » vs « Can you…? » ; quand dire « Excuse me » ; le tutoiement n'existe pas — « you » partout, c'est le ton qui change |
| **Téléphone et e-mail**    | commencer un appel pro (« Hello, this is X from… »), répondre à un mail court (« Best regards » vs « Cheers »)                                                    |
| **Malentendus classiques** | « I'm full » ≠ « je suis plein » ; calendrier US (mm/jj) vs UK (jj/mm) sur une facture/rendez-vous                                                                |

**Articulation :** les fiches sont **rattachées aux leçons** qui les mobilisent (unités →
chauffeur/guide ; monnaie → vente ; formel/informel → hôtellerie/centres d'appels) par le même
mécanisme de pastilles croisées. Volume : ~10 fiches × 400 octets ≈ 5 Ko.

### 5.5 Révision espacée (SRS) généralisée à tout le contenu

**État actuel :** boîtes de Leitner 6 niveaux (intervales 1/2/4/7/15/30 j) — `src/lib/srs.ts` —
valide pour le vocabulaire et les phrases du tronc et des métiers ; les sons et la grammaire en
sont exclus.

**Décision V1 : généraliser par extension de types de cartes, sans changer d'algorithme.**
L'algorithme Leitner simple est un choix assumé (léger, compréhensible, offline, ~60 lignes) :
le « ce que l'utilisateur oublie remonte plus souvent » est déjà son comportement — un échec
ramène la carte en boîte 0 (revue le jour même), une réussite l'éloigne. S'il fallait plus de
précision plus tard (SM-2), ce serait V3 avec les données de terrain en main.

| Type de carte                                                                       | Clé                           | Statut                                                                                                                                          |
| ----------------------------------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Vocabulaire + phrases (tronc, métier, grammaire)                                    | `vocab/phrase:{lessonId}:{i}` | ✅ Existant — s'étend automatiquement aux leçons de grammaire (5.2) car elles passent par le même pipeline                                      |
| **Points de règle** (une carte par leçon de grammaire : « Après un modal : ___ ? ») | `rule:{lessonId}`             | À créer — la règle en une phrase devient une carte réversible (règle → exemple type)                                                            |
| **Sons difficiles** (une carte par focus : joue la paire, l'utilisateur identifie)  | `sound:{focusId}`             | À créer — réutilise l'audio préenregistré existant (0 octet nouveau) ; c'est la rétention à long terme du module sons, aujourd'hui « one-shot » |
| **Expressions « anglais réel »** (expression → sens réel)                           | `real:{expressionId}`         | À créer avec le dictionnaire 5.3                                                                                                                |

**Règles de charge :** la file de révision reste **une seule file** (déjà le cas) — une session
du jour cible ≤ 20 cartes (priorisation : cartes échues les plus anciennement dues d'abord,
déjà implémenté). Le champ `kind` de `SrsCard` s'ouvre aux nouveaux types (valeur Free string
de type union étendue) ; aucune migration des cartes existantes. Stockage : ~150 octets par
carte supplémentaire — avec 36 leçons de grammaire + 9 sons + 60 expressions, la file cumulée
au pire cas (~200 cartes) reste < 40 Ko en IndexedDB.

**Garde-fou pédagogique :** les cartes « règle » et « son » sont **créées à la complétion** de
la leçon/focus (comme le vocabulaire), jamais en avance — la révision réactive ce qui a été
appris, elle ne devance pas le cours.

### 5.6 Impact consolidé (volume, stockage, plan)

| Chantier              | Leçons/fiches nouvelles                 | Poids texte | Audio nouveau | Effort                                             |
| --------------------- | --------------------------------------- | ----------- | ------------- | -------------------------------------------------- |
| Grammaire A1→C2 (5.2) | 24 leçons (+ reclassement des 6 modaux) | ~150 Ko     | 0 (TTS)       | Contenu écrit + flag de séquençage des niveaux     |
| Anglais réel (5.3)    | ~60 fiches + enrichissement dialogues   | ~30 Ko      | 0 (TTS)       | Écriture + passe sur dialogues + migration ids SRS |
| Culture (5.4)         | ~10 fiches                              | ~5 Ko       | 0             | Écriture seule                                     |
| SRS généralisé (5.5)  | 0 (mécanique)                           | —           | 0             | ~80 lignes de code + tests                         |

**Total nouveau contenu : ~190 Ko** — l'app reste très en dessous de la contrainte 30-50 Mo
installés (l'audio préenregistré des sons, 1,9 Mo, reste le principal poids). Aucun écran
nouveau : l'onglet Grammaire accueille parcours par niveau, dictionnaire « anglais réel » et
fiches culture ; la révision reste l'écran existant.

**Ordre d'implémentation conseillé :** 1) SRS généralisé (5.5 — mécanique, sert tout le reste)
; 2) contractions + anglais réel (5.3 — enrichit l'existant sans leçon nouvelle) ; 3) parcours
A1/A2 (5.2 — la moitié du contenu) ; 4) B1/B2 ; 5) culture (5.4). Les indicateurs de la §3.7
s'étendent : % d'utilisateurs qui terminent A1, taux de retour au dictionnaire « anglais réel »,
% de cartes règle/son en boîte ≥ 3 après 30 jours (la preuve que la généralisation SRS retient).

### 5.7 Volontairement exclu de cette priorité

- **Exercices de production écrite** (rédiger des phrases libres, correction) : hors V1 —
  évaluation humaine seulement, comme la §2.6. **Assoupli en V1.8 (§6.2)** : l'écrit **guidé**
  (fragments à assembler, message à trous, clavier libre avec correcteur à règles) entre au
  catalogue — toujours sans IA ni serveur ; la correction humaine n'est pas rouverte.
- **Certification/préparation TOEIC, IELTS** : exclus depuis §3.5, non rouverts.
- **Algorithme SRS avancé (SM-2, machine learning d'oubli)** : Leitner suffit ; à réévaluer
  avec les données de terrain en V3.
- **Grammaire explicite au-delà de B2** (subjonctif, inversions littéraires) : la fiche ne vise
  pas l'exhaustivité scolaire.
- **Phrasal verbs « collection »** (listes de 200 verbes) : seuls les ~40 phrasal verbs réellement
  utilisés dans les situations de l'app entrent — le critère de fréquence hebdomadaire du §3.3
  s'applique sans exception.

---

---

## 6. PRIORITÉ 6 — Compétences pratiques : écoute progressive, écrit guidé, tests de niveau et de progression

> 🆕 **Ajouté en septembre 2026 :** trois chantiers qui prolongent la fiche au-delà du vocabulaire
> et de la grammaire : 1) la **compréhension orale progressive** (audios de dialogues réels avec
> transcription activable), 2) l'**expression écrite guidée** (SMS, WhatsApp, e-mail simple), 3) les **tests de niveau et de progression** (placement au premier lancement, mini-certification
> interne répétable). Chacun réutilise les mécaniques déjà en place (leçons, TTS + audio
> préenregistré, SRS, XP/streak, packs) — aucun serveur, aucune IA de correction.

**Fil rouge commun aux trois chantiers :**

- **Zéro serveur** : tout le contenu est embarqué dans le build ; la correction est locale
  (règles déclaratives), l'évaluation orale reste une auto-évaluation assumée (§2.3), le scoring
  des tests est du code. Rien à synchroniser, rien à payer en data.
- **Zéro nouvel écran structurel** : l'écoute s'intègre au parcours existant, l'écrit s'ajoute
  comme rubrique de la page Grammaire (§5.1 : « la maison des cours progressifs »), les tests
  sont deux pages dédiées servies par le routeur existant.
- **Format fixe, contenu incrémental** : ajouter un dialogue, une mission d'écrit ou des
  questions de test = éditer un fichier de données ; aucun changement de code.

### 6.1 Compréhension orale progressive (dialogues réels + transcription activable)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app** — 12 dialogues
> (`src/data/listening.ts`), lecteur en 3 étapes (écoute libre → segmentée → aveugle) avec
> questions QCM, transcription cachée par défaut (préférence Réglages `showTranscripts` + bouton
> 👁️ par session), **71 répliques MP3 préenregistrées** (3,87 Mo avec les sons, mises en cache
> à la première écoute) via `npm run audio` + repli synthèse vocale (`src/lib/listenAudio.ts`). XP +10 à la
> complétion, carte SRS « listen: », mots-clés ajoutables à la révision. Le 4e point du format
> (« écoute à l'endroit puis à l'envers ») reste une évolution possible, non critique.

**Objectif :** passer de « mots isolés » à « je comprends un échange réel » — la compétence la
plus urgente en situation de travail (comprendre un client passe avant de lui répondre). C'est
l'extension naturelle du module « Sons difficiles » (mot → phrase → dialogue complet) et le
prolongement audio des situations déjà écrites dans les leçons métiers.

**Format d'exercice (une « écoute » = 3-5 min, 4 étapes, repli TTS tant que l'audio studio
manque) :**

1. **Écoute libre** — le dialogue joue en entier. Premier passage **sans texte** : 2-3 questions
   QCM globales (où se passe la scène ? que veut le client ? que décide-t-on ?). L'oreille
   travaille le sens d'abord.
2. **Écoute segmentée** — réplique par réplique avec bouton « 🔁 répète » ; après chaque réplique,
   une question ciblée (prix, heure, lieu, nombre). On apprend à capter **l'information utile**,
   pas à tout décoder.
3. **Écoute aveugle** — le dialogue est rejoué ; l'utilisateur retrouve la réplique manquante ou
   remet deux répliques dans l'ordre (QCM). Bilan : +10 XP si score ≥ 80 %, carte SRS créée.
4. **Transcription activable/désactivable** — bouton 👁️ sur la page (par session) ET préférence
   persistée `showTranscripts` dans les Réglages (défaut : **off** — chercher le sens avant de
   lire est la pédagogie assumée). Quand elle est activée : EN + FR réplique par réplique, et les
   mots nouveaux deviennent des boutons d'ajout à la révision (mécanique `addExpressionCard`
   existante).

**Données : type `ListenExercise`** dans `src/data/listening.ts` : `id`, `title`, `packId`
(rattachement métier), `level` (a1-a2 / b1 / b2), `lines` (répliques EN/FR, rôles A/B — même
structure que `DialogueLine`), `global` (questions de compréhension globale), `perLine`
(question ciblée optionnelle par réplique), `keywords` (mots ajoutables au SRS). Volume V1 :
**12 dialogues** (2 par module métier majeur + 2 tronc commun quotidien), ~1 Ko/dialogue.

**Logique offline :** même pipeline que le module sons (§2.4) — `npm run audio` génère un MP3
par réplique (`public/audio/listening/<dialogue>/<ligne>.mp3` + manifest), mis en cache à la
première écoute par le service worker (runtime caching `/audio/**`), pas à l'installation ;
lecture via une généralisation de `playSoundToken` (fichier préenregistré → repli TTS silencieux). Budget audio : 12 dialogues ×
~6 répliques × ~8 s ≈ **3-4 Mo MP3 24 kHz** (≈ 2 Mo en Opus) — priorisé sur les dialogues du
tronc et des métiers de la phase 1, tient dans l'enveloppe 30-50 Mo installés.

**Articulation avec l'existant :** anti-doublon §3.6 respecté — la leçon métier apprend à _dire_
les répliques, l'écoute apprend à _entendre_ un échange complet ; les **questions** de
compréhension sont du contenu nouveau, les répliques réutilisent le lexique déjà validé. Liens
croisés : depuis une leçon, pastille « 🎧 écoute cette situation » ; depuis un dialogue, renvoi
vers la leçon qui enseigne ces phrases. Carte SRS `listen:{dialogueId}` créée à la complétion
(même mécanique que `sound:`). Le défi quotidien (§4.3) alterne sons et écoutes le dimanche.

### 6.2 Expression écrite guidée (SMS, WhatsApp, e-mail simple)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app** — 18 missions, 6 par canal
> (`src/data/writing.ts`), 3 modes d'autonomie (fragments → trous → clavier libre), correcteur
> 100 % local à règles (`src/lib/writingCheck.ts`) : checklist regex par mission, détection des
> pièges du francophone (agree, years, infos, « I will send to you »…), similarité avec le
> message modèle EN/FR. XP +10, carte SRS « write: ». Tests : `src/lib/writingCheck.test.ts`
> (invariants : modèles ≤ 60 mots, modèles sans piège détecté, leçons liées existantes).

**Objectif :** écrire vite des messages réellement envoyés par le profil cible — confirmer une
livraison par WhatsApp, prévenir d'un retard par SMS, répondre à un client par e-mail. Réponse
assumée à l'exclusion « lecture/écriture longues » (§3.5) : on reste dans le **message court
utile** (≤ 60 mots), jamais la rédaction scolaire.

**Format d'exercice (une « mission d'écrit » = 3-5 min, 3 niveaux d'autonomie) :**

1. **Mission guidée (fragments à assembler)** — consigne concrète en français (« Un client
   attend sa commande. Écris-lui sur WhatsApp : dis que la livraison arrive demain matin et
   excuse-toi ») + 6-8 fragments dont 3-5 corrects à sélectionner dans l'ordre. Correction locale
   instantanée : le message composé est comparé au modèle, les leurres plausibles (« I send you »
   au lieu de « I'm sending you », salutation inutile, registre trop familier) sont expliqués un
   par un.
2. **Message à trous** — le message modèle avec 2-4 trous (heure, prix, nom, formule de clôture) ;
   complétion par liste ou saisie courte. Vérification exacte locale (insensible à la casse et
   aux espaces).
3. **Clavier libre encadré** — l'utilisateur écrit le message entier. Correction locale
   **à règles déclaratives, sans IA** : la checklist de la mission (salue-t-il ? annonce-t-il
   l'information ? se sépare-t-il poliment ?) est cochée automatiquement, et une liste finie de
   pièges du francophone (« I am agree » → « I agree », « I'm 25 years » → « I'm 25 », espace
   avant la ponctuation, « very good » comme clôture d'e-mail…) est détectée. Retour bienveillant
   : checklist + message modèle comparé côte à côte ; jamais de note arbitraire — l'auto-évaluation
   finale (« je garde / je réessaie ») clôt la mission.

**Données : type `WritingTask`** dans `src/data/writing.ts` : `channel` ('sms' | 'whatsapp' |
'email'), `level`, `packId` (rattachement métier), `brief` (FR), `required` (éléments
obligatoires de la checklist), `traps` (erreur → correction → explication), `fragments` (corrects

- leurres), `model` (message modèle EN/FR), `lessonIds` (leçons qui préparent la mission).
  Volume V1 : **18 missions** — 6 SMS, 6 WhatsApp, 6 e-mail (confirmation, retard, excuse, prix,
  livraison, rendez-vous, réclamation simple), réparties A1→B2. Texte seul ≈ 15 Ko.

**Logique offline :** correcteur 100 % local (~120 lignes : comparateurs + règles déclaratives) —
il **vérifie des conditions**, il ne « comprend » pas le texte : c'est assumé et suffisant, car
la vraie correction pédagogique reste la comparaison avec le message modèle. Audio : lecture TTS
du message modèle (0 octet de contenu). SRS : carte `write:{taskId}` (le message modèle devient
une phrase de révision), créée à la complétion.

**Articulation avec l'existant :** chaque mission déclare ses `lessonIds` et renvoie vers elles
(« révise d'abord la leçon Négocier ») ; réciproquement, les bilans des leçons A2/B1 proposent la
mission liée. Rubrique « ✍️ Écrire en vrai » ajoutée à la page **Grammaire** (§5.1). Missions
complétées = XP, streak, Progrès, comme toute activité. Les canaux sont ceux du terrain (§1.4.5 :
« I'll send you the price list by WhatsApp ») : la missions reprend ce vocabulaire sans le
dupliquer.

### 6.3 Test de niveau initial (placement au premier lancement)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app** — écran au 1er lancement
> (`src/pages/PlacementPage.tsx`, carte sur l'accueil tant que `progress.placement` est vide,
> bouton « Passer » → `progress.placementSkipped`), 6 questions de calibrage (2 écoute audio
> préenregistrée + 2 vocabulaire + 2 lecture) puis 6 difficiles si ≥ 5/6, sinon stop → A1 assuré
> (`src/lib/placement.ts` + pool `src/data/placement.ts` : audio des sons, phrases TTS,
> mini-messages). Le niveau **suggère**, ne verrouille rien : plan de démarrage adapté (1/2/3
> leçons du tronc + un son). Tests : `src/lib/placement.test.ts`.

**Objectif :** placer l'utilisateur au bon niveau de départ et lui proposer le bon parcours
(tronc A1, tronc A2, ou directement les modules métiers), sans questionnaire intimidant.

**Format : placement adaptatif court — 12 questions max, ~4 min**, proposé **une fois** au
premier lancement (écran optionnel, « passer » toujours visible : sans test, niveau A1 assumé).
Trois blocs de 4 questions :

1. **Écoute (4)** — mot puis phrase entendus (audio préenregistré du module sons + dialogues
   §6.1, repli TTS) → choisir ce qui a été entendu/le sens. Le plus discriminant : un faux
   débutant ne peut pas deviner à l'oreille.
2. **Vocabulaire utile (4)** — « Comment dit-on… ? » sur le lexique du tronc (prix, direction,
   urgence, téléphone), QCM 4 options.
3. **Lecture rapide (4)** — un mini-message (SMS/e-mail, formats de §6.2) → une question de
   compréhension. Teste « lire vite un message réel ».

**Adaptatif :** les 6 premières questions calibrent (2 par bloc, faciles) ; si ≥ 5/6 correctes,
les 6 suivantes montent d'un cran (phrases complètes, négations, B1) ; sinon le test s'arrête
après 12 questions → A1 assuré. **Résultat :** niveau suggéré A1 / A2 / B1 + un **plan de
démarrage concret** (3 leçons conseillées + 1 son + 1 écoute), stocké dans `progress.placement`
(niveau, date, score — ~20 octets). Le placement **oriente, ne verrouille rien** : l'utilisateur
peut toujours tout ouvrir (principe « encouragement, pas contrainte », §4.1).

**Logique offline :** pool de ~40 questions embarquées (`src/data/placement.ts`), réutilisant
les mots/phrases/dialogues déjà écrits — **aucun contenu nouveau à valider séparément** ;
scoring local ~60 lignes.

### 6.4 Test de progression (mini-certification interne)

**Objectif :** rendre la progression **mesurable et visible** — la boucle de motivation qui
manque à une app sans examens. Façon mini-certification **interne** : aucune valeur officielle,
jamais de comparaison TOEIC/IELTS (exclus §5.7), mais un **certificat visuel partageable**
(carte plein écran à capturer et envoyer par WhatsApp — usage très répandu).

**Format : « Test de niveau » répétable — 20 questions, ~7 min**, débloqué après 8 leçons
terminées puis disponible tous les 15 jours max (compteur dans `progress`, carte discrète sur
l'accueil et en Progrès). Même mécanique que le placement, en plus long et mixé : 6 écoutes
(sons + dialogues §6.1), 6 vocabulaire/grammaire (pools des **leçons terminées uniquement** — on
ne teste jamais ce qui n'a pas été vu), 4 lectures rapides (messages §6.2), 4 mini-écrits
(missions §6.2 en format « message à trous »). Score sur 100 : < 50 % = « niveau en cours,
continue » (aucune sanction) ; ≥ 50 % = **certificat de palier** A1/A2/B1/B2 daté avec score ;
≥ 80 % = mention ★★. Historique local (date, score, palier) dans `progress.tests` : la page
Progrès affiche la courbe des scores — le sentiment de progression est mesuré, pas deviné.

**Logique offline :** questions générées localement depuis les leçons terminées (réutilise
`buildExercises` sur un échantillon de leçons + pools d'écoutes et de missions), paliers et
historique ~100 lignes ; **aucun contenu nouveau** après le pool initial. Certificat = carte
HTML plein écran (capture d'écran), zéro PDF, zéro serveur.

**Articulation avec l'existant :** le résultat **recalibre le parcours conseillé** — le niveau
suggéré met à jour l'ordre de `nextLesson()` (tronc A1/A2 → grammaire du niveau → module métier)
; +20 XP au premier passage d'un palier (re-tester un palier déjà obtenu ne rapporte rien, pas de
farm) ; le test compte comme jour actif (streak) ; les questions échouées créent des cartes SRS
**si la leçon source est déjà terminée** (la révision réactive ce qui a été appris, elle ne
devance jamais le cours — même garde-fou que §5.5).

### 6.5 Impact consolidé et plan

> ✅ **Bilan réel (septembre 2026) :** les trois premiers chantiers sont livrés — écoute (12
> dialogues + 71 MP3, ~1,9 Mo), écrit (18 missions), placement (~24 questions réutilisant sons,
> phrases et messages existants). Reste au catalogue : le test de progression (6.4), non
> démarré, qui réutilisera le contenu terminé.

| Chantier                  | Contenu nouveau                      | Poids        | Audio nouveau            | Code                                     |
| ------------------------- | ------------------------------------ | ------------ | ------------------------ | ---------------------------------------- |
| Écoute progressive (6.1)  | 12 dialogues + questions             | ~15 Ko texte | 3-4 Mo MP3 (≈ 2 Mo Opus) | Page + lecteur segmenté + pipeline audio |
| Écrit guidé (6.2)         | 18 missions                          | ~15 Ko texte | 0 (TTS)                  | Page + correcteur à règles (~120 lignes) |
| Placement (6.3)           | ~40 questions (réutilise l'existant) | ~10 Ko       | 0 (réutilise §6.1)       | Écran 1er lancement + scoring            |
| Test de progression (6.4) | 0 (généré du contenu terminé)        | —            | 0                        | Écran test + certificat + historique     |

**Total : ~40 Ko de texte + 2-4 Mo d'audio** — l'enveloppe installée reste sous les 30-50 Mo,
l'audio préenregistré reste le principal poste (sons 1,9 Mo + écoutes). **Ordre conseillé :**

1. écrit guidé (6.2 — tout texte, corrigeable sans audio, livrable immédiatement) ; 2) écoute
   progressive (6.1 — dépend du pipeline audio, à caler sur le prochain lot d'enregistrements) ;
2. placement (6.3 — réutilise 6.1 et 6.2) ; 4) test de progression (6.4 — réutilise tout).

**Indicateurs :** % de nouveaux utilisateurs qui terminent le placement (cible > 60 %) ; % qui
suivent le niveau suggéré (cible > 70 %) ; % de missions d'écrit complétées en clavier libre (vs
fragments) ; taux de réussite ≥ 50 % au 1er test de progression ; % d'utilisateurs qui repassent
un test à 15 jours (cible > 30 %) ; pente de la courbe de scores par utilisateur.

### 6.6 Volontairement exclu de cette priorité

- **Dictée libre / transcription écrite de l'audio** : exige une correction tolérante aux fautes
  difficilement règle-based ; le QCM d'écoute (6.1) couvre le même bénéfice pédagogique.
- **IA de correction d'écrit (LLM, API)** : contre la contrainte offline/coût ; le correcteur à
  règles est assumé incomplet — sa mission est de déclencher la comparaison avec le message
  modèle, pas de noter.
- **Reconnaissance vocale d'évaluation orale** : reste en pistes V2 (README), inchangée.
- **Certification officielle / préparation d'examen** : exclus depuis §3.5, non rouverts.
- **Longs formats d'écrit** (lettres complètes, CV, dissertation) : le message court utile
  seulement (≤ 60 mots) ; le critère de fréquence hebdomadaire (§3.3) s'applique sans exception.

---

## 7. PRIORITÉ 7 — Engagement léger : rappel intelligent, tableau de bord, parrainage WhatsApp

**Fil conducteur (hérité du streak §4) :** renforcer l'engagement et la rétention **sans
alourdir l'app** — pas de serveur temps réel, pas de gamification lourde (ligues, badges,
monnaies), pas de contenu nouveau à produire. Les trois chantiers ci-dessous réutilisent la
progression déjà stockée localement (§4.2), tournent 100 % hors-ligne sur entrée de gamme
Android, et ajoutent au total moins de 10 Ko de logique. Le parrainage est le seul point de
contact avec l'extérieur — et il passe par un lien, pas par une API.

### 7.1 Notification de rappel intelligente (heure habituelle, locale)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** Capture de l'heure dans
> `progress.activityHour` via `touchActivity()`, heure habituelle = mode des actions
> (`usualHour`, fiable après 5 jours actifs), planification `TimestampTrigger` replanifiée à
> chaque ouverture (`store.scheduleReminder()`), annulation via `getNotifications({ tag })` si
> l'app a déjà été ouverte, réglage + demande de permission dans Réglages. Sans support
> navigateur (iOS PWA…) : dégradation silencieuse, pas de timer. Tests :
> `src/lib/reminders.test.ts`.

**Problème :** une notification générique à heure fixe (ex. 19 h pour tout le monde) arrive au
mauvais moment pour la plupart des utilisateurs (travail, coupure, réseau). Or l'app sait déjà,
localement, quand chaque utilisateur aime réviser : son historique d'activité est dans
`progress.activity` (jour → nombre d'actions, §4.2).

**Implémentation minimale (locale, ~60 lignes + 1 tableau) :**

1. **Capture de l'heure habituelle** — étendre le compteur d'activité : `progress.activityHour`
   = objet `{ "0-23": compteur }` (24 compteurs, ~100 octets) alimenté à chaque
   `touchActivity()` (l'heure locale du téléphone au moment de l'action). Après ~5 jours
   actifs, l'heure médiane (ou mode) devient fiable ; avant ce seuil, pas de notification du
   tout (pas de supposition hasardeuse).
2. **Planification** — **NotificationTrigger de la Badging/Notifications API (PWA)** :
   `navigator.serviceWorker.ready` puis `registration.showNotification()` programmée via
   `showTrigger: new TimestampTrigger(h)` — déclenchement **par le système, même app fermée**,
   zéro JavaScript persistant (compatible Android Chrome/Edge ; hors Android, on se replie sur
   « pas de notification », jamais sur un timer qui draine la batterie).
   Programmation glissante : on (re)planifie **à chaque ouverture d'app** la prochaine
   notification à « demain à l'heure habituelle » (si l'heure est déjà passée : après-demain).
   Replanification quotidienne = pas besoin de serveur, la notification embarque le texte
   défini à la planification.
3. **Permission digne de ce nom** — jamais de popup au 1er lancement. La demande est déclenchée
   après un **moment de valeur** (fin de la 3e leçon ou streak ≥ 3 jours), avec un écran
   d'explication (« On te rappellera vers 19 h, ton heure habituelle — tu peux désactiver dans
   Réglages ») et un bouton unique. Refusée = on ne redemande jamais.
4. **Réglages** — un interrupteur « Rappel quotidien intelligent » (défaut : activé une fois la
   permission accordée) + un mini-aperçu « Vers 19 h » recalculé. Refus/OS limité → l'entrée
   disparaît, pas de bloc grisé frustrant.
5. **Anti-spam intégré** — pas de notification si l'app a déjà été ouverte aujourd'hui (le
   trigger planifié pour demain est annulé au `init()` de l'app via
   `getNotifications({ tag })` + cancel). Un rappel jamais vu vaut mieux qu'un rappel de trop.

**Texte du rappel (français, court, orienté bénéfice) :** « 🇨🇬 C'est l'heure Mboka — 5 min
d'anglais avant ce soir ? Ton streak t'attend. » (le streak est le seul chiffre cité : c'est
notre levier déjà validé, §4).

**Contraintes tenues :** zéro serveur (TimestampTrigger est un standard du device), pas de
Firebase Cloud Messaging, pas de SDK — le coût d'installation est nul, la batterie est gérée par
l'OS. Sur iOS/PWA non installée (pas de support du trigger), le rappel se dégrade en « rien » :
l'app reste 100 % utile sans notification.

### 7.2 Tableau de bord de progression (clarté, pas de gamification)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** Bloc « Ta progression » en
> tête de l'onglet Progrès (`buildDashboard`, `src/lib/dashboard.ts`) : mots SRS boîte ≥ 1,
> leçons finies / total, streak + record (`progress.streakBest`), niveau du placement, courbe
> 14 jours en barres CSS, phrase de contexte arithmétique. Zéro donnée nouvelle persistée
> (record de streak calculé au fil de l'eau). Tests : `src/lib/dashboard.test.ts`.

**Problème :** la progression existe partout dans l'app (XP, streak, SRS) mais n'est jamais
résumée en un seul endroit lisible : l'utilisateur ne « voit » pas ce qu'il a accompli.

**Implémentation minimale (une section de la page Progrès existante, ~80 lignes) :**

1. **Bloc « Ta progression » en tête de l'onglet Progrès** — 4 chiffres seulement, grands,
   calculés depuis l'état existant (aucune nouvelle donnée à stocker) :

   | Indicateur        | Source (déjà persistée)                                        | Note affichée                                          |
   | ----------------- | -------------------------------------------------------------- | ------------------------------------------------------ |
   | Mots appris       | `cards` : cartes SRS uniques en boîte ≥ 1                      | « ≈ N mots rencontrés »                                 |
   | Leçons terminées  | `progress.completedLessons` (count)                            | « sur 71 leçons »                                       |
   | Niveau estimé     | `progress.placement.level` (§6.3) sinon A1                     | même libellé que le placement (`placementLevelLabel`)   |
   | Streak actuel     | `progress.streak`                                              | avec le 🔥 et le record (`progress.streakBest` si ajoute) |

2. **Une mini-courbe d'activité sur 14 jours** — réutilise `progress.activity` (déjà stocké) :
   simple barres verticales CSS (pas de librairie de charts, pas de SVG lourd), 14 divs de
   hauteur proportionnelle. On « voit » la régularité, c'est tout.
3. **Une phrase de contexte, jamais de jugement** — générée localement par règle :
   « Tu as appris 84 mots en 3 semaines — au rythme de 5 min/jour, tu finis le tronc commun dans
   ~6 semaines. » (les estimations sont arithmétiques : mots restants du pack courant ÷ mots/jour
   moyens sur 14 jours). Pas de classement, pas de percentile, pas de comparaison sociale.
4. **Ce que ce tableau n'est PAS** : pas de badges, pas de trophées, pas d'étoiles, pas de
   « niveau X débloqué » animé — la clarté est le objectif ; le streak (§4) reste l'unique
   mécanique de motivation.

**Contraintes tenues :** ~2 Ko de code, zéro nouvelle donnée persistée, calculs à la volée au
rendu (rien dans le main thread : 4 `Object.keys().length`), affichage identique hors-ligne.

### 7.3 Parrainage WhatsApp (croissance virale à coût nul)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** Code base36 sans caractères
> ambigus (`src/lib/referrals.ts`, généré au 1er lancement), page `/referral` (copie, partage
> `wa.me` qui marque `referralSharedAt`, saisie du code ami après la 1re leçon), déblocage
> immédiat du pack Voyage pour le filleul, récompense parrain à la 1re ouverture après 48 h
> (`sponsorRewardDue` → `grantSponsorReward`). Carte « Invite un ami » sur l'accueil tant que
> `referralUsed` est vide. Tests : `src/lib/referrals.test.ts`.

**Problème :** le canal d'acquisition principal du public cible est le bouche-à-oreille ;
WhatsApp est l'app la plus utilisée d'Afrique francophone. Un lien de partage natif convertit
cette réalité en croissance, sans serveur d'attribution complexe.

**Implémentation minimale (locale + 1 page, ~120 lignes) :**

1. **Génération du lien** — l'app construit l'URL de partage `https://wa.me/?text=<encoded>`
   avec un message prérempli en français : « Je progresse en anglais sur Mboka Talk 🇨🇬 —
   5 min par jour, même sans internet. Télécharge-la ici : <lien> » (le ton reste celui de
   l'app : amical, pas publicitaire). Le lien pointe vers la page de téléchargement (Play
   Store à terme ; en attendant l'URL PWA de la V1).
2. **Code de parrain **local** — chaque installation génère un code court lisible et dictable à
   l'oral (canaux réels : appel vocal, SMS) : `progress.referralCode = base36(6 chars)` (ex.
   « K7M2XA »), dérivé d'un `crypto.getRandomValues` local. Il est stocké une fois, n'expire
   jamais.
3. **Saisie du code de l'ami** — écran « Un ami t'a invité ? » accessible depuis Réglages et
   depuis l'écran de fin de la 1re leçon. L'utilisateur saisit le code de son parrain (champ
   simple, validation regex `^[A-Z0-9]{6}$`, insensible à la casse).
4. **Récompense (le « contenu bonus ») — débloqué à la saisie valide, dans le sens
   **parrain ET filleul** : le pack « Voyage & Entretien » (1 500 FCFA, Annexe A) offert aux
   deux. Raisons : c'est un pack existant (zéro contenu nouveau à produire), c'est le 2e palier
   naturel après le tronc gratuit, et la valeur est assez forte pour motiver le partage sans
   dévaloriser le catalogue métier (2 000-2 500 FCFA) qui reste payant.
5. **Anti-abus léger (suffisant pour une V1 sans backend) :** un seul code saisissable par
   installation (marqueur `progress.referralUsed`), jamais modifiable ; le code n'est accepté
   qu'après la fin de la 1re leçon (évite les fermes de comptes « j'installe-saisis-supprime ») ;
   pas de cumul avec une autre promotion. La fraude résiduelle (deux téléphones d'une même
   personne) est acceptable : le coût marginal est nul (contenu déjà produit) et le gain viral
   domine largement.
6. **Vérification côté parrain — assumée simplifiée :** en V1 offline, le parrain reçoit sa
   récompense **à la première ouverture suivante** après un délai de grâce de 48 h
   (heuristique : le filleul a saisi le code, le parrain ne peut pas le savoir sans serveur).
   En Phase 3 (Firebase déjà préparé, §cloud), la table `referrals {code, sponsorId, date}`
   rendra la vérification exacte — la structure locale ne change pas.

**Entrée UI :** une carte « Invite un ami, débloque le pack Voyage » sur l'accueil (visible quand
`!referralUsed`), la page Parrainage (code perso à copier, bouton WhatsApp, champ de saisie,
règles expliquées en 3 puces). Partage également possible via l'API `navigator.share` quand
elle existe (fallback wa.me).

**Contraintes tenues :** zéro serveur en V1, zéro SDK WhatsApp (un simple lien `wa.me`), ~3 Ko
de logique ; le code à 6 chars tient dans un SMS ou se dicte au téléphone ; la récompense est du
contenu déjà embarqué (pas de téléchargement supplémentaire, pas de coût).

### 7.4 Impact consolidé

| Chantier                   | Code nouveau | Données nouvelles (stockage)         | Serveur |
| -------------------------- | ------------ | ------------------------------------ | ------- |
| Rappel intelligent (7.1)   | ~60 lignes   | `activityHour` (24 compteurs, ~100 o)| Aucun   |
| Tableau de bord (7.2)      | ~80 lignes   | 0 (lit l'existant)                   | Aucun   |
| Parrainage WhatsApp (7.3)  | ~120 lignes  | `referralCode`, `referralUsed` (~30 o)| Aucun  |

**Total : ~260 lignes + ~10 Ko** — aucun impact sur le poids d'installation, aucun coût
récurrent. **Ordre conseillé : 7.2 → 7.3 → 7.1** (le tableau de bord est livrable immédiatement
et nourrit la capture d'écran du partage ; le parrainage n'a pas de dépendance technique ; le
rappel intelligent se branchera sur la mécanique de streak en place une fois la permission
notification bien reçue).

**Indicateurs :** taux d'acceptation de la permission notification (cible > 40 %) ; taux
d'ouverture suite au rappel (cible > 15 %) ; % d'utilisateurs actifs qui visitent le tableau de
bord (cible > 30 %) ; taux de partage du lien (cible > 5 % des actifs) ; taux de conversion
des codes saisis (cible > 20 % des partages).

### 7.5 Volontairement exclu de cette priorité (et des différenciateurs à venir)

- **Notifications riches (image, boutons d'action, deep-link vers la leçon du jour)** : le
  rappel texte simple suffit ; les actions enrichies ajouteront complexe sans preuve de gain.
- **Statistiques avancées (courbes de maîtrise par mot, heatmap horaire)** : au-delà de la
  clarté — c'est du analytics d'usage, pas de la motivation.
- **Parrainage multi-niveaux / récompenses escaladantes / codes promo limités** : c'est de la
  gamification commerciale qui dévaloriserait le catalogue et compliquerait l'anti-abus.
- **Attribution serveur des installs (Adjust, AppsFlyer, deep-links signés)** : Phase 3 avec
  Firebase ; la structure locale ne changera pas.
- **Les différenciateurs marché et la confiance long terme** (certification reconnue,
  partenariats entreprises, marque employeur, avis stores…) : traités dans une priorité
  ultérieure, hors périmètre de ce document.

---

## 8. PRIORITÉ 8 — Ancrage local radical : interface multilingue, voix africaines, mode ultra-léger, mobile money réel

**Positionnement.** Duolingo, Babbel et Elsa Speak sont des apps occidentales **localisées pour**
l'Afrique au mieux, ignorantes de l'Afrique au pire : interface anglais/espagnol, voix
américaines, paiement carte bancaire, forfaits data ignorés. Mboka Talk retourne chacune de ces
faiblesses en différenciateur : une interface **dans la langue du quotidien**, des **consignes
dans un accent que l'utilisateur reconnaît**, une consommation data **maîtrisée par l'utilisateur
lui-même**, et un paiement **par mobile money, pas par carte**. Chaque chantier ci-dessous est
calibré « faisable, léger, hors-ligne » — et les éléments réalisables en V1 sont implémentés
(marqueurs ✅).

### 8.1 Interface multilingue (français + langues locales ciblées)

> ✅ **État d'avancement (septembre 2026) : implémenté en V1.** Squelette i18n
> (`src/lib/i18n.ts`, ~30 lignes, repli français systématique) + lingala pilote
> (`src/i18n/ln.ts`, navigation et cartes principales traduites), sélecteur de langue dans
> Réglages, navigation basse traduite à chaud. Tests : `src/lib/i18n.test.ts` (repli,
> complétude, pas de clé brute). Wolof et dioula : V2.

**Objectif :** le français reste la langue par défaut (lingua franca du public cible), mais
l'interface peut passer en **lingala, wolof, dioula**… selon le pays — un « chez toi, dans ta
langue » qu'aucune app occidentale n'offre pour ces langues.

**Faisabilité et méthode :**

1. **Architecture i18n minimale (~150 lignes, pas de librairie) :** dictionnaire plat par clé
   (`t('nav.home')`) avec repli français systématique — une clé manquante n'affiche jamais du
   brut « nav.home ». Le contenu pédagogique (leçons, dialogues) reste EN/FR : on traduit
   l'**interface** (navigation, boutons, encarts, réglages), pas le contenu d'apprentissage —
   une traduction de contenu serait des mois de travail pour un gain pédagogique nul (le but
   est d'apprendre l'anglais).
2. **Méthode de priorisation des langues (données publiques, zéro étude payante) — score =
   `locuteurs × % urbanglish × puissance mobile × absence de concurrence` :**
   - **Locuteurs L1+L2** (Ethnologue / Wikipedia) : dioula-bambara ~14 M, wolof ~12 M,
     lingala ~20 M (L1+L2) ;
   - **Ancrage pays prioritaire** (la langue urbaine du marché visé en tête, cf. Annexe B :
     Côte d'Ivoire → dioula/bambara et baoulé ; Sénégal → wolof ; RDC/Congo-Brazzaville →
     lingala) ;
   - **Taux de smartphone + mobile money actifs** (GSMA Mobile Economy Africa) ;
   - **Concurrence zéro** : aucune app d'apprentissage n'a d'interface en lingala/wolof/dioula
     (vérifié : Duolingo couvre swahili et zoulou uniquement — on ne se bat pas sur leur
     terrain).
   **Ordre retenu : 1) lingala (Kinshasa+Brazzaville, ~20 M, zéro concurrence), 2) wolof
   (Dakar, capitale la plus « anglophone-curious » par la diaspora), 3) dioula (Abidjan-Bamako,
   le plus grand bloc mais lexique commercial déjà translittéré).** Le swahili est
   volontairement laissé à Duolingo pour l'instant.
3. **Qualité communautaire assumée :** les traductions sont validées par 2-3 locuteurs natifs
   (réseau proche, pas d'agence), stockées dans `src/i18n/<lang>.ts` (~4 Ko par langue), et un
   mécanisme de correction communautaire (bouton « signale une faute ») arrive en V2.

**Réalisme :** V1 = squelette i18n + lingala pilote (interface traduite). V2 = wolof, dioula,
choix de la langue à l'écran d'accueil selon le pays détecté (locale du device).

### 8.2 Voix africaines pour les consignes et explications (PAS pour l'anglais appris)

> ✅ **État d'avancement (septembre 2026) : implémenté en V1.** Les 71 répliques des dialogues
> d'écoute sont générées en alternance `en-NG-EzinneNeural` (rôle A) / `en-NG-AbeoNeural`
> (rôle B) via le pipeline `npm run audio` (2 variables d'env pour changer d'accent).
> L'anglais à répéter reste `en-US-AriaNeural`. Réglage « accent des dialogues » : V2.

**Objectif :** distinguer deux audios : l'**anglais à apprendre** (répliques à imiter — la voix
de référence reste neutre/américaine pour l'entraînement à l'écoute des clients) et les
**consignes de l'app** (dialogues d'écoute joués comme « scènes réelles », mini-lectures du
placement) où un **accent africain familier** ancre l'app dans le local. Elsa Speak n'a AUCUNE
voix africaine ; Duolingo non plus — c'est le différenciateur émotionnel le plus fort, et il
est gratuit.

**Faisabilité (vérifiée en pratique) :** Microsoft Azure/edge-tts fournit des voix africaines
neurales **gratuites et hors-ligne à la génération** : `en-NG-EzinneNeural` (Nigéria, femme),
`en-NG-AbeoNeural` (homme), `en-KE-AsiliaNeural` (Kenya), `en-ZA-LeahNeural` (Afrique du Sud),
`en-TZ-ImaniNeural` (Tanzanie)… 16 voix couvrent l'essentiel des accents anglais du continent.
Le pipeline `npm run audio` accepte déjà une voix par job — l'implémentation est un simple
changement de configuration, pas un nouveau chantier.

**Décision produit (assumée) :** les **dialogues d'écoute (§6.1) sont générés avec
`en-NG-EzinneNeural` et `en-NG-AbeoNeural` (alternance A/B)** : ce sont des scènes réelles
(aéroport, réclamation, centre d'appels) où le client est africain anglophone — c'est exactement
l'accent que l'utilisateur entendra dans sa vie. L'anglais à répéter (leçons, sons) reste
`en-US-AriaNeural` (référence neutre). V2 : un réglage « accent des dialogues »
(Nigéria/Kenya/Ghana) selon le pays, et des voix locales pour les consignes FR de l'app
(éventuellement enregistrées par des voix humaines — non réaliste en TTS gratuit).

### 8.3 Mode « données ultra-légères » (data saver)

> ✅ **État d'avancement (novembre 2026) : implémenté en V1.** Deux builds :
> `npm run build` (65 fichiers précachés, ~1,3 Mo — audio mis en cache à la première écoute)
> et `npm run build:lite` (`--mode lite`, même install, **aucun cache audio** : lecture TTS).
> Réglage « Mode économie de données » (Réglages) qui court-circuite les MP3 dans
> `soundAudio.ts`/`listenAudio.ts`, détection `saveData`/2G sur l'accueil avec bandeau
> de proposition (une seule fois, `progress.dataSaverProposed`). Asset packs Android : V2.

**Objectif :** un forfait data 1 Go coûte 3-7 % d'un salaire mensuel dans la zone — l'app doit
laisser l'utilisateur **choisir** son poids, pas le subir.

**Faisabilité — le problème n'est pas le streaming (tout est préenregistré), c'est le
**téléchargement initial**. Il est désormais réduit à ~1,3 Mo de code : l'audio (6,7 Mo) n'est
plus précaché et arrive **au premier usage** (`runtimeCaching`).
**Implémentation :**

1. **Build « lite » séparé** (`npm run build:lite`) : le même code et la même installation, mais
   **aucun cache audio** (`runtimeCaching` désactivé). L'app lit alors tout en synthèse vocale
   TTS — aucune perte de fonctionnalité, un léger recul d'expérience d'écoute (voix système vs
   neurale), et zéro Mo d'audio téléchargé même après des heures d'utilisation.
2. **Réglage explicite dans l'app** (« Mode économie de données ») : quand activé, l'app
   affiche systématiquement le bouton TTS comme source d'audio et n'indique plus les MP3
   préenregistrés comme « hors-ligne » — l'utilisateur comprend que son forfait n'est pas
   utilisé. Le réglage est persisté (`settings.dataSaver`).
3. **Détection automatique :** à l'installation, si `navigator.connection.saveData === true`
   (le système Android « Économiseur de données » est actif) ou connexion 2G détectée
   (`effectiveType`), l'app propose le mode lite à l'écran d'accueil (une fois, jamais
   re-demandé).
4. **Futur Android App Bundle (V2) :** asset packs Play Store « on-demand » pour l'audio —
   l'utilisateur installe l'app à 2,5 Mo et télécharge l'audio séparément, en Wi-Fi. Hors
   périmètre PWA, mais même logique produit.

**Impact concurrence :** Duolingo consomme ~40 Mo à l'installation et raffraîchit à chaque
session ; Babbel exige un abonnement data-tué ; Elsa pareil. Mboka Talk lite = 2,2 Mo,
100 % hors-ligne après ouverture initiale — un argument commercial vérifiable par l'utilisateur
lui-même.

### 8.4 Paiement mobile money réel (Orange Money, MTN MoMo, Wave, Moov, Airtel)

> ✅ **État d'avancement (septembre 2026) : flux UI réel implémenté en V1** (débit simulé).
> Parcours complet dans PacksPage : choix de l'opérateur (Orange, MTN, Wave, Moov, Airtel —
> les opérateurs réellement actifs, fiche §8.4) → numéro mobile money → écran « Regarde ton
> téléphone » (push USSD) → déblocage du pack. Aucun numéro de carte demandé. V2 : branchement
> CinetPay réel (webhook + token signé, ~150 lignes de serveur).

**Objectif :** sans vrai paiement, l'app reste un produit « gratuite avec simulation » et le
modèle économique (Annexe A) une fiction. La crédibilité exige de fonctionner **dès le
lancement** dans au moins un pays.

**Contraintes techniques et partenariats (ce qui est réaliste) :**

1. **Deux voies d'intégration, un seul choix V1 :**
   - **Passerelles d'agrégation** (recommandé) : CinetPay (Côte d'Ivoire, Sénégal, Cameroun,
     Bénin, Togo… — Orange, MTN, Moov, Wave, Airtel en une intégration, frais ~3,5 %),
     FedaPay (Bénin, Togo, Côte d'Ivoire), PawaPay, Flutterwave. Une seule API REST, webhook
     de confirmation, pas de négociation opérateur par opérateur. KYC : registre de commerce +
     pièce d'identité, 1-2 semaines.
   - **Direct opérateur** (Orange Money API, MTN MoMo API) : frais moindres (~1,5-2 %) mais
     un contrat par pays par opérateur, des plafonds différents, une doc différente —
     cumulable plus tard, pas dès le lancement.
2. **Le flux d'achat (deep-link USSD-push) :** l'app ouvre un lien de paiement hébergé
   (`https://pay.cinetpay.com/…`) → l'utilisateur entre son numéro → il reçoit une **pop-up de
   confirmation sur son téléphone** (USSD push de l'opérateur) → il valide avec son code → le
   webhook confirme au serveur → l'app reçoit le « pack débloqué ». L'app elle-même n'adresse
   JAMAIS le mobile money : c'est le serveur de la passerelle, avec la sécurité de l'opérateur.
3. **Architecture minimale :** un micro-service (~150 lignes Node, hébergé sur Fly.io/Railway,
   ~0 €/mois au volume initial) qui (a) crée un lien de paiement, (b) reçoit le webhook et
   signe un **token de déblocage hors-ligne** (JWT contenant packId + deviceId, stocké dans
   `settings.unlockedPacks` avec vérification à l'achat — l'app reste utilisable hors-ligne
   après l'achat, le webhook ayant déjà eu lieu). Pas de base de données obligatoire (le JWT
   suffit), pas de comptes utilisateurs.
4. **Ce qui reste hors-ligne :** après paiement, tout fonctionne sans réseau — l'achat est le
   seul moment connecté. Le code de parrainage (§7.3) et les packs débloqués survivent aux
   réinstallations via le token signé révocable côté serveur (V2).

**Réalisme :** V1 = simulation comme aujourd'hui + **flux réel complet en mode « démonstration
»** (écran de paiement réel avec opérateurs réels affichés, mais la confirmation serveur est
stubbée — le parcours UI/UX est le vrai, le débit ne l'est pas). V2 = intégration CinetPay
réelle (~1 semaine de travail + KYC + 50 000-200 000 FCFA de frais d'entrée selon la
passerelle).

**Impact concurrence :** aucune app concurrente ne paie en mobile money — Babbel/Duolingo
exigent carte Visa ou Google Play Billing (inaccessible pour la majorité du public cible sans
carte). Le paiement mobile money natif est LE verrou d'entrée du marché : celui qui l'a première
et proprement fait a l'avantage.

### 8.5 Impact consolidé et plan

| Chantier                  | Faisabilité V1                   | V2                              | Effort V1 implémenté |
| ------------------------- | -------------------------------- | ------------------------------- | -------------------- |
| Interface multilingue     | Squelette + lingala              | Wolof, dioula, auto-détection   | ~150 lignes + 4 Ko   |
| Voix africaines (consignes) | Dialogues §6.1 en en-NG (fait) | Réglage accent, voix FR locales | Config pipeline (0 ligne app) |
| Mode data saver           | Build lite + réglage + détection | Asset packs Android on-demand   | ~40 lignes + 1 build |
| Mobile money réel         | Flux UI réel, débit simulé       | CinetPay + micro-service        | ~120 lignes          |

**Positionnement résumé :** interface dans ta langue · consignes dans ton accent · forfait data
respecté · paiement par ton opérateur. Aucune de ces quatre promesses n'est tenue aujourd'hui
par un concurrent occidental sur ce marché.

**Indicateurs :** % d'utilisateurs passant l'interface en langue locale (cible > 25 % dans les
pays concernés) ; % d'utilisateurs en mode data saver (cible > 30 %) ; taux de complétion du
parcours de paiement (cible > 60 % quand réel) ; coût d'acquisition par utilisateur payant via
mobile money (cible < 500 FCFA).

### 8.6 Volontairement exclu de cette priorité

- **Traduction du contenu pédagogique** (leçons, dialogues) en langues locales : le contenu
  reste EN/FR — traduire l'anglais à apprendre n'a pas de sens pédagogique.
- **Swahili, haoussa, amharique** (langues à gros effectifs mais couvertes ou hors zone
  économique immédiate) : réévaluées avec les données de lancement.
- **Enregistrements humains des consignes** (studios locaux) : coût et logistique hors V1 ; le
  TTS africain gratuit est déjà différenciant.
- **Google Play Billing** : carte bancaire requise côté utilisateur dans la plupart des cas —
  contre-productif pour le public cible.
- **Confiance & rétention long terme** (certification, preuve sociale, partenariats
  entreprises) : priorité suivante, hors périmètre.

---

## 9. PRIORITÉ 9 — Module conjugaison anglaise ( greffe sur la grammaire progressive )

**Positionnement.** La grammaire progressive (§5.2) enseigne les temps **dans la masse** (une
leçon = une règle + du contexte). Il manque une **table de passage** : « je veux conjuger tel
verbe à tel temps, maintenant » — l'outil de référence que l'ouvreur du secteur a toujours sous
la main, ici offline et contextualisé métier. Ce module n'est **pas une leçon de plus** : c'est
une couche de consultation + entraînement greffée sur la grammaire existante, sans redondance
(chaque temps pointe vers sa leçon-mère, chaque leçon pointe vers ses fiches de conjugaison).

### 9.1 Structure du module (les temps utiles, pas la liste scolaire)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** 8 fiches
> (`src/data/conjugaison.ts`, ~25 Ko) avec règle + exception + tableau 6 personnes (contractions
> en pastille) + formes négative/question + exemples sourcés, et 20 verbes irréguliers du
> corpus. Page `/conjugaison` (liste + fiche + entraînement), rubrique « Conjugueur » de
> l'onglet Grammaire (§9.4), renvoi croisé leçon ↔ fiche (`conjugationOfLesson`).



**Couverture A1 → B2, priorisée à l'oral et aux situations pro déjà couvertes :**

| Groupe | Temps | Priorité | Leçon-mère (§5.2) | Situations métier couvertes |
| ------ | ----- | -------- | ----------------- | --------------------------- |
| 1 | Présent simple | ⭐⭐⭐ (le plus parlé) | g-a1-be / tronc | routines, prix, disponibilité |
| 1 | Présent continu | ⭐⭐⭐ | (nouveau, greffé) | « I am coming », action en cours |
| 1 | Passé simple | ⭐⭐⭐ | g-a2-past-simple | récits client, incidents (§sc-4) |
| 1 | Passé continu | ⭐⭐ (greffé) | (nouveau, greffé) | « I was waiting » — contexte d'un incident |
| 1 | Present perfect | ⭐⭐⭐ | g-b1-present-perfect | expérience, résultat actuel (« Have you received…? ») |
| 1 | Futur (will / going to) | ⭐⭐⭐ | g-a2-future | promesses, délais, livraison |
| 2 | Conditionnels 0-1 | ⭐⭐⭐ | g-b1-conditionals | négociation (« If you take two… ») |
| 2 | Conditionnel 2 | ⭐⭐ | g-b2-cond-2 | hypothèse polie (« I would take… ») |

**Exclus en V1 (rares à l'oral pro, zéro utilité immédiate) :** past perfect, present perfect
continu, futur continu, futur perfect, passif, subjonctif — la liste scolaire complète est le
meilleur moyen de décourager (anti-scope-creep, même logique que §3.5).

**Fiche de temps (l'unité de contenu) :**

1. **Règle en français, une phrase + une exception** (même format que l'encart « La règle » des
   leçons §5.2, réutilisable tel quel) ;
2. **Tableau de conjugaison compact** : 6 personnes × le temps demandé, avec **contractions
   affichées d'emblée** (I am → I'm, I will → I'll — cohérent avec la politique §5.3.2) ;
3. **Formes négative et question** sur la même fiche (l'erreur n°1 du francophone étant
   « he don't / does he… ») ;
4. **Verbes réguliers (3 modèles : work, play, watch) + les 20 irréguliers les plus fréquents**
   du corpus déjà présent (go/went, have/had, come/came, get/got, make/made, take/took… —
   extraits du vocabulaire des leçons existantes, pas d'une liste abstraite) ;
5. **3-5 exemples contextualisés** (voir §9.2) + renvoi vers la leçon-mère.

### 9.2 Exemples contextualisés (réutilisation, pas de phrases hors-sol)

Chaque exemple réutilise **le lexique et les situations déjà validés** dans l'app (anti-doublon
§3.6) : le chauffeur négocie, la réceptionniste confirme, le vendeur livre. Exemples :

- **Présent simple :** « The shop opens at eight. » (quotidien §3) · « She takes mobile money. »
  (vente) — habitudes et faits stables.
- **Présent continu :** « I'm coming in ten minutes. » (chauffeur, dialogue §6.1 existant) —
  action en cours.
- **Passé simple :** « The client paid by mobile money yesterday. » (vente) — « I received the
  payment » (dialogue chauffeur existant).
- **Present perfect :** « Have you received my payment? » (centre d'appels, réplique existante) —
  résultat actuel.
- **Futur :** « I'll send you the price list by WhatsApp. » (vente, réplique §6.1 déjà
  générée en audio) · « The taxi will be at the entrance at 8:15. » (hôtellerie).
- **Conditionnel 1 :** « If you take two, I give you a discount. » (règle §5.2 déjà rédigée).

**Règle de fabrication :** une phrase qui existe déjà dans l'app est reprise **telle quelle**
(avec sa source citée) ; sinon elle est écrite avec le vocabulaire des leçons du pack concerné.
Aucun exemple inventé hors-sol, aucune illustration à produire.

### 9.3 Exercices liés (formats existants, pas de nouveau moteur)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** ~40 QCM (distracteurs =
> erreurs classiques du francophone) + ~25 transformations corrigées localement par
> normalisation (`checkTransform`, alternatives acceptées), session entrelacée
> (`buildConjugSession`, filtrable par temps). Échec → carte SRS `conj:<time>` (type `rule`,
> préfixe ajouté au SRS §5.5) qui revient dans la file existante. Onglet « S'entraîner » de
> chaque fiche. Tests : `src/lib/conjugQuiz.test.ts` (11 tests).



1. **QCM « complète la phrase »** — même format que le quiz modaux (§5.2) : 4 options dont les
   distracteurs sont les **erreurs classiques du francophone** (« He don't work », « I am agree »,
   « If I will… », « I did saw »). Pool de ~60 questions, 10 tirées par session, explication
   après chaque réponse.
2. **Transformation** — « mets au bon temps » : phrase à l'affirmative → question ou négative
   (« She works here. » → « Does she work here? »), ou changement de temps signalé (« yesterday »
   → passé). Correction locale exacte par normalisation (comme le correcteur d'écrit §6.2,
   insensible à la casse/ponctuation). ~30 transformations.
3. **SRS (Groupe 1, §5.5)** — chaque échec à un temps crée/renforce une carte `rule:`
   existante, et chaque fiche de temps génère une carte `conj:<time>` révisable ; les temps mal
   maîtrisés reviennent donc naturellement dans la file de révision, sans mécanique nouvelle.
4. **Écoute** — les exemples des fiches sont jouables (TTS/MP3 existant quand la phrase provient
   d'un dialogue déjà audio) : l'oreille vérifie ce que l'œil apprend.

### 9.4 Intégration au parcours (greffe, pas module parallèle)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** Rubrique « Conjugueur »
> dans l'onglet Grammaire (entre le parcours A1→C2 et « Anglais réel »), disponible dès le
> tronc commun sans déblocage ; niveaux affichés par pastille A1/A2/B1/B2. Liaison bidirectionnelle
> : fiche → « À approfondir » vers la leçon-mère, leçon de temps → « Table de conjugaison » vers
> la fiche. Volume réel : ~25 Ko de texte, zéro audio nouveau (exemples joués par le TTS ou les
> répliques déjà générées §8.2).



- **Emplacement UI :** onglet **Grammaire**, section « 📋 Conjugueur » entre le parcours par
  niveaux et les rubriques « Anglais réel / Culture / Écrire en vrai ». Un seul point d'entrée,
  aucune navigation nouvelle.
- **Articulation avec §5.2 :** chaque fiche de temps affiche « À approfondir : leçon
  [A2 · Past simple] » et chaque leçon de temps de la grammaire affiche un lien « Table de
  conjugaison » vers sa fiche — les deux parcours se renvoient l'un à l'autre, le contenu
  régulier (vocab/phrases/dialogue) reste dans les leçons, la mécanique reste dans le
  conjugueur.
- **Position dans la progression globale :** disponible **dès le début du tronc commun**
  (outil de consultation, pas de déblocage) ; les fiches « difficiles » (present perfect,
  conditionnel 2) sont marquées du niveau de leur leçon-mère (B1/B2) pour orienter sans
  verrouiller (même philosophie que le placement §6.3).
- **Volume et stockage :** 8 fiches × ~2,5 Ko + 20 verbes irréguliers (~1,5 Ko) + 90 questions
  d'exercices (~18 Ko) ≈ **40 Ko de texte**, zéro audio nouveau (les exemples réutilisent les
  répliques déjà générées §8.2 ou le TTS). Impact installation : négligable (< 1 % de
  l'enveloppe actuelle). Code : page conjugueur ~200 lignes + générateur de quiz ~80 lignes,
  formats existants partout.

### 9.5 Volontairement exclu de cette priorité

- **Conjugueur complet « tous les temps × tous les verbes »** (style Bescherelle) : l'usine à
  gaz opposée au produit léger ; la V1 couvre 8 temps et 23 verbes modèles, point.
- **Temps rares et voix passive** : repoussés jusqu'à demande réelle des utilisateurs (données
  d'usage V2).
- **Exercices de dictée de conjugaison** : correction trop tolérante à implémenter offline,
  le QCM + transformation couvrent le même besoin (même exclusion que §6.6).
- **Flashcards de conjugaison séparées du SRS** : les cartes `conj:` vivent dans la file
  existante, pas dans un système parallèle.

---

## 10. PRIORITÉ 10 — Histoires courtes : l'immersion narrative ancrée dans l'Afrique réelle

**Positionnement.** Les apps occidentales enseignent avec des textes sur « la famille Johnson de
Seattle » ou des fables gréco-latines. Mboka Talk raconte **des histoires qui se passent là où
vit l'utilisateur** : le marché d'Adjamé, la station de transport de Bamako, la boutique de
quartier de Kinshasa. La narration est le plus ancien vecteur pédagogique d'Afrique — le conte
sert depuis toujours à transmettre — et elle devient ici le lieu où le vocabulaire appris
rencontre le plaisir de lire. C'est aussi le format qui fait **travailler la compréhension
longue** (un paragraphe, pas une réplique), absente du reste de l'app (dialogues = échanges
courts).

### 10.1 Nature du contenu (original, culturellement ancré, calibré par niveau)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** 6 histoires au lancement
> (2 par niveau, `src/data/stories.ts`, ~20 Ko) : 4 originales (marché d'Adjamé, orage à
> Bamako, gérante de nuit, etc.) et 2 adaptations libres de contes traditionnels (le lièvre
> du Sahel, Anansi) — mention d'origine sur chaque fiche. Vocabulaire du corpus, structures
> alignées §5.2 (vérifié par test : pas de present perfect en A1, présent en B1), ancrage
> culturel (prénoms, FCFA, mobile money) verrouillé par test.



1. **Trois familles d'histoires :**
   - **Contes traditionnels adaptés** (domaine public, orature ouest-africaine : Anansi,
     l'hyène, le lièvre malin, la tortue) — réécrits en anglais simple, avec mention de
     l'origine (« Conte du Mali, adapté ») ;
   - **Scènes de vie quotidienne** : le premier jour d'apprentissage du métier, la commande
     qui arrive enfin, le coup de fil qui change une journée — miroirs des situations §1/§3 ;
   - **Anecdotes de métiers** : suites des leçons (le chauffeur et le client pressé, un an
     plus tard) — prolongent les personnages déjà connus de l'app.
2. **Écrites directement en anglais simple** (pas de traduction d'un texte français) : phrases
   courtes, vocabulaire du corpus, structures grammaticales **alignées sur la grammaire
   progressive §5.2** (A1 : présent simple + BE ; A2 : passé simple + futur ; B1 : present
   perfect + conditionnels). Un mot hors corpus par phrase au maximum, toujours dans le
   glossaire.
3. **Ancrage culturel fort :** prénoms réels (Aïcha, Kofi, Moussa, Chantal, Thierry, Ngozi),
   devises et prix cohérents (FCFA), mobile money, la traite du matin, la famille élargie,
   les expressions du coin en italique avec traduction. Aucune illustration occidentale
   déguisée.
4. **Originalité et droits (non négociable) :** toutes les histoires sont des **créations
   originales Mboka Talk** ou des **adaptations libres de contes traditionnels du domaine
   public** (orature, pas de version littéraire protégée — on ne reprend ni Birago Diop ni
   Amadou Hampâté Bâ tels quels, dont les recueils sont sous droit ; on adapte la trame
   orale traditionnelle). Chaque fiche porte la mention « original » ou « conte traditionnel,
   adaptation libre » — traçabilité totale, zéro risque juridique.

### 10.2 Format pédagogique (lecture → écoute → compréhension → révision)

1. **Texte segmenté en paragraphes** (4-6), chaque phrase jouable individuellement (bouton
   audio par paragraphe, voix africaine du pipeline §8.2 — même alternance A/B que les
   dialogues quand il y a du dialogue rapporté) ;
2. **Mots difficiles surlignés** (pointillé sous le mot) : un appui affiche la traduction FR
   en surcouche (tooltip/popup, zéro navigation) et propose « ajouter à ma révision » → carte
   SRS `story:<id>:kw:` (§5.5) ;
3. **Traduction complète FR** masquée par défaut (même philosophie que la transcription §6.1 :
   l'anglais d'abord), révélable paragraphe par paragraphe ;
4. **Questions de compréhension** : 3-4 QCM (conformément au format existant) + 1-2
   vrai/faux ; feedback avec explication après chaque réponse ;
5. **Bilan :** +12 XP (une seule fois par histoire), carte SRS « story: » d'ancrage, et le
   vocabulaire glossaire ajoutable mot à mot.

**Fiche d'histoire (l'unité de contenu) :** id, titre EN/FR, origine (original / conte
adapté + pays), niveau (a1/a2/b1), 4-6 paragraphes EN (+ FR), glossaire (5-8 mots), 4-5
questions, keywords révisables. ~2,5 Ko par histoire en texte.

### 10.3 Volume et rythme (le MVP n'écrit pas une bibliothèque)

> ✅ **État d'avancement (septembre 2026) : implémenté.** 6 histoires de 4-6 paragraphes
> (63-250 mots selon le niveau — les tests imposent ≥ 60 mots en A1, ≥ 120 en A2/B1), 2-5 min
> de lecture. Rythme de production maintenu à 2 histoires/mois.



- **Lancement : 6 histoires (2 par niveau a1/a2/b1)** — une par quinzaine dans chaque niveau,
  de quoi tenir 3 mois sans produire un mot de plus ;
- **Rythme de production : 2 histoires/mois** (une traditionnelle, une de vie quotidienne) —
  compatible avec la production communautaire, ~5 Ko de texte/mois, zéro contrainte ;
- **Format court : 2-5 min de lecture** (120-300 mots selon le niveau), consommable en une
  session, hors-ligne après la première ouverture ;
- **Refusé :** un bibliothèque de 50 histoires d'un coup (inutile avant les données d'usage),
  des romans feuilleton, des histoires longues qui découragent.

### 10.4 Stockage et audio (chiffrage)

> ✅ **État d'avancement (septembre 2026) : implémenté.** 34 MP3 (2,13 Mo, voix africaine
> en-NG-EzinneNeural, un par paragraphe) générés par la 3e sortie du pipeline `npm run audio`
> (`root: 'stories'`, manifest `audio/stories/manifest.json`), mis en cache à la première écoute
> dans le build complet, jamais mis en cache dans le build lite (TTS). Total audio app : 6,7 Mo,
> dont seulement ce qui a été écouté occupe le stockage.



| Poste | V1 (6 histoires) | Par histoire ajoutée |
| ----- | ---------------- | -------------------- |
| Texte (EN+FR+questions+glossaire) | ~15 Ko | ~2,5 Ko |
| Audio (MP3 24 kHz voix africaines, ~180 mots/histoire à -10 %) | ~1,1 Mo (6 × ~185 Ko) | ~185 Ko |
| Code (pages + lecteur + générateur) | ~15 Ko | 0 |

**Impact installation :** +0,6 % sur l'enveloppe actuelle (4,6 Mo complet), l'audio des
histoires entre dans le précache PWA (3e sortie du pipeline `npm run audio`, globPatterns
étendus) et dans le build lite (exclu, lecture TTS — §8.3). Aucun nouveau coût serveur.

### 10.5 Articulation avec la progression générale

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** Onglet « Histoires »
> (6e onglet, i18n fr/ln), déblocage doux 5/10/20 leçons (1re histoire A1 ouverte d'emblée,
> placement §6.3 équivalent), lecteur paragraphe par paragraphe avec audio, mots du
> glossaire surlignés cliquables (popup FR + ajout à la révision), traduction révélable,
> QCM de compréhension, +12 XP et carte SRS `story:` (préfixe ajouté, type expression).
> Tests : `src/lib/stories.test.ts` (12 tests).



- **Onglet dédié « Histoires »** (6e onglet de la navigation basse, entre Grammaire et Packs) :
  un contenu différent par nature (lire, pas répéter) justifie un accès direct permanent ;
- **Déblocage progressif et doux :** la 1re histoire A1 est ouverte **dès le départ**
  (l'immersion narrative n'attend pas) ; la 2e A1 s'ouvre après 5 leçons terminées, les A2
  après 10 leçons ou le placement A2/B1 (§6.3), les B1 après 20 leçons ou le placement B1 —
  orienter sans verrouiller (même philosophie que §6.3 : un lien « ouvrir quand même » reste
  visible pour les curieux) ;
- **Liaisons croisées :** chaque histoire cite les leçons qui préparent son vocabulaire
  (renvoi vers les packs), les histoires « métiers » prolongent les modules §1 ;
- **SRS :** carte d'ancrage `story:<id>` + mots-clés `story:<id>:kw:` dans la file unique
  existante — le vocabulaire des histoires suit la même répétition espacée que tout le reste.

### 10.6 Volontairement exclu de cette priorité

- **Histoires audio longues (podcasts, 10 min+)** : hors format et hors poids (précache) ;
- **Questions ouvertes à rédaction libre** : correction offline impossible, le QCM + V/F
  couvre le besoin (même logique que §6.6) ;
- **Illustrations par histoire** : le poids et la production ne le justifient pas en V1 —
  l'audio et la typographie portent l'immersion ;
- **Bibliothèque tierce ou contenu sous droit** (recueils publiés, manuels scolaires) :
  exclus par principe (§10.1 point 4).

---

## 11. PRIORITÉ 11 — Apprendre par les chansons : la musique comme porte d'entrée

**Positionnement.** La musique est le média le plus consommé d'Afrique francophone : gospel au
culte, rap dans le taxi, RnB à la maison, chants populaires repris partout. C'est aussi le
conteneur d'anglais le plus motivant qui existe — une chanson apprend des expressions entières,
avec la prononciation, le rythme, et l'envie de réécouter. Le module **exploite la vidéo YouTube
des artistes** (lecture légale via le lecteur officiel, aucun fichier téléchargé), affiche les
**lignes clés synchronisées** sous la vidéo, permet de **ralentir** pour entendre, et transforme
chaque chanson en **leçons, QCM et révisions** sur son vocabulaire réel.

> ⚠️ **Exception assumée aux invariants produit.** Mboka Talk est 100 % hors-ligne (§0) ; **ce
> module ne l'est pas.** La vidéo exige une connexion — c'est le seul endroit de l'app où c'est le
> cas. Tout le reste du module (paroles, traduction, vocabulaire, QCM, cartes SRS) est embarqué et
> fonctionne hors-ligne ; seule la lecture vidéo appelle le réseau. Ce compromis est affiché à
> l'utilisateur, jamais caché, et le module est explicitement marqué « nécessite une connexion ».

### 11.1 Intégration vidéo YouTube (IFrame Player API + Data API v3)

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** Lecteur IFrame officiel
> (`src/lib/youtube.ts`, chargement unique de `https://www.youtube.com/iframe_api`), 6 chansons
> (`src/data/songs.ts`, 4 genres) dont les **ids YouTube officiels sont pré-remplis et vérifiés**
> (oEmbed, chaînes VEVO/artistes) — **la vidéo se lance sans clé API ni association manuelle**.
> La résolution à 3 niveaux reste disponible pour les chansons futures (recherche Data API v3 →
> association manuelle), avec cache local. Paroles clés synchronisées, réglage de vitesse,
> QCM et cartes SRS `song:`. Test : `src/lib/songs.test.ts`.

**1. Lecture — YouTube IFrame Player API (gratuite, officielle, légale).** Le lecteur est injecté
par `https://www.youtube.com/iframe_api`, qui expose `window.YT.Player`. On crée une `<div>` hôte
et un `new YT.Player(div, { videoId, playerVars, events })` ; l'API donne `playVideo()`,
`pauseVideo()`, `seekTo(seconds)`, `setPlaybackRate(rate)` et `getCurrentTime()`. C'est le lecteur
mis à disposition par YouTube pour l'intégration : aucun téléchargement, aucun contournement de
publicité, **aucune paroles ni vidéo stockée dans l'app** (interdit par les conditions YouTube).
Contraintes réelles du lecteur : certaines vidéos désactivent la lecture intégrée (droits du
propriétaire) → état d'erreur géré et bascule vers l'association manuelle ; le ralenti se limite
aux vitesses supportées (0,25/0,5/0,75/1/1,25/1,5/1,75/2) ; iOS/Android peuvent exiger un geste
utilisateur pour démarrer la lecture — le bouton « Lire » de l'app fait ce geste.

**2. Association automatique titre + artiste — YouTube Data API v3.** Chaque chanson porte une
requête `youtubeQuery` (« titre artiste »). L'app appelle
`GET https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=1&q=…` avec
un **id de vidéo** en retour, mis en cache localement (IndexedDB) pour ne plus jamais remettre la
requête. Données d'API : une clé restreinte à l'app (référent HTTP) via `VITE_YOUTUBE_API_KEY` ;
la recherche coûte **100 unités de quota** sur les 10 000/jour gratuits (≈100 recherches/jour) —
d'où le cache obligatoire : une association réussie est définitive côté appareil. La clé n'est
exigée que pour **chercher** ; une vidéo déjà associée se lit sans clé.

**3. Replier proprement quand rien n'est résolu (clé absente, quota, vidéo introuvable).**
L'utilisateur peut **coller une URL YouTube ou un id** : l'app l'extrait (`?v=…`, `youtu.be/…`,
id brut), le valide, le mémorise et l'utilise désormais hors-ligne (la vidéo reste, elle,
connectée). Sinon, un bouton ouvre la recherche YouTube dans un onglet externe. Aucun écran ne
reste bloqué : trois états clairs — « lecture », « chercher la vidéo », « vidéo indisponible ».

### 11.2 Paroles synchronisées (contenu local, léger) et droits

1. **Format : lignes horodatées.** Chaque chanson embarque des lignes `{ at: secondes, en, fr }`.
   Un minuteur interroge `getCurrentTime()` (~4 fois/seconde) et met en surbrillance la ligne
   active — défilement automatique comme un karaoké discret. **Un appui sur une ligne fait un
   `seekTo`** : on peut revenir sur une phrase à volonté.
2. **Traduction française ligne par ligne**, masquée par défaut (même philosophie que les
   transcriptions §6.1 et les histoires §10.2 : l'anglais d'abord).
3. **Droits — non négociable (cohérent §10.1 point 4).** L'app **ne distribue jamais de paroles
   intégrales ni de vidéo** : elle embarque seulement des **citations courtes** (les lignes clés
   pédagogiques), attribuées (titre + artiste + mention « extrait, usage pédagogique »), avec lien
   vers la vidéo officielle. La V2 vise des **licences ou partenariats artistes** pour enrichir les
   paroles ; en attendant, le contenu local reste de la citation, pas de la reproduction.
4. **Poids :** ~1 Ko par chanson en texte — l'ajout au build est négligeable (aucun média extrait).
5. **Horodatages estimés, recalage hors-ligne (octobre 2026).** Les `at` embarqués sont des
   estimations (le script `scripts/extract-song-times.mjs` permet de les vérifier via les
   sous-titres officiels, mais YouTube bloque les IP de dev par anti-bot : 429/captcha — à
   relancer depuis un réseau « propre »). Dans l'app, **l'icône chrono du bloc « Lignes clés »
   ouvre le recalage** : la vidéo tourne et, quand une ligne commence, l'utilisateur appuie sur
   « maintenant » — l'override est mémorisé hors-ligne (`progress.songLineAt[songId][ligne]`,
   IndexedDB) et surcharge l'estimation ; « Réinitialiser » revient aux valeurs d'origine. Le
   défilement suit toujours l'ordre chronologique (`resolveLines`, lib pure testée).

### 11.3 Réglage de la vitesse de lecture (ralentir pour comprendre)

Boutons **1× / 0,75× / 0,5×** à côté du lecteur, appliqués par `setPlaybackRate`. Ralentir est
l'outil n°1 pour dissocier les mots dans un flux rapide (rap, afrobeats). La vitesse choisie est
**mémorisée dans les réglages** (`settings.songSpeed`, IndexedDB) et rappelée d'une chanson à
l'autre comme d'une session à l'autre — avec repli sûr sur 1× (`normalizeSongSpeed`) si la valeur
stockée est invalide. Aucun nouveau moteur — c'est une commande du lecteur officiel.

### 11.4 Leçons, QCM et quiz issus de la chanson

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** QCM de compréhension (3-5
> questions) + **2 transformations par chanson** corrigées localement par la normalisation
> `checkTransform` (§6.2, réutilisée telle quelle), entrelacées 2 QCM / 1 transformation ;
> expressions surlignées → carte SRS `song:<id>:kw:` ; bilan +12 XP et carte d'ancrage
> `song:<id>` (type `expression`). **Un échec au quiz (re)met la carte d'ancrage dans la
> révision** (`reinforceSong`, miroir du conjugueur §9.3 — octobre 2026). Tests :
> `src/lib/songs.test.ts` (dont transformations) et `src/lib/store.test.ts` (renforcement).

Après l'écoute (ou à tout moment via « Continuer »), la chanson se **travaille** :

1. **QCM de compréhension** (3-5 questions) sur ce qui est *dit* dans les lignes clés (sens,
   situation, ton) — même rendu que le QCM d'écoute (§6.1) et d'histoire (§10.2) ;
2. **Vocabulaire** : les expressions des lignes sont surlignées dans le texte, cliquables →
   traduction FR + « ajouter à ma révision » → carte SRS `song:<id>:kw:` ;
3. **Transformation / usage** : 2 questions par chanson réutilisant le corrigé local normalisé
   (§6.2, `checkTransform`) pour remettre l'expression entendue en contexte utile (« It means no
   worries. » → « What does it mean? ») ;
4. **Bilan** : +12 XP (une seule fois), carte d'ancrage SRS `song:<id>` (type `expression`) dans
   la file unique — le vocabulaire chanté suit la même répétition espacée que tout le reste ;
5. **Échec = renforcement (octobre 2026)** : un QCM ou une transformation raté (re)met la carte
   d'ancrage `song:<id>` dans la file — créée si absente, sinon repassée en boîte 0
   (`applyReview('fail')`, lapses +1) — exactement comme le conjugueur renforce `conj:` (§9.3).
   Une seule fois par session de quiz, sans XP (un échec ne rapporte rien).

### 11.5 Volume, stockage et chiffrage

> ✅ **État d'avancement (septembre 2026) : implémenté.** 6 chansons de lancement (gospel ×2,
> rap, RnB, chants populaires ×2), ~3 lignes clés horodatées + glossaire + 3-5 questions chacune.
> Zéro média embarqué (vidéo = flux YouTube, jamais stockée) ; aucun impact sur le poids du build.

| Poste | V1 (6 chansons) | Par chanson ajoutée |
| ----- | --------------- | ------------------- |
| Texte (lignes EN/FR + glossaire + questions) | ~10-15 Ko | ~1,5-2,5 Ko |
| Vidéo / audio | 0 (flux YouTube) | 0 |
| Code (page + lecteur + résolveur d'id) | ~13 Ko | 0 |

**Impact installation :** ~0 % de média ; le texte entre dans le bundle JS existant. **Impact
données mobiles :** c'est le seul module qui consomme du forfait (streaming) — il est donc
officiellement « optionnel et connecté », proposé mais jamais imposé, et il n'est **jamais** dans le
mode data saver (§8.3) par défaut.

### 11.6 Articulation avec la progression

> ✅ **État d'avancement (septembre 2026) : implémenté dans l'app.** Entrée depuis l'accueil
> (« Apprendre par les chansons »), routes `/songs` et `/songs/:id`, aucun verrou (la musique est
> un plaisir d'accès, pas une récompense), tri par genre et par niveau. i18n fr/ln, carte SRS
> `song:` (préfixe ajouté à §5.5), test `src/lib/songs.test.ts`.

- **Point d'entrée depuis l'accueil**, pas un 7e onglet : la barre basse saturera (6 onglets déjà),
  et la musique se découvre, elle ne se parcourt pas chaque jour. Une carte dédiée sur l'accueil
  mène à `/songs` (même logique que l'écoute §6, l'écrit §6, les sons §2) ;
- **Pas de déblocage dur :** toutes les chansons sont accessibles dès le départ (la musique
  motive plus qu'un verrou ne retient) ; les plus complexes (rap dense) sont seulement marquées de
  leur niveau pour orienter ;
- **Liaisons croisées :** chaque chanson cite les leçons qui préparent son vocabulaire
  (`relatedLessons`), et les chansons par genre renvoient aux modules correspondants ;
- **SRS :** carte `song:<id>` + mots `song:<id>:kw:` dans la file unique existante — aucune
  mécanique nouvelle, le vocabulaire chanté entre dans la répétition espacée comme le reste ;
- **Hors-ligne partiel affiché :** chaque fiche indique clairement « vidéo = connexion requise »,
  et les parties texte/quiz/SRS restent consultables sans réseau.

### 11.7 Volontairement exclu de cette priorité

- **Téléchargement des vidéos ou des audios YouTube** : interdit par les conditions d'utilisation
  et contraire au modèle légal du module ; la vidéo est toujours un flux ;
- **Paroles intégrales sous droit** : seul le principe de **citation courte** est retenu en V1
  (V2 : licences ou partenariats artistes) — on ne reproduit pas un texte protégé (§10.1 point 4) ;
- **Identification automatique des paroles (ASR) ou synchronisation automatique** : coût, qualité
  incertaine et enjeux de droits — les lignes clés sont rédigées à la main, courtes par principe ;
- **Comptes YouTube / OAuth / playlist « à regarder plus tard »** : un utilisateur, un appareil,
  aucune connexion de compte (cohérent §0 et §7) ; la clé Data API reste une clé de build, jamais un
  identifiant utilisateur ;
- **Mode karaoké chanté / micro** : hors périmètre, la correction par micro est déjà écartée (§2.6).

---

## 12. Comptes & paiement (Firebase Auth, passerelle SasPay)

> ✅ **État d'avancement (octobre 2026) : implémenté côté app.** Connexion/inscription
> (e-mail + mot de passe, code SMS), profil, historique d'achat, restauration des entitlements,
> codes d'accès et routes protégées. **Firebase est optionnel** : sans variables d'env, l'app
> retombe sur des comptes locaux de démonstration — l'esprit « 100 % hors-ligne » est préservé.
> **SasPay est branché via un contrat serveur** : sans service configuré, le checkout passe en
> simulation (aucun débit). Tests : `auth.test.ts`, `payments.test.ts`, `accessCodes.test.ts`,
> `store.test.ts` (§12).

### 12.1 Comptes (Firebase Authentication, facultatif)

- **Deux modes automatiques.** Si `VITE_FIREBASE_*` est renseigné → vrais comptes Firebase
  (e-mail/mot de passe + téléphone OTP), session persistée localement (l'app reste utilisable
  hors-ligne une fois connectée). Sinon → **comptes locaux de démonstration** stockés sur
  l'appareil (IndexedDB), mot de passe haché en SHA-256 salé ; rien ne quitte le téléphone.
- **Chargement paresseux.** Le SDK Firebase n'est importé qu'au premier usage d'un compte
  (`import()` dynamique) : il vit dans un chunk séparé et **ne pèse pas** sur le démarrage des
  utilisateurs anonymes — conforme à l'exigence offline-first et basse consommation (§8.3).
- **Pas d'inscription obligatoire.** Apprendre reste possible sans compte ; le compte sert à
  **retrouver ses achats** sur un autre appareil (§12.3).
- **Messages d'erreur** toujours en français, jamais un code brut (`authErrorMessage`).

### 12.2 Encaissement (SasPay) — contrat serveur obligatoire

- **Un seul abonnement, tous les packs (octobre 2026).** L'achat pack par pack est abandonné :
  un **abonnement unique de 1 799,99 FCFA par mois** ouvre le tronc commun et les 7 modules
  métiers (`src/lib/subscription.ts`). Le montant affiché côté client ne sert qu'à l'affichage —
  le service reprend sa **table de prix serveur**. L'expiration est relue **hors-ligne**
  (`subscription`, IndexedDB) : aucune vérification réseau à l'ouverture ; la durée d'un mois est
  de 30 jours et un renouvellement prolonge depuis l'échéance en cours (le mois non consommé n'est
  pas perdu).
- **Pourquoi un service.** La clé secrète SasPay (`sk_...`) donne un accès complet au compte
  marchand : elle **ne peut pas** vivre dans le navigateur. L'app ne parle donc jamais à
  `api.saspay.me` directement, mais à **notre** petit service (`VITE_PAYMENTS_API_URL`) qui crée
  la session de checkout, vérifie le paiement et reçoit les webhooks. Contrat et exemple de
  déploiement : `server/README.md`.
- **Deux voies SasPay.** *Checkout hébergé* (`POST /checkout-sessions/` → `checkout_url`, l'app
  y redirige l'utilisateur) et *softpay* (push USSD direct). `checkout_url` peut être vide en
  push : ne jamais le supposer présent.
- **Vérification, jamais un délai.** On ne considère un paiement réussi qu'après
  `GET /payments/{id}/verify/` (via notre service) ou le webhook `transaction.success` — celui-ci
  exige la vérification de l'âge (< 5 min) **et** de la signature HMAC-SHA256, en temps constant.
- **Idempotence.** Une `Idempotency-Key` unique par intention de paiement : un retry réseau ne
  crée pas un second débit.
- **Montants serveur.** Le service recalcule le prix à partir du `packId` (table de prix
  serveur) : le client ne dicte jamais le montant.
- **Mode simulation.** Sans service configuré, aucun débit ; l'UI et les entitlements restent
  testables (démo, CI). L'écran le dit explicitement.

### 12.3 Abonnements & reçus (entitlements locaux)

- Chaque encaissement confirmé écrit un **reçu local** (`purchases`, IndexedDB) : id de
  transaction, plan, montant, devise (XOF), intervalle, statut, réseau, dates. Un paiement
  confirmé **(ré)active ou prolonge l'abonnement** ; un code d'accès, lui, débloque son pack
  sans toucher à l'abonnement.
- Les reçus sont des **entitlements restaurables** : `restoreEntitlements()` relance l'abonnement
  depuis le dernier reçu encore valable (moins de 30 jours) et rejoue les codes d'accès — utile
  après reconnexion ou changement d'appareil. Idempotent.
- **La réinitialisation de progression ne supprime ni le compte, ni l'abonnement, ni les achats** :
  on efface l'apprentissage, jamais ce qui a été payé.
- **Résiliation** : `cancelSubscription()` coupe l'accès à la fin du mois sans remboursement ;
  les reçus sont conservés pour une réactivation.

### 12.4 Routes protégées

- **Abonner et gérer l'abonnement exigent un compte** : le bouton d'abonnement d'un pack payant
  renvoie vers l'écran de connexion (avec retour automatique). La page `/profile` est protégée.
- **Le contenu reste ouvert** : les leçons d'essai, le tronc gratuit, les sons, les histoires —
  aucune barrière sur l'apprentissage.

### 12.5 Codes d'accès

- Un code (`MBOKA-VOYAGE-2026`…) débloque un pack **sans paiement** : canal partenariats
  (école, ONG, entreprise, concours) et secours si la confirmation de paiement ne revient pas.
- Saisie tolérante (casse, tirets, points), résolution pure (`resolveAccessCode`), et un reçu
  `via: 'access-code'` conservé pour l'historique.
- **V2** : codes émis et vérifiés côté serveur (usage unique, rattachés à une transaction).

### 12.6 Ce qu'on n'a PAS fait (et pourquoi)

- **Clé secrète dans le client** : jamais — c'est la règle non négociable de SasPay.
- **Comptes obligatoires** : non — l'app doit rester utilisable anonyme, hors-ligne.
- **Déploiement du service de paiement** : hors de cette itération (contrat + simulation livrés ;
  voir `server/README.md` pour la mise en route).

---

## Annexe A — Modèle économique proposé (simulation)

| Offre                                                                | Prix FCFA            | Notes                                                           |
| -------------------------------------------------------------------- | -------------------- | --------------------------------------------------------------- |
| Leçon isolée / 1re leçon d'un module                                 | Gratuit              | Vitrine et test                                                 |
| Pack « Premiers pas » (12 leçons — tronc commun, fiche §3)           | Gratuit              | Acquisition                                                     |
| **Abonnement mensuel (tous les packs)**                              | **1 799,99 / mois**  | **Modèle retenu en V1 (fiche §12.2) — remplace l'achat pack**   |
| Module « Sons difficiles » (9 sons)                                  | **Gratuit**          | Acquisition & différenciation vs Elsa Speak (zéro coût serveur) |
| Version entreprises (hôtel, société de gardiennage, centre d'appels) | Sur devis            | Licence pour former les équipes                                 |

Paiement : mobile money local (Orange Money, MTN MoMo, Wave, Moov, Airtel Money…), sans carte
bancaire, via **SasPay** (fiche §12.2). Hors zone FCFA, prix convertis en monnaie locale
(RDC : USD/CDF, etc.).

## Annexe B — Principes de localisation panafricaine (actions)

1. **Ne plus ancrer les exemples sur un seul pays.** Passer en revue le contenu V1 existant
   (Brazzaville/Pointe-Noire omniprésents) et le neutraliser ou le diversifier (Abidjan, Dakar,
   Douala, Kinshasa, Cotonou, Bamako, Lomé…).
2. **Devises :** FCFA par défaut ; afficher l'équivalent local hors zone FCFA (RDC, Guinée,
   Madagascar, Comores) au moment du paiement.
3. **Mobile money :** proposer les opérateurs réellement actifs dans le pays de l'utilisateur.
4. **Audio :** voix anglophones africaines (Nigeria, Ghana, Kenya, Afrique du Sud) — c'est l'accent
   que les apprenants rencontreront le plus, au-delà des clients américains/britanniques.
5. **Pays pilotes :** commencer la validation par 2-3 marchés (ex. Côte d'Ivoire, Sénégal,
   Cameroun) avant généralisation.
