# Recette : mission et Warden

Chaque ligne vient d'un « Scenario » de `openspec/changes/mission-et-warden/specs/` ou d'une option. Sur le téléphone (`…/dev/mobile.html`) et dans le Comlink SAS-dev. Schéma des rôles : https://claude.ai/artifact/BeDwVLrPvJbzCyMCipZX1Y

**Avant de commencer (dans cet ordre)** :
1. **Vider la base** (accord de Marko le 20 déc.) : console Firebase → Firestore Database → onglet Données. Pour chaque collection (`personnages`, `joueurs`, `equipages`, `visages`, `tables`, `codes`, `parties` s'il y en a) : les trois points à droite du nom → « Supprimer la collection » → taper le nom → Supprimer.
2. **Republier les règles** : Firestore Database → Règles → coller tout `firestore.rules` → Publier.
3. **Choisir le mot de passe Warden** : ouvrir le Comlink SAS-dev → JE SUIS LE WARDEN → choisir le mot (6 caractères au moins), deux fois.
4. **Réimporter les 3 fichiers** depuis le Comlink Warden (fichiers du projet, `sas-mothership/`) : `table-panique.json`, `tables-livre.json`, `catalogue-equipement.json`.

**Changement du 20 déc. (badge = pseudo, sans mot de passe)** : voir la section 6, qui remplace les lignes R6, R7 et R12 à R17.

**Comment remplir** : `OK` ou `KO` dans *Résultat*, ce que tu as vu dans *Remarque*. Le reste en bas.

## 0. Recette courte du 21 déc. (à faire en premier)

Après la simplification (plus de PJ prétirés) et les corrections. **Rien à republier** : les règles Firestore n'ont pas changé, et la base n'a pas besoin d'être revidée. Attends 2 minutes après la fusion de la PR, le temps que GitHub Pages se mette à jour, puis recharge le Comlink.

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| C1 | Outils Warden visibles | Comlink Warden d'un tableau avec mission, **sans toucher de PJ** : en haut, OUTILS WARDEN avec MISSION DU TABLEAU, RENOMMER, TERMINER, les imports et les badges | ok | Il manque l'outil ajouter une mission, un warden peut avor à gérer plusieurs missions|
| C2 | Renommer | OUTILS WARDEN → RENOMMER LA MISSION → nouveau nom : le bandeau suit | ok | |
| C3 | Terminer | TERMINER LA MISSION → mauvais nom : bouton grisé ; bon nom : mission terminée, les PJ vivants deviennent libres | ok | |
| C4 | Réactiver | Juste après : RÉACTIVER <nom> → la mission repart (les joueurs ré-embarquent leurs PJ) | ok | |
| C5 | Créer / relier | Tableau sans mission : OUTILS WARDEN propose RELIER (missions du téléphone) et CRÉER LA MISSION | nok | |
| C6 | IN MEMORIAM | Un PJ meurt : « † IN MEMORIAM (1) » ouvert en haut du Comlink, avec ses derniers mots ; toujours là après TERMINER | s'il quitte la mission, il disparait. Le joueur n'a plus de trace. | |
| C7 | QR caché | Fiche d'un PJ dans le Comlink : le QR n'apparaît qu'en touchant « Ouvrir sur téléphone » | ok | ATTENTION LE qr n'est plus centré|
| C8 | Plus de prétirés | Nulle part de « + PJ PRÉTIRÉ » ni de « RATTACHER UN PJ » (Comlink, téléphone, page Warden) | | |
| C9 | Changer de badge | Téléphone, page du badge → CHANGER DE BADGE → accueil sans REPRENDRE MON BADGE | | |
| C10 | Retour à mes PJ | Téléphone, fiche d'un PJ → ← MES PJ → la page du badge | | |
| C11 | Pseudo déjà pris | (ancien R31) Après C9 → CRÉER MON BADGE avec un pseudo existant → « Ce pseudo est déjà pris » | | |
| C12 | Panique | Un PJ à stress 2 rate un jet de panique : la case EFFETS montre en rouge l'effet tiré (ligne 1 ou 2) ; avec un stress de 5 ou plus, une condition peut aussi s'ajouter (lignes 5-10, 12, 17) | | |
| C13 | Warden modifie une fiche | Comlink Warden → touche un PJ → change ses PV : le joueur le voit sur son téléphone | | |

Les sections 1 à 6 ci-dessous gardent tes réponses du 20 déc. La section 3 (prétirés), R35 et R36 n'ont plus d'objet.

## 1. Warden

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Choisir le mot de passe | Étape 3 ci-dessus : le Comlink devient Comlink Warden (imports visibles, « Connecté en Warden » en bas) |ok | |
| R2 | Autre appareil | Sur un autre ordinateur (ou navigateur privé), Comlink → JE SUIS LE WARDEN → bon mot : Comlink Warden ; il s'en souvient à la réouverture |ok | |
| R3 | Mauvais mot | Un autre mot → « Mot de passe refusé » | ok | |
| R4 | Créer la mission | Comlink Warden d'un ancien tableau : le formulaire « MISSION DU TABLEAU : AUCUNE » est là (tableau débloqué) → crée « Another Bug Hunt » | pas testable mais ok | |
| R4b | Relier une mission du téléphone | Mission créée sur la page Warden du téléphone : Comlink Warden d'un tableau sans mission → RELIER UNE MISSION EN COURS À CE TABLEAU → touche-la : ses PJ apparaissent | ok | Ajouté le 20 déc. (blocage de Marko) |
| R5 | Quitter le mode Warden | En bas, QUITTER LE MODE WARDEN → l'accueil du Comlink revient |ok | |

## 2. Comlink joueur

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R6 | Premier lancement | Sur un navigateur sans rien : COLLE TON BADGE, CRÉER MON BADGE, JE SUIS LE WARDEN | ok| |
| R7 | Badge créé dans le Comlink | CRÉER MON BADGE → nom, initiales → le Comlink joueur s'ouvre (« Badge : … » en bas) |ok | |
| R8 | Tableau sans mission | Comlink joueur d'un tableau sans mission : « En attente de la mission… », pas de bouton de création de mission |ok | |
| R9 | Nouveau PJ dans Miro | Mission créée : menu du bandeau → + NOUVEAU PJ → le PJ est à toi et embarqué dans la mission | ok| |
| R10 | Ses PJ seulement | Deux joueurs ont des PJ dans la mission : chaque Comlink joueur ne liste que les siens (et les prétirés) |ok | |
| R11 | Pas de gestes Warden | Comlink joueur : pas d'imports, pas de badges des autres, pas de renommer / terminer la mission |ok | |

## 3. PJ prétiré et téléphone

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R12 | Prétiré dans le Comlink | Menu du bandeau → + PJ PRÉTIRÉ → crée-le : sa fiche montre « Envoie ce lien au joueur… » et le QR | nok | ce menu est accessible depuis keep tel pas depuis le coml8mk |
| R13 | Prétiré pris sur le téléphone | Ouvre ce lien sur un téléphone qui a un badge : le PJ apparaît dans MES PJ | pas testable| |
| R14 | Prétiré, un seul joueur | Ouvre le même lien sur un autre badge : le PJ ne change pas de joueur | | |
| R15 | Prétiré sans badge | Ouvre un lien de prétiré sur un appareil sans badge : « crée ton badge pour le prendre » → crée-le → le PJ est à toi | | |
| R16 | PRENDRE CE PJ | Dans un Comlink joueur, un prétiré de la mission → PRENDRE CE PJ | | |
| R17 | Prétiré sur le téléphone | Badge → + PJ PRÉTIRÉ → crée-le → le lien à envoyer s'affiche | | |
| R18 | Plus de PJ sans badge | Accueil du téléphone : REPRENDRE, CRÉER MON BADGE, JE SUIS LE WARDEN ; plus de « PJ SANS BADGE » | | |
| R19 | + NOUVEAU PJ toujours là | Fiche d'un PJ venu de Miro, ouverte sur le téléphone : le menu propose + NOUVEAU PJ | | |

## 4. Mission, panique, mort

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R20 | Mots | Partout « mission » à la place d'« équipage » (FR et EN) | ok| |
| R21 | Embarquer | Téléphone, PJ libre → menu → EMBARQUER → la mission → le bandeau affiche son nom | ok| |
| R22 | Terminer | Comlink Warden → menu → Terminer la mission → mauvais nom : rien ; bon nom : les PJ passent « libre » | nonok |accessible depuis le phome pas depuis lemcomlimk |
| R23 | Réactiver | Comlink Warden → menu → Réactiver |nok | |
| R24 | Panique d'un PJ libre | Un PJ sans mission rate un jet de panique : l'effet vient de la table, la condition s'ajoute (FR et EN) ; reprend R6 d'interface-anglaise |non ok les statuts de panique n apparaissent toujours pas après un jet rate.  | |
| R25 | IN MEMORIAM | Un PJ de la mission meurt : « † IN MEMORIAM (1) » dans le Comlink ; reprend R7 de derniers-mots | pas de in MEMORIAM dans lemcomlink juste une Croix devant le nom | |

## 5. Page Warden du téléphone (option W)

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R26 | Entrer | Téléphone → accueil → JE SUIS LE WARDEN → mot de passe → MISSIONS EN COURS | | |
| R27 | Vue d'ensemble | Touche une mission : chaque PJ avec PV, stress, PANIQUE ou MORT ; se met à jour quand un joueur change sa fiche | | |
| R28 | Nouvelle mission | NOUVELLE MISSION → elle apparaît dans la liste | | |
| R29 | Badges | BADGES DES JOUEURS : le lien de chacun | | |

## 6. Badge par pseudo (20 déc., 17 h 45 : plus de mot de passe joueur)

**Avant** : console Firebase, supprime les collections `joueurs` et `noms` (et tes `personnages` de test), puis **republie `firestore.rules`** (sans ça, la création de badge est refusée).

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R30 | Créer son badge | Téléphone → CRÉER MON BADGE → ton pseudo → MES PJ |ok | |
| R31 | Pseudo déjà pris | Recrée un badge avec le même pseudo (même en minuscules) → « Ce pseudo est déjà pris » | je ne peux pas sortir d,un badge sur le telephone. | |
| R32 | Badge dans Miro | Comlink sur un navigateur sans rien → J'AI DÉJÀ UN BADGE → ton pseudo → tes PJ de la mission | | |
| R33 | Autre téléphone | Accueil → J'AI DÉJÀ UN BADGE → ton pseudo → tes PJ | | |
| R34 | Pseudo inconnu | → « Aucun joueur avec ce pseudo » | | |
| R35 | Pas de prétiré pour le joueur | Comlink joueur et téléphone : aucun bouton « + PJ PRÉTIRÉ » | | |
| R36 | Prétiré et fiches côté Warden | Page Warden du téléphone → une mission → + PJ PRÉTIRÉ → le lien s'affiche ; touche un PJ → sa fiche s'ouvre, change ses PV → le joueur le voit | | |

## 7. Remarques libres
le qr code est redevenu visible dans le comlimk, il faut le CACHER. 
depuis un PJ on peut retenir au menu des badges depuis ke comlomk mais pas depuis ke telephone 
grosso mode le mode Warden fonctionne sous téléphone. mal sous Miro. les fonctionnalités développée,import apparaissent sous le PJ selectionne et c,est tout
les fonctions pretires ne fonctionnent oa snon plus
vu la rapiditr de création je propose de supprimer cette fonctionnalité.

En mode Warden du comlink, un PJ apparait en dessous des fonctions ce n'est pas normal.

En cliquant sur la compétence d'un PJ, cela ne lance présélectionne plus la competence pour lancer un jet.

En créant un nouveau PJ, li est dans une mission par defaut. pas normal. il devrait naitre libre.

## 8. Classement par Claude

- R12-R17, R35, R36 (prétirés) : **sans objet**, fonction retirée le 21 déc. (décision de Marko).
- R22, R23 (terminer, réactiver introuvables dans le Comlink) : **anomalie**. Les gestes étaient cachés dans le menu du bandeau, visibles seulement avec un PJ choisi → bloc OUTILS WARDEN (C1-C5).
- « Warden mal sous Miro » : même cause que R22-R23 → **anomalie**, corrigée par OUTILS WARDEN.
- R24 (pas de condition après une panique) : **pas une anomalie** au sens des règles (stress bas = lignes 1-4, sans condition), mais trompeur → **évolution** : la case EFFETS montre l'effet tiré (C12).
- R25 (IN MEMORIAM) : **anomalie** (replié, sous la fiche, perdu à la fin de la mission) → C6.
- QR visible : **anomalie** → replié (C7).
- R31 (impossible de sortir du badge sur le téléphone) et retour aux PJ : **évolution** → C9, C10.
