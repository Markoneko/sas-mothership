# Inventaire des fonctionnalités SAS//

Le backlog du projet : chaque ligne deviendra plus tard une proposition OpenSpec (`openspec/changes/`).
Bonne taille d'une proposition : une chose testable en une séance. Le contexte de chaque ligne est dans `cadrage.md`.

**Relu par Marko le 2 déc. 2026.** Priorités : `Indispensable`, `Ensuite`, `Plus tard` ou `Jamais`.

**Numéros** : ils servent d'identifiant et ne changent plus. Une nouvelle ligne prend le prochain numéro libre, même si tu l'insères au milieu d'un bloc. Prochain numéro libre : 59.

État : ✅ fait dans la nouvelle version · ♻️ existe dans la V0, à reprendre · 🆕 nouveau

## Socle : règles du jeu

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 1 | Règles extraites du Player's Survival Guide et testées dans `src/core` (jets, critiques, stress, panique, table de panique) | ♻️ | Indispensable |
| 2 | Jets d100 fluides : stats et sauvegardes, avantage/désavantage, bonus de compétence, critiques | ♻️ | Indispensable (1) |
| 3 | Stress et panique : +1 stress sur échec, jet d20, effet tiré dans la table | ♻️ | Indispensable |
| 4 | Compétences sur la fiche, bonus appliqué tout seul | 🆕 | Ensuite |
| 39 | Catalogue d'équipement tiré du livre : description courte, règle d'utilisation ; pour les armes : portée, dégâts, munitions (coups), blessure, spécial. Dans Matériel, choisir un objet de la liste standard pour pré-remplir (recette création, 13 déc.) | ✅ | Fait (14 déc., catalogue-equipement) |

## Fiche personnage (téléphone et Comlink)

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 5 | Fiche complète saisie à la main : 4 stats, 3 sauvegardes, PV, blessures, stress, équipement | ♻️ | Indispensable (1) |
| 6 | Création de personnage guidée : classe, modificateurs, compétences, équipement automatic, équipement supplémentaire, mot de sécurité (ancre le lien joueur-PJ) | 🆕 | Ensuite (2) |
| 7 | Création de personnage automatique (tirage aléatoire) | ♻️ | Plus tard (3) |
| 8 | Visuel du personnage : normal ou équipé (équipé = état Action du portrait) | 🆕 | Indispensable (1) |
| 9 | Voir son matériel | 🆕 | Indispensable (1) |
| 10 | Utiliser son matériel, en particulier les armes (jet d'attaque, dégâts) | 🆕 | Indispensable (1) |
| 11 | Choisir son portrait dans le catalogue | 🆕 | |
| 12 | Retirer le personnage du catalogue disponible une fois choisi | 🆕 | |
| 37 | Trinket et patch tirés à la création (livre p. 8-9) | 🆕 | Ensuite (2) |
| 38 | Trinket et patch dessinés sur le portrait du PJ | 🆕 | À voir |
| 13 | Prévoir une inscription au Hall au fame quand le personnage meurt. Le joueur peut alors laisser un message "Famus last word" qui reste dans la base + conditions de la mort.  | 🆕 | |

## Téléphone

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 14 | Lien privé, QR code, synchronisation avec Miro (mode Comlink) | ✅ | |
| 15 | Mode TTRPG : la fiche téléphone sert seule, sans Miro, pour jouer autour d'une table | 🆕 | |
| 16 | Mode Hors réseau : création et jets sans connexion | 🆕 | Plus tard (2) |

## Comlink et tableau Miro

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 17 | Choix du PJ, portrait vert, 3 états | ✅ | |
| 18 | Historique des jets dans chaque Comlink (jets des joueurs et jets partagés par le Warden)  Possibilité de supprimer l'historique et d'archiver des moments clefs, le joueur peut alors un memo pour préciser les conditions du jet. | ♻️ | |
| 19 | Option ZONE DE JEU : historique des jets visible sur le tableau | ♻️ | |
| 20 | Pion : glisser le portrait depuis le Comlink pour le poser sur le tableau | 🆕 | |
| 21 | Pion : PV et stress affichés dessus, effet de couleur rouge quand il panique | 🆕 | |
| 22 | Portrait panique montré seulement quand le PJ panique vraiment (jet de panique raté), jamais à la main : c'est une surprise pour le joueur | 🆕 | |
| 23 | Messages via le Comlink : un joueur ou le Warden écrit à un joueur ou à un petit groupe | 🆕 | |

## Warden

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 24 | Vue Warden : stress, PV et panique de tout l'équipage | 🆕 | |
| 25 | Jet de panique déclenché à distance par le Warden | 🆕 | |
| 26 | PNJ et monstres réservés au Warden, rangés par scénario | 🆕 | |
| 27 | Jets du Warden pour ses PNJ et monstres, comme les joueurs | 🆕 | |
| 28 | Jets du Warden secrets ou partagés, au choix | 🆕 | |
| 29 | Prévoir un Comlink avec plusierus PNJs ou monstre affichabe pour le Warden, dans la limite de taille. Les fiches sont simplifiées cela devrait aider. | 🆕 | |

## Partie et groupe

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 30 | Créer une partie et ses PJ depuis le Comlink (aujourd'hui : partie de test) | 🆕 | |
| 31 | Ajouter un nouveau joueur en cours de partie | 🆕 | |
| 32 | Retirer la V0 quand tout est repris | 🆕 | |

## Issues de la recette de la proposition A (3 déc. 2026)

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 40 | Fenêtre de jet : toucher une stat ou sauvegarde ouvre une fenêtre avec [+], [–] et le choix de la compétence | 🆕 | |
| 41 | Nom du PJ saisi à la création, affiché en haut à côté de SAS// | 🆕 | |
| 42 | Mise en page : classe, High Score et nom de l'équipage à droite du portrait ; effets de panique et conditions regroupés sous la zone de trauma | 🆕 | |
| 43 | Équipage (team) : suivre l'évolution de ses PJ ; un visage choisi n'est plus disponible | 🆕 | |
| 45 | Bouton « Fin de session » : repos, matériel et crédits trouvés, High Score +1, autres règles de fin de session du livre | 🆕 | |
| 48 | Comlink Warden protégé par mot de passe : import de la table de panique, déclarer un équipage mort et le réactiver réservés au Warden | 🆕 | |
| 53 | Comlink Warden : gérer les équipages du tableau, y compris vides (voir, retirer du tableau, supprimer) | 🆕 | Recette équipage |
| 54 | Fiche téléphone installable (PWA) : Marko donne l'adresse aux joueurs | 🆕 | Plus tard |
| 49 | Effets de panique restants sur la fiche : blessures max -1, [+] ou [-] à tous les jets pendant une durée | 🆕 | |
| 46 | Jet générique : lancer n'importe quels dés (1d10, 2d10, 1d5…), par ex. pour les durées des effets de panique ou les dégâts | 🆕 | |
| 47 | Mise en scène du tirage : un hasard visible, à l'allure SF, qui « tourne » avant de révéler le résultat (le plaisir de voir le dé rouler), avec un message bref sur le portrait (« Tu gardes ton sang-froid ») ; à trancher avec la fenêtre de jet (n° 40) | 🆕 | |
| 44 | Stress, PV et blessures affichés avec leur minimum ou maximum ; le stress ne se change plus d'un simple clic | 🆕 | |
| 55 | Sons : petit clic des touches du mode console et grésillement des tubes nixie pendant le tirage (avec un bouton pour couper le son) | 🆕 | En dernier |
| 56 | Interface en anglais partout (création, Comlink Warden, messages) ; le bouton FR / EN du bandeau arrive avec la fiche console. Demandé par Marko à la recette du catalogue (14 déc.) : création en FR / EN | 🆕 | Ensuite |
| 57 | Supprimer un de ses PJ (le portrait redevient libre ; confirmation par le nom) et mort du PJ | ✅ | Fait (15 déc., supprimer-pj) |
| 58 | Mort d'un PJ : à la mort, saisir la date, les conditions et ses « famous last words » (restent en anglais dans les deux langues), affichés sous le portrait barré | 🆕 | Recette supprimer-pj |

## Images (cadrage du 3 déc. 2026 : PJ d'abord, images dans le dépôt, seul le Warden en ajoute)

| N° | Fonctionnalité | État | Priorité |
| --- | --- | --- | --- |
| 50 | Ajout d'un pack de portraits : le Warden dépose les images, Claude propose les noms (classe, genre, numéro, état) avec une planche de vignettes, le Warden valide, puis catalogue et PR | 🆕 | |
| 51 | Alléger les portraits si le dépôt grossit (palette réduite ou WebP) | 🆕 | Plus tard |
| 52 | Le Warden dépose une image (PNJ, monstre, lieu) sur le tableau depuis son Comlink | 🆕 | |

## Plus tard (hors périmètre actuel)

| N° | Fonctionnalité | Priorité |
| --- | --- | --- |
| 33 | Cartes et plans de stations, créés sur demande ou depuis un scénario | Plus tard |
| 34 | Plans qui se révèlent quand les pions des joueurs se déplacent | Plus tard |
| 35 | Fiche du vaisseau, partagée par l'équipage | Plus tard |
| 36 | Application dédiée qui regroupe visio, tableau et Comlink | Très long terme |
