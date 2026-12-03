# Recette : stress et panique (proposition B)

Chaque ligne vient d'un « Scenario » de `openspec/changes/stress-et-panique/specs/`. Testé par Marko sur SAS-dev + téléphone, le 3 déc. 2026. Résultat : 15 OK, 1 à reformuler (R12).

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
| R12 | Pas de panique à la main | Reformulé : à côté du portrait, il n'y a plus que NORMAL et ACTION (plus de bouton PANIQUE), et à côté du stress il n'y a plus de boutons + et −. Vérifie-le sur le téléphone et dans le Comlink | | je ne comprends pas ce test à reformuler|
| R13 | Stress et minimum | La fiche affiche « STRESS / MIN », par ex. 7 / 3 | OK | |
| R14 | Stress sous le minimum | « Modifier la fiche », minimum à 3, stress à 2 → le stress reste à 3 | OK | bien vu l'artiste (c'est toi l'artiste)|
| R15 | Repos | Bouton « REPOS » : jet sur la pire sauvegarde ; réussi, le stress baisse du chiffre des unités ; raté, +1 | OK | |
| R16 | Condition retirée | Croix d'une condition → elle disparaît sur l'autre écran |OK  | |

## 2. Vérifié par les tests automatiques (rien à faire)

`tests/panique.test.ts` : égalité d20 = stress → panique · avantage et désavantage sur la panique · « tire deux fois » (n° 18) · stress en dés (-1d5, -1d10) · table absente · fichier de 19 entrées refusé · repos 24 sous 30 → stress −4 · repos raté +1 · mot de sécurité sans majuscules ni accents.

## 3. Remarques libres

Remarques de Marko (notées dans les lignes R), classées par Claude.
**Anomalie** : ne respecte pas la spec ou la rend inutilisable, corrigée avant l'archivage. **Évolution** : idée nouvelle, ajoutée au backlog.

| N° | Ce que Marko a vu | Classement | Suite |
| --- | --- | --- | --- |
| M1 | La croix « passer outre » est invisible (R11) | **Anomalie** (la spec la veut discrète, pas introuvable) | Corrigée : plus grande et plus lisible |
| M2 | À la saisie, le mot de sécurité est caché : risque de faute de frappe (R9) | **Anomalie** de confort, corrigée dans B | Bouton « VOIR / CACHER » à côté du champ, spec précisée |
| M3 | Import de la table réservé au Warden, dans un Comlink Warden protégé par mot de passe (R1) | Évolution | Backlog n° 48, avec la vue Warden (n° 24) et l'équipage |
| M4 | Message « Tu gardes ton sang-froid » une seconde sur le portrait (R5) | Évolution | Ajouté au n° 47 (mise en scène du tirage) |
| M5 | Effets et conditions regroupés sous la zone de trauma de la classe (R6) | Évolution | Ajouté au n° 42 (mise en page) |
| M6 | Liste de ce qui est appliqué ou non (R7) | Réponse ci-dessous ; le reste des effets « fiche » devient le n° 49 | Backlog n° 49 |

### Effets de la table : appliqués ou non (réponse à R7)

| Effet | Appliqué ? |
| --- | --- |
| Stress gagné ou perdu (n° 2, 3, 1, 15) | Oui, dés compris (-1d5, -1d10) |
| Stress minimum +1 / +2 (n° 4, 14, 18, 19) | Oui |
| Nouvelle condition (n° 5 à 10, 12, 17) | Oui, ajoutée à la liste |
| « Tire deux fois » (n° 18) | Oui |
| Stress des **autres** membres d'équipage (n° 3, 16) | Non : pas encore d'équipage (proposition « Partie et équipage ») |
| [+] ou [-] à tous les jets pendant une durée (n° 1, 4, 19) | Non : texte seulement → n° 49 |
| Blessures max -1 (n° 19) | Non → n° 49 |
| Durées (« 2d10 minutes ») | Non : texte seulement → n° 46 (jet générique) |
| Retraite (n° 20) | Non : texte seulement |
