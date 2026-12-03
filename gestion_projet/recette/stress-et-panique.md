# Recette : stress et panique (proposition B)

Chaque ligne vient d'un « Scenario » de `openspec/changes/stress-et-panique/specs/`. Testé sur : SAS-dev + téléphone, le … (date).

**Avant de commencer** : republier `firestore.rules` dans la console Firebase, puis, dans le Comlink, « importer un fichier » avec `table-panique.json` (fichiers du projet Claude, dossier `sas-mothership`). Dans « Modifier la fiche », choisis un mot de sécurité pour ton PJ.

**Comment remplir** : `OK` ou `KO` dans *Résultat*, et ce que tu as vu dans *Remarque*. Le reste va dans *Remarques libres*, en bas.

## 1. À tester à la main

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Import valide | Comlink : importe `table-panique.json` → « TABLE DE PANIQUE : 20 entrées » |OK|Sans doute que l'on chargera une bonne fois pour toute, laissons juste le warden en capacité de le charger (en le rechargant) Il faudra donc prévoir un comcon spécial Warden avec un mot de passe (niark niark)|
| R2 | Fichier invalide | Importe un fichier quelconque (une image, un JSON modifié) → « Import refusé », l'ancienne table reste |ok| |
| R3 | Échec critique | Rate un jet sur un double (ou mets une stat à 0 et lance jusqu'à un double) → encadré rouge « JET DE PANIQUE », autres jets grisés | OK | |
| R4 | Demande du Warden | Bouton « JET DE PANIQUE » en bas, sans échec critique → un jet de panique part |OK| |
| R5 | Réussi / panique | Stress bas : le jet réussit souvent (« Sang-froid ») ; stress à 19 : il panique presque toujours | OK | On pourrait doubler d'un message qui apparait une seconde sur l'image et dit "Tu gardes ton sang froid" |
| R6 | Effet affiché | En panique, l'historique montre le numéro et le texte de l'effet | OK | On verra au moment de clarifier l'interface mais ce serait bien de le mettre sous la zone qui explique la gestion des traumas de la classe pour faire un ensemble avec toutes les conditions. |
| R7 | Effet appliqué | Un effet « +1 stress », « stress minimum +1 » ou une condition se voit sur la fiche | OK| il faudrait faire la liste de ce qui est appliqué ou pas Est ce que tous les effets de fiches sont appliqué et pas ceux pour la team? A clairifier|
| R8 | Panique visible partout | Panique sur le téléphone → portrait panique sur le téléphone, le Comlink et le pion | OK | |
| R9 | Bon mot | « Reprendre ses esprits », tape ton mot (essaie sans majuscule) → retour au calme partout | OK | Pour mettre le mot au départ, on ne le vois pas s'afficher, risque de rentrer un mot dont on se trompe sur l'orthographe |
| R10 | Mauvais mot | Tape un autre mot → « ACCÈS REFUSÉ », toujours en panique | ok | |
| R11 | Mot oublié | Petite croix en haut à droite de la fenêtre → retour au calme | ok | on en voit pas la croix, il faudrai l afaire un tout petit peu plus lisible |
| R12 | Pas de panique à la main | Ni bouton Panique ni +1 / −1 de stress, sur le téléphone comme dans le Comlink | | je ne comprends pas ce test à reformuler|
| R13 | Stress et minimum | La fiche affiche « STRESS / MIN », par ex. 7 / 3 | OK | |
| R14 | Stress sous le minimum | « Modifier la fiche », minimum à 3, stress à 2 → le stress reste à 3 | OK | bien vu l'artiste (c'est toi l'artiste)|
| R15 | Repos | Bouton « REPOS » : jet sur la pire sauvegarde ; réussi, le stress baisse du chiffre des unités ; raté, +1 | OK | |
| R16 | Condition retirée | Croix d'une condition → elle disparaît sur l'autre écran |OK  | |

## 2. Vérifié par les tests automatiques (rien à faire)

`tests/panique.test.ts` : égalité d20 = stress → panique · avantage et désavantage sur la panique · « tire deux fois » (n° 18) · stress en dés (-1d5, -1d10) · table absente · fichier de 19 entrées refusé · repos 24 sous 30 → stress −4 · repos raté +1 · mot de sécurité sans majuscules ni accents.

## 3. Remarques libres

J'ai mis les principales dans les R...X là RAS. Merci

| N° | Ce que j'ai vu | Où (téléphone / Comlink) | Gêne (bloquant / gênant / détail) | Classement (Claude) |
| --- | --- | --- | --- | --- |
| M1 | | | | |
