# Recette : catalogue d'équipement

Chaque ligne vient d'un « Scenario » de `openspec/changes/catalogue-equipement/specs/`. À tester sur le téléphone (`…/dev/mobile.html`) et dans le Comlink SAS-dev.

**Avant de commencer** :
1. Republier `firestore.rules` dans la console Firebase (document `tables/equipement` et liste `armures` sur la fiche).
2. Dans le Comlink, ligne « CATALOGUE D'ÉQUIPEMENT » → importer `catalogue-equipement.json` (fichier dans les fichiers du projet, `sas-mothership/`, jamais dans le dépôt). Une seule fois pour toute la table. Le Comlink annonce « 22 armes, 5 armures, 44 objets ».

**Comment remplir** : `OK` ou `KO` dans *Résultat*, ce que tu as vu dans *Remarque*. Le reste en bas.

## 1. À tester à la main

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Import par le Warden | Importe le fichier dans le Comlink : le message donne le nombre d'armes, d'armures et d'objets | ok| |
| R2 | Pas de catalogue | (Avant l'import, ou sur un autre projet Firebase) le « + » ne propose que la saisie libre | | |
| R3 | Ajouter un revolver | Matériel → « + » des ARMES → cherche « revol » → touche le revolver : formulaire rempli (1d10+1, 6, Proche, Balle, Armes à feu) → AJOUTER | | |
| R4 | Noms FR / EN | Passe en EN, cherche « pulse » : « Pulse Rifle » ; ajouté en EN, il garde ce nom | | |
| R5 | Objet et description | Ajoute une lampe torche depuis le catalogue ; dans la liste, touche son nom (▾) : sa description s'affiche | | |
| R6 | Acheter | Coche « Payer … cr » avant AJOUTER : les crédits baissent du prix. Avec trop peu de crédits, la case est grisée | | |
| R7 | Armure portée | Ajoute une combinaison spatiale, coche « Portée » : « ARMURE · Combinaison spatiale · PA 3 » apparaît sous les armes de la fiche | | |
| R8 | Armure détruite | Coche « Détruite » : la fiche affiche DÉTRUITE à la place des PA | | |
| R9 | Anciennes armures | Un PJ créé avant (objet « Armure … (PA 7) ») : l'armure est passée dans ARMURES, cochée portée, et a quitté le matériel | | |
| R10 | Infos de l'arme | Sur la fiche, touche une arme : sous le pupitre, portée · blessure · munitions, le spécial, « AA … » pour le fusil intelligent | | |
| R11 | Tir puis dégâts | Tire (ENTRÉE) : les munitions baissent de 1. Touche DÉGÂTS : les tubes montrent le total, « n DÉGÂTS », et la ligne s'ajoute aux derniers jets | | |
| R12 | Chargeur vide | Tire jusqu'à 0 : ENTRÉE se grise, « CLIC — chargeur vide ». RECHARGER remet le chargeur plein (aussi dans le matériel) | | |
| R13 | Lot de départ complet | Crée un PJ (tables du livre importées) : armure portée, armes complètes et chargées, munitions de réserve et objets décrits dans le matériel | | |
| R14 | Mains nues / comme scalpel | Lot « Cutter (comme scalpel) » ou « Tournevis (comme outils divers) » : l'arme a les dégâts de l'arme du livre | | |

## 2. Remarques libres

-

## 3. Classement (rempli par Claude)

| Remarque | Classement | Suite |
| --- | --- | --- |
