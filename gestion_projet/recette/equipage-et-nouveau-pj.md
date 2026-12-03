# Recette : équipage et nouveau PJ

Chaque ligne vient d'un « Scenario » de `openspec/changes/equipage-et-nouveau-pj/specs/`. À tester sur SAS-dev + un ou deux téléphones (ou un onglet de navigation privée pour jouer un deuxième joueur).

**Avant de commencer** :
1. Republier `firestore.rules` dans la console Firebase (Firestore → Règles) : sans ça, rien ne se crée.
2. Les anciennes parties de test ne s'affichent plus : c'est normal, on repart de zéro.
3. Après avoir créé ton premier équipage, réimporte `table-panique.json` depuis le Comlink (la table est maintenant rangée dans l'équipage).

**Comment remplir** : `OK` ou `KO` dans *Résultat*, et ce que tu as vu dans *Remarque*. Le reste va dans *Remarques libres*, en bas.

## 1. À tester à la main

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Création complète | Téléphone : ouvre `…/dev/mobile.html` (sans rien derrière) → nom, initiale, mot de sécurité, portrait, CRÉER « Nostromo » → la fiche s'ouvre, la barre affiche « SAS// Nostromo » | | |
| R2 | Sans équipage | Crée un PJ avec « SANS » → barre « SAS// — sans équipage » | | |
| R3 | Plusieurs PJ | Sur le même téléphone, « Autre PJ » → crée un 2e PJ qui rejoint Nostromo avec le code → le menu de l'équipage montre tes 2 PJ | | |
| R4 | Visage pris | Le portrait de ton 1er PJ n'est plus proposé à la création suivante, ni dans le Comlink | | |
| R5 | Pendant la création | Joueur A choisit un portrait sans finir ; joueur B ouvre la création → ce portrait n'apparaît pas | | |
| R6 | Création annulée | Joueur A clique ANNULER ou choisit un autre portrait → le premier réapparaît chez B en quelques secondes | | |
| R7 | Page fermée | Joueur A choisit un portrait puis ferme l'onglet → le portrait réapparaît chez B (tout de suite en général, au plus tard 1 min) | | |
| R8 | Nouveau visage | (Au prochain pack de portraits) un nouveau visage est proposé sans autre action | | |
| R9 | Membres | Clic sur la barre → membres « Nom (Initiale.) » et CODE de l'équipage | | |
| R10 | Renommer | Menu → Renommer en « Prométhée » → la barre change sur tous les écrans en moins de 2 s | | |
| R11 | Code valide | Menu → Rejoindre → tape le code en minuscules → le PJ passe dans l'équipage | | |
| R12 | Code inconnu | Tape un code qui n'existe pas → « Équipage introuvable », rien ne change | | |
| R13 | Changement d'équipage | Après R11, l'ancien lien (QR code) du PJ ouvre toujours sa fiche | | |
| R14 | Deux équipages | Comlink : « + PJ » dans un 2e équipage (ou « AJOUTER L'ÉQUIPAGE AU TABLEAU » avec un code) → la liste regroupe les PJ par équipage, chaque pion suit son PJ | | |
| R15 | Confirmation erronée | Menu → Déclarer l'équipage mort → tape un autre nom → l'équipage reste actif | | |
| R16 | Équipage archivé | Tape le bon nom → « ÉQUIPAGE PERDU », fiches grisées en lecture seule, le code ne marche plus | | |
| R17 | Lien invalide | Ouvre `mobile.html?pj=nimportequoi` → « SIGNAL PERDU » | | |

## 2. Vérifié par les tests automatiques (rien à faire)

`tests/equipage.test.ts` : code de 6 lettres sans I ni O · code tapé en minuscules ou avec espaces · visage pris refusé à tous · réservé pendant la création sauf pour celui qui le choisit · réservation non renouvelée ignorée après 1 min · nouveau visage proposé · « Nom (M.) » · « SAS// — sans équipage » · confirmation de la mort par le nom exact.

## 3. Remarques libres

