# Recette : joueur, PJ et équipage

Chaque ligne vient d'un « Scenario » de `openspec/changes/joueur-et-equipage/specs/`. À tester sur SAS-dev + un ou deux téléphones (un onglet de navigation privée fait un deuxième joueur).

**Avant de commencer** :
1. Republier `firestore.rules` dans la console Firebase.
2. Base vide (déjà fait le 7 déc.). Recharger le tableau Miro.
3. Après avoir créé l'équipage du tableau, réimporter `table-panique.json` depuis le Comlink.

**Comment remplir** : `OK` ou `KO` dans *Résultat*, ce que tu as vu dans *Remarque*. Le reste en bas.

## 1. À tester à la main

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Tableau sans équipage | Comlink sur un tableau neuf → « + NOUVEAU PJ », et en bas « ÉQUIPAGE DU TABLEAU : AUCUN » (facultatif) ; crée un PJ libre → il reste dans la liste ; puis crée « Nostromo » | OK | Ce serait bien que par défaut à la création, le PJ sans défini sans équipage. Il en rejoint un après au besoin mais un ne fait plus ce choix à la création |
| R2 | Création du badge | Téléphone `…/dev/mobile.html` → CRÉER MON BADGE (Marko, MP) → la page affiche ton lien et son QR code | OK| |
| R3 | Création complète | Depuis le badge : nouveau PJ « Strasius », portrait, mot de sécurité, équipage Nostromo → la fiche s'ouvre, bandeau « SAS// Strasius // Nostromo » | OK | |
| R4 | Sans équipage | Nouveau PJ en laissant « Libre » → bandeau « SAS// … // libre » | OK | |
| R5 | Plusieurs PJ / Liste | Menu du bandeau : tes 2 PJ, avec « Nostromo » / « libre » | OK| |
| R6 | Autre appareil | Ouvre ton badge sur un autre appareil → mêmes PJ | je ne peux pas tester mais je te fais confiance | |
| R7 | PJ embarqué depuis le téléphone | Le PJ embarqué apparaît dans le Comlink sans rien faire | OK | |
| R8 | Même forme partout | Même PJ sur le téléphone et dans le Comlink → même bandeau | ok | |
| R9 | Embarquer | PJ libre → menu → EMBARQUER Nostromo → il apparaît dans les membres et dans Miro | ok | |
| R10 | Quitter | Menu → Quitter l'équipage → « // libre », disparaît des membres | ok | |
| R11 | Rattachement | Accueil → PJ SANS BADGE → crée-le ; copie son lien ; ouvre ton badge → menu → RATTACHER UN PJ → colle → il rejoint tes PJ | | |
| R12 | PJ déjà rattaché | Rattache depuis un autre badge un PJ qui a déjà un joueur → « Ce PJ a déjà un joueur » | | |
| R13 | Badge perdu | Comlink → « BADGES DES JOUEURS » → le lien et le QR du badge de chaque joueur | | |
| R14 | Renommage visible | Comlink → menu → Renommer → le bandeau des téléphones change en moins de 2 s | | |
| R15 | Confirmation erronée | Comlink → Faire disparaître → mauvais nom → reste actif | | |
| R16 | Disparition | Bon nom → les PJ passent « // libre » et restent jouables ; l'équipage n'est plus proposé pour embarquer | | |
| R17 | Réactivation | Comlink → menu → Réactiver → de nouveau proposé pour embarquer | | |
| R18 | Lien invalide | `mobile.html?j=nimportequoi` → « SIGNAL PERDU » | | |

## 2. Vérifié par les tests automatiques (rien à faire)

`tests/equipage.test.ts` : bandeau « SAS// PJ // Équipage » et « // libre » (aussi pour un équipage disparu) · initiales « M.P. » · lien du badge · lecture d'un lien de PJ collé · portraits réservés · confirmation de la disparition.

## 3. Remarques libres

## 4. Classement par Claude (7 déc. 2026, recette partielle R1-R10)

| N° | Remarque | Classement | Suite |
| --- | --- | --- | --- |
| R1 | Le PJ devrait naître sans équipage ; on embarque après, au besoin | Anomalie de spec (petite) | Corrigé : plus de choix d'équipage à la création, sur le téléphone comme dans Miro. Spec « Nouveau PJ » mise à jour. |
| R6 | Pas testable (un seul appareil) | — | Accepté sur la foi des tests ; à revoir si un joueur le signale. |

Reste à tester : R11 à R18 (téléphone nécessaire).

