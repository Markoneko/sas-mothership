# Recette : mission et Warden

Chaque ligne vient d'un « Scenario » de `openspec/changes/mission-et-warden/specs/` ou d'une option. Sur le téléphone (`…/dev/mobile.html`) et dans le Comlink SAS-dev. Schéma des rôles : https://claude.ai/artifact/BeDwVLrPvJbzCyMCipZX1Y

**Avant de commencer (dans cet ordre)** :
1. **Vider la base** (accord de Marko le 20 déc.) : console Firebase → Firestore Database → onglet Données. Pour chaque collection (`personnages`, `joueurs`, `equipages`, `visages`, `tables`, `codes`, `parties` s'il y en a) : les trois points à droite du nom → « Supprimer la collection » → taper le nom → Supprimer.
2. **Republier les règles** : Firestore Database → Règles → coller tout `firestore.rules` → Publier.
3. **Choisir le mot de passe Warden** : ouvrir le Comlink SAS-dev → JE SUIS LE WARDEN → choisir le mot (6 caractères au moins), deux fois.
4. **Réimporter les 3 fichiers** depuis le Comlink Warden (fichiers du projet, `sas-mothership/`) : `table-panique.json`, `tables-livre.json`, `catalogue-equipement.json`.

**Changement du 20 déc., 17 h 30 (badge + mot de passe)** : dans la console Firebase, supprime la collection `joueurs` (les badges sans mot de passe) et, s'il y en a, les `personnages` de test, puis republie `firestore.rules` (nouvelle collection `noms`). Les lignes R6, R7, R12 à R17 ci-dessous sont remplacées par R30 à R36 (section 6).

**Comment remplir** : `OK` ou `KO` dans *Résultat*, ce que tu as vu dans *Remarque*. Le reste en bas.

## 1. Warden

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Choisir le mot de passe | Étape 3 ci-dessus : le Comlink devient Comlink Warden (imports visibles, « Connecté en Warden » en bas) | | |
| R2 | Autre appareil | Sur un autre ordinateur (ou navigateur privé), Comlink → JE SUIS LE WARDEN → bon mot : Comlink Warden ; il s'en souvient à la réouverture | | |
| R3 | Mauvais mot | Un autre mot → « Mot de passe refusé » | | |
| R4 | Créer la mission | Comlink Warden d'un ancien tableau : le formulaire « MISSION DU TABLEAU : AUCUNE » est là (tableau débloqué) → crée « Another Bug Hunt » | | |
| R4b | Relier une mission du téléphone | Mission créée sur la page Warden du téléphone : Comlink Warden d'un tableau sans mission → RELIER UNE MISSION EN COURS À CE TABLEAU → touche-la : ses PJ apparaissent | | Ajouté le 20 déc. (blocage de Marko) |
| R5 | Quitter le mode Warden | En bas, QUITTER LE MODE WARDEN → l'accueil du Comlink revient | | |

## 2. Comlink joueur

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R6 | Premier lancement | Sur un navigateur sans rien : COLLE TON BADGE, CRÉER MON BADGE, JE SUIS LE WARDEN | | |
| R7 | Badge créé dans le Comlink | CRÉER MON BADGE → nom, initiales → le Comlink joueur s'ouvre (« Badge : … » en bas) | | |
| R8 | Tableau sans mission | Comlink joueur d'un tableau sans mission : « En attente de la mission… », pas de bouton de création de mission | | |
| R9 | Nouveau PJ dans Miro | Mission créée : menu du bandeau → + NOUVEAU PJ → le PJ est à toi et embarqué dans la mission | | |
| R10 | Ses PJ seulement | Deux joueurs ont des PJ dans la mission : chaque Comlink joueur ne liste que les siens (et les prétirés) | | |
| R11 | Pas de gestes Warden | Comlink joueur : pas d'imports, pas de badges des autres, pas de renommer / terminer la mission | | |

## 3. PJ prétiré et téléphone

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R12 | Prétiré dans le Comlink | Menu du bandeau → + PJ PRÉTIRÉ → crée-le : sa fiche montre « Envoie ce lien au joueur… » et le QR | | |
| R13 | Prétiré pris sur le téléphone | Ouvre ce lien sur un téléphone qui a un badge : le PJ apparaît dans MES PJ | | |
| R14 | Prétiré, un seul joueur | Ouvre le même lien sur un autre badge : le PJ ne change pas de joueur | | |
| R15 | Prétiré sans badge | Ouvre un lien de prétiré sur un appareil sans badge : « crée ton badge pour le prendre » → crée-le → le PJ est à toi | | |
| R16 | PRENDRE CE PJ | Dans un Comlink joueur, un prétiré de la mission → PRENDRE CE PJ | | |
| R17 | Prétiré sur le téléphone | Badge → + PJ PRÉTIRÉ → crée-le → le lien à envoyer s'affiche | | |
| R18 | Plus de PJ sans badge | Accueil du téléphone : REPRENDRE, CRÉER MON BADGE, JE SUIS LE WARDEN ; plus de « PJ SANS BADGE » | | |
| R19 | + NOUVEAU PJ toujours là | Fiche d'un PJ venu de Miro, ouverte sur le téléphone : le menu propose + NOUVEAU PJ | | |

## 4. Mission, panique, mort

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R20 | Mots | Partout « mission » à la place d'« équipage » (FR et EN) | | |
| R21 | Embarquer | Téléphone, PJ libre → menu → EMBARQUER → la mission → le bandeau affiche son nom | | |
| R22 | Terminer | Comlink Warden → menu → Terminer la mission → mauvais nom : rien ; bon nom : les PJ passent « libre » | | |
| R23 | Réactiver | Comlink Warden → menu → Réactiver | | |
| R24 | Panique d'un PJ libre | Un PJ sans mission rate un jet de panique : l'effet vient de la table, la condition s'ajoute (FR et EN) ; reprend R6 d'interface-anglaise | | |
| R25 | IN MEMORIAM | Un PJ de la mission meurt : « † IN MEMORIAM (1) » dans le Comlink ; reprend R7 de derniers-mots | | |

## 5. Page Warden du téléphone (option W)

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R26 | Entrer | Téléphone → accueil → JE SUIS LE WARDEN → mot de passe → MISSIONS EN COURS | | |
| R27 | Vue d'ensemble | Touche une mission : chaque PJ avec PV, stress, PANIQUE ou MORT ; se met à jour quand un joueur change sa fiche | | |
| R28 | Nouvelle mission | NOUVELLE MISSION → elle apparaît dans la liste | | |
| R29 | Badges | BADGES DES JOUEURS : le lien de chacun | | |

## 6. Badge avec mot de passe (20 déc., 17 h 30)

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R30 | Créer son badge | Téléphone → CRÉER MON BADGE → nom, initiales, mot de passe deux fois → MES PJ | | |
| R31 | Nom déjà pris | Recrée un badge avec le même nom (même en minuscules) → « Ce nom de joueur est déjà pris » | | |
| R32 | Connexion dans Miro | Comlink sur un navigateur sans rien → SE CONNECTER → ton nom et ton mot de passe → tes PJ de la mission | | |
| R33 | Connexion sur un autre téléphone | Accueil → SE CONNECTER → tes PJ | | |
| R34 | Mauvais mot de passe | → « Mot de passe refusé » ; nom inconnu → « Aucun joueur à ce nom » | | |
| R35 | Pas de prétiré pour le joueur | Comlink joueur et téléphone : aucun bouton « + PJ PRÉTIRÉ » | | |
| R36 | Prétiré et fiches côté Warden | Page Warden du téléphone → une mission → + PJ PRÉTIRÉ → le lien s'affiche ; touche un PJ → sa fiche s'ouvre, change ses PV → le joueur le voit | | |

## 7. Remarques libres

## 8. Classement par Claude
