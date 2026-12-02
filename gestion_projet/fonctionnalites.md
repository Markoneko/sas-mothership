# Inventaire des fonctionnalités SAS//

Le backlog du projet : chaque ligne deviendra plus tard une proposition OpenSpec (`openspec/changes/`).
Bonne taille d'une proposition : une chose testable en une séance. Le contexte de chaque ligne est dans `cadrage.md`.

**À relire par Marko** : la colonne *Priorité* est pré-remplie d'après tes (1), (2), (3) du cadrage. Corrige-la avec `Indispensable`, `Ensuite`, `Plus tard` ou `Jamais`, et ajoute des lignes en bas pour ce qui manque.
**Relu**

État : ✅ fait dans la nouvelle version · ♻️ existe dans la V0, à reprendre · 🆕 nouveau

## Socle : règles du jeu

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 1 | Règles extraites du Player's Survival Guide et testées dans `src/core` (jets, critiques, stress, panique, table de panique, grande famille d'équipement avec les stats pa) | ♻️ | Indispensable |
| 2 | Jets d100 fluides : stats et sauvegardes, avantage/désavantage, bonus de compétence, critiques | ♻️ | Indispensable (1) |
| 3 | Stress et panique : +1 stress sur échec, jet d20, effet tiré dans la table | ♻️ | Indispensable |
| 4 | Compétences sur la fiche, bonus appliqué tout seul | 🆕 | Ensuite |

## Fiche personnage (téléphone et Comlink)

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 5 | Fiche complète saisie à la main : 4 stats, 3 sauvegardes, PV, blessures, stress, équipement | ♻️ | Indispensable (1) |
| 6 | Création de personnage guidée : classe, modificateurs, compétences, équipement automatic, équipement supplémentaire | 🆕 | Ensuite (2) |
| 7 | Création de personnage automatique (tirage aléatoire) | ♻️ | Plus tard (3) |
| 8 | Visuel du personnage : normal ou équipé | 🆕 | Indispensable (1) |
| 9 | Voir son matériel | 🆕 | Indispensable (1) |
| 10 | Utiliser son matériel, en particulier les armes (jet d'attaque, dégâts) | 🆕 | Indispensable (1) |
| 11 | Choisir son portrait dans le catalogue | 🆕 | |
| 12 | Retirer le personnage du catalogue disponible une fois choisi | 🆕 | |
| 13 | Prévoir une inscription au Hall au fame quand le personnage meurt. Le joueur peut alors laisser un message "Famus last word" qui reste dans la base + conditions de la mort.  | 🆕 | |

## Téléphone

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 12 | Lien privé, QR code, synchronisation avec Miro (mode Comlink) | ✅ | |
| 13 | Mode TTRPG : la fiche téléphone sert seule, sans Miro, pour jouer autour d'une table | 🆕 | |
| 14 | Mode Hors réseau : création et jets sans connexion | 🆕 | Plus tard (2) |

## Comlink et tableau Miro

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 15 | Choix du PJ, portrait vert, 3 états | ✅ | |
| 16 | Historique des jets dans chaque Comlink (jets des joueurs et jets partagés par le Warden)  Possibilité de supprimer l'historique et d'archiver des moments clefs, le joueur peut alors un memo pour préciser les conditions du jet. | ♻️ | |
| 17 | Option ZONE DE JEU : historique des jets visible sur le tableau | ♻️ | |
| 18 | Pion : glisser le portrait depuis le Comlink pour le poser sur le tableau | 🆕 | |
| 19 | Pion : PV et stress affichés dessus, effet de couleur rouge quand il panique | 🆕 | |
| 20 | Portrait panique montré seulement quand le PJ panique vraiment (jet de panique raté) | 🆕 | |
| 21 | Messages via le Comlink : un joueur ou le Warden écrit à un joueur ou à un petit groupe | 🆕 | |

## Warden

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 22 | Vue Warden : stress, PV et panique de tout l'équipage | 🆕 | |
| 23 | Jet de panique déclenché à distance par le Warden | 🆕 | |
| 24 | PNJ et monstres réservés au Warden, rangés par scénario | 🆕 | |
| 25 | Jets du Warden pour ses PNJ et monstres, comme les joueurs | 🆕 | |
| 26 | Jets du Warden secrets ou partagés, au choix | 🆕 | |
| 27 | Prévoir un Comlink avec plusierus PNJs ou monstre affichabe pour le Warden, dans la limite de taille. Les fiches sont simplifiées cela devrait aider. | 🆕 | |

## Partie et groupe

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 27 | Créer une partie et ses PJ depuis le Comlink (aujourd'hui : partie de test) | 🆕 | |
| 28 | Ajouter un nouveau joueur en cours de partie | 🆕 | |
| 29 | Retirer la V0 quand tout est repris | 🆕 | |

## Plus tard (hors périmètre actuel)

| N° | Fonctionnalité | Priorité |
| --- | --- | --- |
| 30 | Cartes et plans de stations, créés sur demande ou depuis un scénario | Plus tard |
| 31 | Plans qui se révèlent quand les pions des joueurs se déplacent | Plus tard |
| 32 | Fiche du vaisseau, partagée par l'équipage | Plus tard |
| 33 | Application dédiée qui regroupe visio, tableau et Comlink | Très long terme |

## Ajouts de Marko

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 34 | | 🆕 | |
