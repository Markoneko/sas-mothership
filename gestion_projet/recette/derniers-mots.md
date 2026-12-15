# Recette : derniers mots

Chaque ligne vient d'un « Scenario » de `openspec/changes/derniers-mots/specs/`. Avec un PJ de test, sur le téléphone (`…/dev/mobile.html`) et dans le Comlink SAS-dev.

**Avant de commencer** : republier `firestore.rules` dans la console Firebase (champs `mortDate`, `mortConditions`, `derniersMots`).

**Comment remplir** : `OK` ou `KO` dans *Résultat*, ce que tu as vu dans *Remarque*. Le reste en bas.

## 1. À tester à la main

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Fenêtre de mort | « Modifier la fiche » → LE PJ EST MORT : champs Date (préremplie « JJ/MM/2126 »), Conditions, FAMOUS LAST WORDS, puis le nom à taper | ok | nous avions dit de mettre la date du jeu à savoir JJ/MM/2126. Partons sur cette graphie, cela pousse le joueur à remplir les jj et MM|
| R2 | Mort racontée | Mets « 12/03/2126 », « Dévoré dans la soute B », « It's just a cat » → confirme : bandeau « MORT · 12/03/2126 », conditions et derniers mots sous le portrait barré | ok| |
| R3 | Pas traduit | Passe en EN : les textes saisis restent tels quels, « FAMOUS LAST WORDS » aussi |ok | |
| R4 | Mort sans texte | Déclare la mort en vidant les champs (sauf la date) : rien d'autre sous le portrait | ok | |
| R5 | Corriger | Sur le mort, « Modifier la fiche » montre les 3 champs : change les derniers mots, la fiche suit | ok | |
| R6 | Retour à la vie | RAMENER À LA VIE puis LE PJ EST MORT : les champs reviennent préremplis avec l'ancien récit | ok | |
| R7 | IN MEMORIAM | Dans le Comlink d'un tableau avec équipage, la ligne « † IN MEMORIAM (n) » liste les morts de l'équipage avec date, conditions et derniers mots | je n'ai plus d'equipage, pas possible d'en créé, cela fait partie de la mise au propre warden&co | |

## 2. Remarques libres

## 3. Classement par Claude (15 déc.)

| Remarque | Classement | Suite |
| --- | --- | --- |
| R1 : date du jeu « JJ/MM/2126 » | Anomalie | Corrigée (PR #39) |
| R2 : fiche inchangée | Paramétrage | Règles Firebase à republier ; OK ensuite |
| R7 : pas testable sans équipage | À vérifier | Au prochain sprint (n° 59, mise au propre Warden et équipages) |
