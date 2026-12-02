# Cadrage SAS//

Présentation générale du projet : acteurs, objectifs, cadre d'usage.
Ce fichier donne le contexte de toutes les specs. Ses points clés sont recopiés dans `openspec/config.yaml` (rubrique `context`), qu'OpenSpec relit à chaque proposition.

Premier jet de Claude, à corriger par Marko (les `?` sont des questions).

## Objectifs

- Jouer à Mothership (1re édition) sur un tableau Miro, sans fiches papier ni calculs à la main.
- Que chaque joueur ait sa fiche sur son téléphone, synchronisée avec le tableau.
- Donner au Warden une vue d'ensemble de l'équipage (stress, PV, panique).
- ? Usage privé dans ton groupe uniquement, ou publication un jour (licence Tuesday Knight Games) ?

## Acteurs

| Acteur | Qui | Ce qu'il fait avec SAS// | Outil |
| --- | --- | --- | --- |
| Warden (MJ) | Marko ? | Prépare la partie, crée les PJ, suit l'équipage, déclenche la panique | Miro (Comlink) |
| Joueur | ? personnes | Joue son PJ : fiche, jets, stress | Téléphone et/ou Miro |
| Invité Miro | ? | Joueur sans compte dans la team Miro : peut-il utiliser l'app ? (à vérifier) | Miro |
| Développeur | Marko + Claude | Fait évoluer l'outil, moins d'1 ETP | GitHub |

## Cadre d'usage

- **Partie en ligne** : tout le monde sur le même tableau Miro, en visio ? Fréquence des séances ?
- **Partie autour d'une table** : Miro projeté ou absent ? Téléphones en mode Comlink ou Hors réseau ?
- Appareils : PC pour le Warden, téléphones pour les joueurs ? Tablettes ?
- Connexion : on suppose Internet disponible, sauf en mode Hors réseau.

## Hors périmètre

- Cartes et plans de stations (plus tard, autre sujet).
- Le Map Creator de Mothership.
- ?

## Contraintes

- Moins d'1 ETP, outillage minimal : la solution la plus simple qui marche.
- Code et hébergement sur GitHub (Pages), données dans Firebase.
- Règles de jeu dans `src/core`, testées, sans dépendance à Miro ni Firebase.
