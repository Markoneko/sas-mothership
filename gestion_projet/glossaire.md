# Glossaire SAS//

Les mots du projet, leur sens, et leur nom dans le code. En cas de doute, c'est ce fichier qui fait foi.
Ajoute une ligne dès qu'un nouveau terme apparaît dans une discussion ou une spec.

## Jeu

| Terme | Définition | Dans le code |
| --- | --- | --- |
| PJ | Personnage joueur, incarné par un membre du groupe | `Character` |
| MJ | Meneur de jeu ; a une vue sur tout l'équipage | `gm` |
| Warden | synonyme dans ce jeu de Meneur de jeu ; a une vue sur tout l'équipage | `gm` |
| Équipage | Groupe de PJ qui jouent ensemble sur un tableau Miro (un seul par tableau) ; peut devenir partie, scénario puis campagne. Créé par le Warden ; on y embarque un PJ en le choisissant dans la liste des équipages actifs. Il ne meurt pas, il **disparaît** : ses PJ vivants redeviennent libres | `equipage` (`equipages/{id}`) |
| Joueur | La personne qui joue ; se crée une fois (nom, initiales) et possède ses PJ | `joueur` (`joueurs/{id}`) |
| Badge | Lien personnel du joueur (`mobile.html?j=…`) qui ouvre tous ses PJ, sur n'importe quel appareil | `badge` |
| PJ libre / embarqué | Un PJ sans équipage est libre ; il embarque dans un équipage avec son code, et peut le quitter | `equipage` vide ou non |
| Bandeau | Le haut de chaque écran : `SAS// Nom du PJ // Équipage ▾`, même forme partout ; un clic ouvre son menu | `Bandeau` |
| Code d'équipage | (Abandonné le 7 déc. 2026) 6 lettres pour rejoindre un équipage, remplacées par la liste des équipages actifs | — |
| Initiales du joueur | 1 à 3 lettres affichées « M.P. » après le nom du PJ dans la liste des membres | `joueur` |
| Partie | Une séance de jeu d'un équipage (l'équipage est le point d'entrée : partie → scénario → campagne). Les anciennes « parties de test » ont disparu | — |
| Fiche | Toutes les données d'un PJ : stats, sauvegardes, PV, blessures, stress | `Character` |
| Stats | Force, Vitesse, Intellect, Combat | `stats` (`force`, `vitesse`, `intellect`, `combat`) |
| Sauvegardes | Santé mentale, Peur, Corps | `saves` (`mental`, `peur`, `corps`) |
| PV | Points de vie | `hp`, `hpMax` |
| Blessures | Compteur de blessures du PJ | `wounds`, `woundsMax` |
| Stress | Jauge de 2 à 20 qui monte sur les échecs | `stress` |
| Jetd100 | Un d100 contre une stat ou une sauvegarde ; réussite si le dé est strictement sous la cible | `evalRoll` |
| Jetd20 | Un d20 contre le stress (jet de panique) ; réussite si le dé est strictement au-dessus du stress, panique s'il est inférieur ou égal | `isPanic` |
| Cible | Valeur de la stat ou sauvegarde, plus le bonus de compétence | `target` |
| Critique | Un double au d100 (00, 11, 22…) : réussite critique ou échec critique | `crit` |
| Avantage [+] / Désavantage [–] | On lance deux d100 et on garde le meilleur / le pire | `RollMode` |
| Jet de panique | d20 ; panique si le résultat est inférieur ou égal au stress | `isPanic` |
| Classe | Marine, Androïde, Scientifique ou Teamster ; donne des modificateurs et une réponse au trauma | `classe` |
| Réponse au trauma | Effet propre à chaque classe, lié au stress et à la panique (livre, création étape 6) | `traumaResponse` |
| High Score | Nombre de séances survécues par le PJ | `highScore` |
| Historique des jets | Les 10 derniers jets d'un PJ, avec leur heure | `jets` |
| Mot de sécurité | Mot choisi par le joueur pour son PJ ; le taper dans « WHAT IS THE SAFE WORD? » sort le PJ de la panique | `motSecurite` |
| Stress minimum | Plancher du stress, 2 au départ, augmenté par certains effets de panique | `stressMin` |
| Condition | Séquelle durable donnée par la table de panique, jusqu'à ce qu'elle soit soignée | `conditions` |
| Table de panique | Les 20 effets de panique, à recopier depuis le livre (usage privé) | `panicTable` |

## Miro

| Terme | Définition | Dans le code |
| --- | --- | --- |
| Tableau | Le board Miro où se joue la partie | `board` |
| Pion | La représentation d'un PJ sur le tableau par son portrait ; le sélectionner l'affiche dans le Comlink | `pion` (`src/miro/pions.ts`) |
| Comlink | Le panneau SAS// ouvert dans Miro : fiche, portrait vert, jets | `panel` (`app/panel.html`) |
| ZONE DE JEU | Frame du tableau où chaque jet est posté, visible de toute la table | `playZone` |
| SAS | L'app Miro de jeu, installée sur la team du groupe, branchée sur la version publiée | — |
| SAS-dev | L'app Miro de test, branchée sur `/dev/`, pour essayer une version avant de la publier | — |

## Téléphone

| Terme | Définition | Dans le code |
| --- | --- | --- |
| Fiche téléphone | La fiche d'un PJ ouverte sur le téléphone du joueur via un lien privé | `mobile` (`app/mobile.html`) |
| Lien privé | Adresse de la fiche téléphone d'un PJ (`mobile.html?pj=…`), valable même si le PJ change d'équipage, aussi affichée en QR code dans le Comlink ; qui l'a peut modifier ce PJ | `lienTelephone` |
| Signal perdu | Message affiché quand un lien privé ne mène à aucun personnage | — |
| Mode Comlink | Fiche synchronisée : ce qui change sur le téléphone se voit dans Miro, et inversement ; les jets peuvent apparaître dans la ZONE DE JEU (option) | `mode: 'comlink'` |
| Mode Hors réseau | Bouton « Off grid » : la fiche vit seule sur le téléphone, sans connexion, pour jouer autour d'une table | `mode: 'offgrid'` |

## Visuels

| Terme | Définition | Dans le code |
| --- | --- | --- |
| Planche | Image source contenant plusieurs visages en grille (cible 6×6) | — |
| Sources des portraits | Portraits livrés, nommés `classe-genre-numéro-état.jpg` | `assets/portraits/src/` |
| Portrait | Un visage extrait d'une planche, au style comlink vert/noir, 128×197 px | `portraitId` |
| Cadre | Bord de 1 px de chaque côté du portrait : 130×199 px au total | `.comlink` |
| Visage | Un personnage dessiné, identifié par `classe-genre-numéro` (ex. `sc-f-01`), avec ses trois états | `Visage` |
| État du portrait | Normal, Action (= « équipé ») ou Panique : l'image affichée selon la situation du PJ. Panique ne s'affiche qu'après un jet de panique raté | `Etat` |
| Catalogue | Liste JSON des visages disponibles, générée à partir de `assets/portraits/src/` | `public/portraits/catalogue.json` |

## Projet

| Terme | Définition |
| --- | --- |
| V0 | Premier prototype Miro (nov. 2026), testé et fonctionnel ; gelé dans `versions/` et encore à la racine du repo |
| Spec | Description de ce que fait une fonction, dans `openspec/specs/` |
| Proposition (change) | Un changement décrit avant d'être codé, dans `openspec/changes/` ; validé par Marko avant implémentation |
| Backlog | L'inventaire numéroté des fonctionnalités, dans `gestion_projet/fonctionnalites.md` ; chaque ligne deviendra une proposition |
| Chantier | Un des grands blocs du projet : cœur de règles, Comlink Miro, pion, visuels, fiche téléphone |
