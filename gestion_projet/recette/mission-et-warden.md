# Recette : mission et Warden

Ce que fait l'appli : `openspec/changes/mission-et-warden/proposal.md`. Schéma des rôles : https://claude.ai/artifact/BeDwVLrPvJbzCyMCipZX1Y

**Comment répondre** : le plus simple, réponds dans le fil (« T5 ok, T8 ko : … ») et Claude recopie ici. Tu peux aussi écrire `ok` ou `ko` dans *Résultat*.

**Avant** : rien à republier ni à vider. Après la fusion de la PR, attends 2 minutes et recharge le Comlink et le téléphone.

Les lignes marquées « ok (21 déc.) » sont déjà validées : pas besoin de les refaire.

## Joueur (téléphone et Comlink)

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| T1 | Créer son badge | Téléphone → CRÉER MON BADGE → ton pseudo → MES PJ | ok (20 déc.) | |
| T2 | Pseudo déjà pris | CRÉER MON BADGE avec un pseudo existant (même en minuscules) → « Ce pseudo est déjà pris » | ok | |
| T3 | Changer de badge | Page du badge → CHANGER DE BADGE → accueil sans REPRENDRE MON BADGE | ok | |
| T4 | Retrouver son badge | Accueil → J'AI DÉJÀ UN BADGE → ton pseudo → tes PJ (téléphone, puis Comlink) | ok | |
| T5 | Pseudo inconnu | J'AI DÉJÀ UN BADGE → pseudo inventé → « Aucun joueur avec ce pseudo » | ok | |
| T6 | Nouveau PJ | Téléphone : + NOUVEAU PJ ; Comlink joueur : menu du bandeau → + NOUVEAU PJ (embarqué dans la mission du tableau) | ok (20 déc.) | ok |
| T7 | Retour à mes PJ | Téléphone, fiche d'un PJ → ← MES PJ → la page du badge | ok | |
| T8 | Embarquer / quitter | Menu du bandeau → EMBARQUER → une mission ; puis Quitter la mission | ok (20 déc.) | |
| T9 | Ses PJ seulement | Comlink joueur : seulement tes PJ, ni imports, ni badges, ni OUTILS WARDEN | ok (20 déc.) | |
| T10 | Lien téléphone replié | Fiche dans le Comlink : le QR n'apparaît qu'en touchant « Ouvrir sur téléphone », et il est **centré** | ok nickel, corrigé | Le 21 déc. : pas centré, corrigé |

## Warden

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| T11 | Mot de passe Warden | JE SUIS LE WARDEN → bon mot : Comlink Warden ; mauvais mot : refusé | ok (20 déc.) | |
| T12 | OUTILS WARDEN | Comlink Warden, sans toucher de PJ : en haut MISSION DU TABLEAU, RENOMMER, TERMINER, NOUVELLE MISSION, imports, badges | ok (21 déc.) | |
| T13 | Renommer, terminer, réactiver | RENOMMER → le bandeau suit ; TERMINER (bon nom) → PJ vivants libres ; RÉACTIVER → la mission repart | ok (21 déc.) | |
| T14 | Plusieurs missions | Mission en cours sur le tableau → NOUVELLE MISSION « Test 2 » : le tableau garde la sienne, « Test 2 » apparaît sous CHANGER LA MISSION DU TABLEAU → touche-la : elle devient celle du tableau | ok, cela écrase ma première remarque libre, top | Le 21 déc. : manquait, ajouté |
| T15 | Tableau sans mission | Nouveau tableau : NOUVELLE MISSION la crée et la relie ; une mission créée sur le téléphone apparaît dans RELIER | nok mais c'est mieux, il n'y a pas besoin de relier, les missions créés sur le tel sont directement visible sur el comlink, nice.| Le 21 déc. : ko, refait |
| T16 | Warden modifie une fiche | Comlink Warden → touche un PJ → change ses PV : le joueur le voit sur son téléphone | ok | |
| T17 | Page Warden du téléphone | Accueil → JE SUIS LE WARDEN → MISSIONS EN COURS → une mission : PJ avec PV, stress, PANIQUE, MORT ; touche un PJ → fiche modifiable | ok | Par contre, individualiser un peu mieux les PJs, qu'ils soient oplus facile à sélectionner.|
| T18 | Pas de création de PJ | Comlink Warden et page Warden : aucun bouton pour créer un PJ | ok |  Il reste un petit soucis dans le comlink. En basculant en mode warden, il reste un PJ selectionné en dessous et il n'est pas possible de sélectionenr diférrnet PJ comme sur le téléphone. |

## Jeu

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| T19 | Panique | PJ à stress 2 rate un jet de panique : la case EFFETS montre l'effet tiré en rouge. Stress 5 ou plus : une condition peut aussi s'ajouter | ok | |
| T20 | Mort et IN MEMORIAM | Un PJ meurt : « † IN MEMORIAM (1) » ouvert en haut du Comlink, avec ses derniers mots | ok | |
| T21 | Un mort ne part pas | Menu du bandeau du mort : plus de « Quitter la mission » ; après TERMINER, il reste dans IN MEMORIAM | techniquement, un mort n'a plus acces au bouton quitter la mission, le test n'est pas possible donc. | Le 21 déc. : il disparaissait, corrigé |
| T22 | Mots | Partout « mission » (FR et EN), nulle part « équipage » | ok (20 déc.) | |

## Corrections du 22 déc.

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| T23 | PJ bien séparés | Page Warden du téléphone → une mission : chaque PJ est un bouton encadré, facile à toucher (PV et stress à droite, panique en rouge, mort grisé) | ok | Suite de T17 |
| T24 | Choisir un PJ dans le Comlink Warden | OUTILS WARDEN → PJ DE LA MISSION : touche un PJ → sa fiche s'affiche en dessous ; touches-en un autre → la fiche change | ok | Suite de T18 |

## Classement par Claude (22 déc.)

- T15 : **pas une anomalie**. Une mission créée sur le téléphone apparaît directement sous CHANGER LA MISSION DU TABLEAU (ou RELIER sur un tableau sans mission) : c'est le comportement voulu.
- T17, T18 : **évolutions** → T23, T24.
- T21 : **ok** (l'absence du bouton « Quitter la mission » pour un mort est justement ce qu'on vérifie).
- PJ libres invisibles dans Miro : **voulu**. Le Comlink d'un tableau montre les PJ de **sa** mission ; un joueur fait apparaître son PJ en l'embarquant dans cette mission (menu du bandeau → EMBARQUER).

## Remarques libres

Les PJs libres ne sont pas visibles dans un tableau Miro. Je me demande si ce n'est pas lié au fait qu'un tableau Miro est lié à une mission toujours. A clarifier.
En gors un PJ apparait dans le comlink si relié à la mission défini (je ne sais trop comment) par le warden.
C'est bon, j'ai vu cette option dans le comlink du Warden. C'est presque clair donc bravo pour ce montage. 

