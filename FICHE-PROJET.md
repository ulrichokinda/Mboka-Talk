# Fiche projet — Mboka Talk 🇨🇬🗣️→🌍

**Version 1.4 · septembre 2026 · document maître** (la V1 livrée du code reste décrite dans `README.md` ; cette fiche fixe le cap produit et s'enrichit à chaque priorité validée).

> **Comment lire cette fiche :** chaque décision priorisée s'ajoute comme section numérotée.
> La **Priorité 1** (contenu par métier, panafricain) est documentée en section 1, la
> **Priorité 2** (module « Sons difficiles », discrimination phonétique sans IA) en section 2,
> la **Priorité 3** (cadrage du contenu MVP, « tronc commun ») en section 3.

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
> préenregistrés (1,9 Mo, précachés hors-ligne), quiz de discrimination, shadowing, lié aux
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

**Hors-ligne :** les fichiers et le manifest sont **précachés par le service worker**
(vite-plugin-pwa, `globPatterns` inclut `audio/sounds/**/*.mp3`) : le module fonctionne sans
connexion après la première ouverture. Repli élégant : si un fichier manque, l'app joue la
synthèse vocale du téléphone.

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
  et les messages courts d'abord).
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

## Annexe A — Modèle économique proposé (simulation)

| Offre                                                                | Prix FCFA (simulation) | Notes                                                           |
| -------------------------------------------------------------------- | ---------------------- | --------------------------------------------------------------- |
| Leçon isolée / 1re leçon d'un module                                 | Gratuit                | Vitrine et test                                                 |
| Pack « Premiers pas » (12 leçons — tronc commun, fiche §3)           | Gratuit                | Acquisition                                                     |
| Pack « Voyage & Entretien » (existant)                               | 1 500                  | Payant                                                          |
| Pack module métier (4-6 leçons)                                      | 2 000 à 2 500          | Pilier de la V2                                                 |
| Lot « Tous les modules métiers »                                     | ~10 000                | Offre spéciale                                                  |
| Module « Sons difficiles » (9 sons)                                  | **Gratuit**            | Acquisition & différenciation vs Elsa Speak (zéro coût serveur) |
| Version entreprises (hôtel, société de gardiennage, centre d'appels) | Sur devis              | Licence pour former les équipes                                 |

Paiement final prévu : mobile money local (Orange Money, MTN MoMo, Wave, Moov, Airtel Money…),
sans carte bancaire. Hors zone FCFA, prix convertis en monnaie locale (RDC : USD/CDF, etc.).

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
