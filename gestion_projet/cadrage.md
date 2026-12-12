# Cadrage SAS//

Présentation générale du projet : acteurs, objectifs, cadre d'usage.
Ce fichier donne le contexte de toutes les specs. Ses points clés sont recopiés dans `openspec/config.yaml` (rubrique `context`), qu'OpenSpec relit à chaque proposition.

Premier jet de Claude, corrigé par Marko (les `?` sont des questions).

## Objectifs

- Jouer à Mothership (1re édition) sur un tableau Miro, sans fiches papier ni calculs à la main. l'option téléphone doit servir aussi de fiche personnage sans miro, pour de jeu de rôle sur table. c'est l'option Ttrpg (tabletoprpg)
- Cette fiche permet (par odre de nécessité) de créer le personnage, en mode guidé (2) ou en mode automatique (3), à defaut de rentrer les caractéristiques à la main (1), de voir une visuel du personnage en mode normal ou équipé (1), de pouvoir faire de la facon la plus fluide qui soit les différents jets du jeu (1) de voir le matériel (1) et de pouvoir l'uliliser au besoin en particulier les armes (2).
- Depuis la fiche, par exemple en glissant l'illustration depuis le comlink, l joueru fait apparaitre un token dans Miro qui possèdent les principales informations de santé du personnage (PV et Stress)
- Le visuel panik n'apparait que quand les personnages passent effectivement en panik. Avant cela ils sont invisibles pour les joueurs. 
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

- **Partie en ligne** : tout le monde sur le même tableau Miro. Le groupe discute aussi en visio. {Option de dev très long terme, faire la meme chose dans une application dédiée où la visio, les principale fonctions de Miro utilées pour le Jdr et les comlink ici developpés sont tous accessibles. La fréquence des séances est de l'ordre d'une tous les 15 jours.
- **Partie autour d'une table** : Miro à priori n'est pas utilisé, juste les téléphones comme feuilles de perso fun. Option très optionnelles : usage sans réseau avec la création de perso et les tirage qui se font sur le tel.
- Appareils : Par défaut en mode classique le Warden et les joueurs ont un pc. ou une tablette pour le ttrpg ?
- Connexion : on suppose Internet disponible, sauf en mode Hors réseau.

## Hors périmètre

- Cartes et plans de stations, créer sur demande ou à partir d'un scenario existant. (plus tard, autre sujet).
- Dans l'idéal faire en sorte que les plans se révèlent avec le déplacement des tokens des joueurs.
- Une option pour que les étudiants aient accès à la fiche d'un vaisseau spatial, partagé par le groupe de joueur.
- Le Map Creator de Mothership (à définir)

## Contraintes

- Tenter en moins de 2 jours ETP, outillage minimal : la solution la plus simple qui marche. Mais il faut proposer les options qui seraient couteuses en temps mais bien malileur en résultat pour laisser MP choisir (oui c'est bizarre d'écrire une consigne en parlant à soi-même)
- Code et hébergement sur GitHub (Pages), données dans Firebase.
- Règles de jeu dans `src/core`, elles sont à extraire du fichier Mothership 1E - Player's Survival Guide donné en contexte du projet Claude, puis  testées, sans dépendance à Miro ni Firebase.

## Partie, équipage, campagne (premières idées de Marko, 3 déc. 2026)

À préciser dans la proposition « Partie et équipage » (backlog n° 27, 28, 41, 43).

- Le point d'entrée est l'**équipage** (team) : les joueurs rejoignent un équipage.
- Rejoindre un équipage, c'est rejoindre une **partie**, qui peut devenir un **scénario** complet, puis une **campagne**.
- La table de panique s'importe pour l'équipage.
- Si l'équipage meurt, la campagne meurt avec lui.

Réponses de Marko au mini-cadrage (3 déc. 2026, soir) :

1. **Qui crée un équipage** : le Warden comme les joueurs. À la création d'un PJ, le joueur choisit : créer un équipage, rejoindre un équipage, ou rester sans équipage.
2. **Barre du haut** : `SAS//` suivi du nom de l'équipage (et non du nom du joueur, comme envisagé au n° 41). Un clic ouvre : nouvel équipage, rejoindre un équipage, renommer l'équipage. En dessous, les autres membres : nom du PJ + initiale du joueur. Le menu se referme une fois l'action faite. Les joueurs voient ainsi les autres PJ.
3. **Plusieurs PJ par joueur** dans un même équipage : oui, c'est même conseillé (forte mortalité dans Mothership).
4. **Mort de l'équipage** : déclarée par le Warden. La campagne est archivée, les PJ gardés (rien ne disparaît).
5. **Tableau Miro** : plusieurs équipages possibles sur un même tableau, par exemple le temps qu'un joueur rejoigne un équipage.

## Fiche et création de PJ (cadrage du 7 au 12 déc. 2026)

Maquette : https://claude.ai/artifact/369BTAfbDUP4YNSUmzBWZg

Réponses de Marko (7 déc.) :
1. **Dés de création** : l'appli tire, le joueur peut saisir ses dés physiques. Pas de relance (invitation au minimaxage).
2. **Compétences** : on suit l'arbre des compétences et les choix de classe du livre.
3. **Tables du livre** (équipement de départ, trinkets, patchs) : dans Firebase, importées une seule fois par le Warden pour toute la table.
4. **Fiche** : une seule page, sans onglets ; matériel et journal sur un écran à part.
5. **Après la création** : tout reste modifiable pour l'instant.

Mise en page de la fiche (7 et 12 déc.) :
- En-tête : portrait sur la moitié de la largeur, classe dessous. À droite : titre, nom, prénom, High Score, crédits et un picto blanc « tablette » (matériel et journal). Puis un picto cerveau avec encéphalogramme (jet de panique), à gauche de « TRAUMA » : le texte du trauma ne s'affiche qu'en touchant TRAUMA ou pendant un jet de panique. Puis les effets de panique.
- Ensuite : sauvegardes, PV / blessures / stress, stats, [+] / [–], compétences, pupitre de jet (tubes nixie, ligne de calcul, ENTRÉE), armes, dés libres, derniers jets.

Jet en « mode console » (12 déc.) : toucher une source de jet (stat, sauvegarde, arme, cerveau) grise tout sauf les touches qui modifient le jet. Les touches s'enfoncent et changent de couleur ; toucher une autre source relâche la précédente. ENTRÉE lance les tubes nixie : chiffres vectoriels superposés, un seul allumé, grille hexagonale devant, environ 1,5 s de grésillement.

Sons (touches, nixie) : souhaités, mais en dernier (backlog n° 55).
