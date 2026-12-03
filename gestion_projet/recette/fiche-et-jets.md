# Recette : fiche et jets (proposition A)

La recette vérifie que ce qui est livré fait ce que la spec promet. Chaque ligne vient d'un « Scenario » de
`openspec/changes/fiche-et-jets/specs/`. Testé sur : SAS-dev + téléphone, le … (date).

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

Une ligne par souci. Claude classera chaque ligne : **Anomalie** (ne respecte pas la spec : corrigée avant l'archivage) ou **Évolution** (idée nouvelle : ajoutée au backlog).
interface : Il faut a la création pouvoir mettre un nom qui apparaître en haut a côté de sas 
interface : on ne peut pas encore faire defiled la fiches sous miro, le qrcode n'est pas accessible par exemple
interface. la classe le high-school et le nom de la team devrait apparaître a droite du visage. cela done ratée de la place
team : Il faut créer une notion de team qui permet ainsi de suivre pour cette team l,evolution des person ( lesvisages choisis comme person pour une team ne deviennent plus accessibles.)
interface : le stress ne doit pas être changeable si facilement. par contre il faudrait voir le stress / stress minimal, pareil pour les PV  / vie et les blessures

| N° | Ce que j'ai vu | Où (téléphone / Comlink) | Gêne (bloquant / gênant / détail) | Classement (Claude) |
| --- | --- | --- | --- | --- |
| M1 | | | | |
