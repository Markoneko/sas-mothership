# Recette : supprimer un PJ et mort du PJ

Chaque ligne vient d'un « Scenario » de `openspec/changes/supprimer-pj/specs/`. À tester sur le téléphone (`…/dev/mobile.html`) et dans le Comlink SAS-dev, avec un PJ de test (pas un PJ auquel tu tiens).

**Avant de commencer** : republier `firestore.rules` dans la console Firebase (champs `supprime` et `mort`, libération du portrait d'un PJ supprimé).

**Comment remplir** : `OK` ou `KO` dans *Résultat*, ce que tu as vu dans *Remarque*. Le reste en bas.

## 1. À tester à la main

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Bouton bien rangé | Sur la fiche, le bouton SUPPRIMER CE PJ n'apparaît que dans « Modifier la fiche », tout en bas (zone rouge) | | |
| R2 | Mauvais nom | SUPPRIMER CE PJ → tape un autre nom : le bouton de confirmation reste grisé. ANNULER ne change rien | | |
| R3 | Supprimer | Tape le nom du PJ (majuscules et accents comptent pas) → confirme : retour à la liste « Mes PJ », le PJ n'y est plus | | |
| R4 | Portrait libéré | Crée un nouveau PJ : le portrait du PJ supprimé est de nouveau proposé | | |
| R5 | Vieux lien | Ouvre l'ancien lien de la fiche supprimée : « PJ supprimé. » | | |
| R6 | Comlink et équipage | Un PJ embarqué supprimé disparaît de la barre d'équipage et de la liste du Comlink | | |
| R7 | Le PJ est mort | « Modifier la fiche » → LE PJ EST MORT → tape le nom → confirme : portrait barré d'une croix rouge, gris, bandeau « MORT LE … » | | |
| R8 | Fiche d'un mort | Fiche du mort : ENTRÉE grisée, cerveau et portrait inactifs, matériel en lecture seule, « Modifier la fiche » ne montre plus que la zone rouge | | |
| R9 | Mémorial | Dans « Mes PJ » et la barre d'équipage, le nom du mort est précédé de « † » | | |
| R10 | Portrait gardé | Crée un nouveau PJ : le portrait du mort n'est PAS proposé | | |
| R11 | Ramener à la vie | RAMENER À LA VIE : la fiche redevient normale (jets, matériel modifiable, plus de †) | | |
| R12 | Supprimer un mort | Un PJ mort peut quand même être supprimé : il disparaît et son portrait se libère | | |

## 2. Remarques libres

