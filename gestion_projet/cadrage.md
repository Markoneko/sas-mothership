# Cadrage SAS//

Présentation générale du projet : acteurs, objectifs, cadre d'usage.
Ce fichier donne le contexte de toutes les specs. Ses points clés sont recopiés dans `openspec/config.yaml` (rubrique `context`), qu'OpenSpec relit à chaque proposition.

Premier jet de Claude, corrigé par Marko (les `?` sont des questions).

## Objectifs

- Jouer à Mothership (1re édition) sur un tableau Miro, sans fiches papier ni calculs à la main. l'option téléphone doit servir aussi de fiche personnage sans miro, pour de jeu de rôle sur table. c'est l'option Ttrpg (tabletoprpg)
- Que chaque joueur ait sa fiche sur son téléphone, synchronisée avec le tableau.
- donner la possibilité aux joueurs ou au warden d'envoyer un message à un ou petit groupe de joueurs, via son comlink.
- Donner au Warden une vue d'ensemble de l'équipage (stress, PV, panique).
- donner au warden l'accès à des PNJs et monstre auquels seul lui a accès (lié à un scenario) et qui permettent au warden de faire les tirages,exactement comme font les joueurs avec leur perso. ces tirages doivent pouvoir être secret mais aussi lisibles par tous.
- Dans Miro, les tirages fait par les joueurs ou ceux que le warden choisi de partager sont visible dans leur comlink avec une option d'une zone de jeu visible sur le plateau qui sert un peu d'historique de tirage.
- Usage privé dans ton groupe uniquement, ou publication un jour (licence Tuesday Knight Games). ce développement a surtout vocation a servir de test de dev en spec que de créer une appli payante.

## Acteurs

| Acteur | Qui | Ce qu'il fait avec SAS// | Outil |
| --- | --- | --- | --- |
| Warden (MJ) | Marko en priorité, peut être d'autre à terme donc garder le nom de Warden| Prépare la partie, créé ou pas les PJ, créé des PNJ ou des monstres, les PJ, suit l'équipage, déclenche la panique, prépare les cartes pour le jeu, etc... en gros masteurise | Miro (Comlink) ou papier a l'ancienne|
| Joueur | ? personnes | Joue son PJ : fiche, jets, stress | Téléphone et/ou Miro |
| Invité Miro | nouveau joueur | Joueur sans compte dans la team Miro, ne peut pas utiliser l'app. Il doit faire partie du groupe des joeurs, même s'il peut etre ajouté en cours de partie et rejoindre le groupe après | Miro |
| Développeur | Marko + Claude | Fait évoluer l'outil, tenter de le faire en 2 jours ETP | GitHub |

## Cadre d'usage

- **Partie en ligne** : tout le monde sur le même tableau Miro. Le groupe discute aussi en visio. {Option de dev très long terme, faire la meme chose dans une application dédiée ou la visio, les principale fonction de Miro utile pour le Jdr et les comlink ici developpé sont tous accessibles. La fréquence des séances est de l'ordre d'une tous les 15 jours.
- **Partie autour d'une table** : Miro à priori n'est pas utilisé, juste les téléphones comme feuilles de perso fun. Option très optionnelles : usage sans réseau ou la création de perso et les tirage se font sur le tel.
- Appareils : Par défaut en mode classique le Warden et les joueurs ont un pc. ou une tablette pour le ttrpg ?
- Connexion : on suppose Internet disponible, sauf en mode Hors réseau.

## Hors périmètre

- Cartes et plans de stations (plus tard, autre sujet).
- Le Map Creator de Mothership.
- ?

## Contraintes

- Moins d'1 ETP, outillage minimal : la solution la plus simple qui marche.
- Code et hébergement sur GitHub (Pages), données dans Firebase.
- Règles de jeu dans `src/core`, testées, sans dépendance à Miro ni Firebase.
