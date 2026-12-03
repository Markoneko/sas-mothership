# Recette : fiche et jets (proposition A)

La recette vérifie que ce qui est livré fait ce que la spec promet. Chaque ligne vient d'un « Scenario » de
`openspec/changes/fiche-et-jets/specs/`. Testé par Marko sur SAS-dev + téléphone, le 2-3 déc. 2026. Résultat : 13 OK, 1 à confirmer (R6), 1 non testé (R8).

**Comment remplir** : dans *Résultat*, écris `OK` ou `KO`. Pour un KO, décris ce que tu as vu dans *Remarque*.
Tout ce qui te gêne mais n'est pas un scénario va dans la partie *Remarques libres* en bas.

## 1. À tester à la main

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Fiche affichée | Ouvre la fiche sur le téléphone : nom, classe, trauma, High Score, 4 stats, 3 sauvegardes, PV, blessures, stress visibles sans défiler sur le côté | OK| |
| R2 | Choix de la classe | MODIFIER LA FICHE, choisis Teamster : la réponse au trauma « avantage sur un jet de panique » s'affiche | Ok| |
| R3 | Nouvelle séance survécue | Passe le High Score de 3 à 4 sur le téléphone : le Comlink affiche 4 | ok| |
| R4 | Valeur hors bornes | Saisis 120 en Force : la Force reste à 99 |ok | |
| R5 | Modification sur le téléphone | Passe les PV de 12 à 9 sur le téléphone : le Comlink affiche 9 en moins de 2 s |ok | |
| R6 | Ancienne fiche de test | Un PJ créé hier s'ouvre (valeurs à 0) sans erreur |je pense que c'est bon |il reste un soucis a ce niveau. les person n,étant pas nomme encore ils restent mi en création mi en déjà fait. cela va se régler avec les runs suivants.  |
| R7 | Jet simple | Touche Force : un jet part, comparé à ta Force | ok| la cela ne va pas dans le process, cest rare de faire un jet de force pur. on pouŕait imaginer qu en cliquant la touche force cela ouvre une fenetre de jet qui propose les modifications. avatages, desavantages et la selestion du skill qui apporte un modificateur|
| R8 | Résultat nommé | Le bouton montre « Peur 34 », le résultat rappelle « Peur », le dé et la cible | | |
| R9 | Avantage | Coche [+], lance : deux dés affichés, le meilleur est gardé | ok| cf avant, devrait etre accessible au lancer sinon les joueurs vont oublier|
| R10 | Avantage + désavantage | Coche [+] et [–] : un seul dé |ok | |
| R11 | Sauvegarde ratée | Rate une sauvegarde : le stress monte de 1 | ok| le jet depanique a faire devrait apparaitre automatiquemet|
| R12 | Peur ratée à 20 de stress | Mets le stress à 20, rate une Peur : le stress reste à 20, l'encadré rouge propose Peur, VALIDER la fait baisser de 1 |ok |nickel, bien vu de proposer la stat automatiquement mais pas forcé |
| R13 | Autre choix du joueur | Même chose, mais choisis Santé mentale : c'est elle qui baisse | ok| |
| R14 | Jet depuis le téléphone | Lance un jet sur le téléphone : il apparaît en tête de l'historique du Comlink en moins de 2 s |ok | |
| R15 | Onzième jet | Lance 11 jets : l'historique en garde 10 | ok| |

## 2. Vérifié par les tests automatiques (rien à faire)

Les dés sont aléatoires : ces cas sont trop rares à la main, les tests les forcent (`tests/rules.test.ts`).
Réussite strictement sous la cible · 90-99 toujours un échec · 00 toujours une réussite critique · 99 toujours un échec critique · échec critique : « Jet de panique obligatoire » · bonus de compétence ajouté à la cible.

## 3. Remarques libres

Remarques de Marko (y compris celles notées dans les lignes R), classées par Claude.
**Anomalie** : ne respecte pas une spec, corrigée avant l'archivage. **Évolution** : idée nouvelle, ajoutée au backlog (`fonctionnalites.md`).

| N° | Ce que Marko a vu | Où | Classement | Suite |
| --- | --- | --- | --- | --- |
| M1 | Le Comlink ne défile pas dans Miro : le QR code est inaccessible | Comlink | **Anomalie** (spec `fiche-telephone` : le Comlink affiche le QR code) | Corrigée : le contenu du panneau défile |
| M2 | Toucher une stat lance le jet tout de suite ; il faudrait une fenêtre de jet avec [+], [–] et le choix de la compétence, sinon les joueurs oublient les options (R7, R9) | Les deux | Évolution | Backlog n° 40, lié au n° 4 (compétences) |
| M3 | Le jet de panique devrait apparaître automatiquement (R11) | Les deux | Évolution | Proposition B (n° 3) |
| M4 | Pouvoir donner un nom au PJ à la création, affiché en haut à côté de SAS// ; les PJ de test sans nom sont « mi en création, mi faits » (R6) | Les deux | Évolution | Backlog n° 41, lié au n° 27 |
| M5 | Classe, High Score et nom de l'équipage à droite du portrait, pour gagner de la place | Les deux | Évolution | Backlog n° 42 |
| M6 | Notion d'équipage (team) : suivre l'évolution de ses PJ ; un visage choisi n'est plus disponible | Comlink | Évolution | Backlog n° 43, lié aux n° 12 et 27 |
| M7 | Le stress ne doit pas se changer si facilement ; afficher stress / stress minimum, PV / max, blessures / max | Les deux | Évolution (modifie la spec `fiche-telephone`, qui prévoit +1/−1) | Backlog n° 44, à traiter avec la proposition B |
