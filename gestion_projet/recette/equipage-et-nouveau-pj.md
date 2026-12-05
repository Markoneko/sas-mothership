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
| R2 | Sans équipage | Crée un PJ avec « SANS » → barre « SAS// — sans équipage » | Alors le nom n'est pas SAS //  sans equipage _ mais SAS// equipage | |
| R3 | Plusieurs PJ | Sur le même téléphone, « Autre PJ » → crée un 2e PJ qui rejoint Nostromo avec le code → le menu de l'équipage montre tes 2 PJ | Alors il faudrait y avoir acces comme sur le Miro depuis la barre superieure SAS. Evitons de faire 2 navigation différente. | |
| R4 | Visage pris | Le portrait de ton 1er PJ n'est plus proposé à la création suivante, ni dans le Comlink | OK | |
| R5 | Pendant la création | Joueur A choisit un portrait sans finir ; joueur B ouvre la création → ce portrait n'apparaît pas | Oui c'est quasi en direct incroyable | |
| R6 | Création annulée | Joueur A clique ANNULER ou choisit un autre portrait → le premier réapparaît chez B en quelques secondes | OK, nickel | |
| R7 | Page fermée | Joueur A choisit un portrait puis ferme l'onglet → le portrait réapparaît chez B (tout de suite en général, au plus tard 1 min) | Ok, c'est quasi instantanné | |
| R8 | Nouveau visage | (Au prochain pack de portraits) un nouveau visage est proposé sans autre action | Je ne comprends pas cette directive, si c'est le fait que les équipages apparaissent automatiquement quand on en ajoute dans la base, c'est oui. Je les vois tous| |
| R9 | Membres | Clic sur la barre → membres « Nom (Initiale.) » et CODE de l'équipage | dans Miro, oui ok | |
| R10 | Renommer | Menu → Renommer en « Prométhée » → la barre change sur tous les écrans en moins de 2 s | dans Miro, oui ok | |
| R11 | Code valide | Menu → Rejoindre → tape le code en minuscules → le PJ passe dans l'équipage | depuis le tel, oui OK | |
| R12 | Code inconnu | Tape un code qui n'existe pas → « Équipage introuvable », rien ne change | depuis le tel, oui OK  | |
| R13 | Changement d'équipage | Après R11, l'ancien lien (QR code) du PJ ouvre toujours sa fiche | ok | |
| R14 | Deux équipages | Comlink : « + PJ » dans un 2e équipage (ou « AJOUTER L'ÉQUIPAGE AU TABLEAU » avec un code) → la liste regroupe les PJ par équipage, chaque pion suit son PJ | ok | tu es trop fort |
| R15 | Confirmation erronée | Menu → Déclarer l'équipage mort → tape un autre nom → l'équipage reste actif | | |
| R16 | Équipage archivé | Tape le bon nom → « ÉQUIPAGE PERDU », fiches grisées en lecture seule, le code ne marche plus | ok, par contre, cette option ne devrait être accessible que depuis le comlink Warden (je comprends bien que tu l'as simuler là) Il faudrait pouvoir le réactiver en cas de besoin. Car là l'équipage disparait en bloquant les persos, même si ces derniers sont vivants, ce n'est pas logique.  | |
| R17 | Lien invalide | Ouvre `mobile.html?pj=nimportequoi` → « SIGNAL PERDU » | ok | |

## 2. Vérifié par les tests automatiques (rien à faire)

`tests/equipage.test.ts` : code de 6 lettres sans I ni O · code tapé en minuscules ou avec espaces · visage pris refusé à tous · réservé pendant la création sauf pour celui qui le choisit · réservation non renouvelée ignorée après 1 min · nouveau visage proposé · « Nom (M.) » · « SAS// — sans équipage » · confirmation de la mort par le nom exact.

## 3. Remarques libres
Les persos créé sur le tel ne sont pas visible depuis le Miro, les imitiales  se limite à une majsucule + un point ex : MP => M.  c'est embettant, il faudrait que cela deviennent MP ou M.P.
Attention, on a plus accès à un équipage une fois qu'il est vide. On ne peut donc pas le supprimer.

Classement par Claude (5 déc. 2026). **Anomalie** : corrigée avant l'archivage. **Évolution** : ajoutée au backlog.

| N° | Ce que Marko a vu | Classement | Suite |
| --- | --- | --- | --- |
| M1 | R2 : la barre affiche « SAS// Équipage » au lieu de « sans équipage » | Anomalie | Le bouton CRÉER était choisi par défaut et, sans nom, l'appli créait un équipage appelé « Équipage ». Maintenant le nom de l'équipage est obligatoire avec CRÉER ; pour rester seul, il faut choisir SANS. |
| M2 | R3 : changer de PJ sur le téléphone se fait en bas de page, pas comme dans Miro | Anomalie | Même navigation partout : liste des PJ et bouton « + PJ » sous la barre du haut (sur le téléphone : les PJ créés sur ce téléphone). Le lien « Autre PJ » disparaît. |
| M3 | Initiales limitées à une lettre (MP → M.) | Anomalie | Jusqu'à 3 lettres, affichées « M.P. ». |
| M4 | R16 : impossible de réactiver un équipage déclaré mort | Anomalie | Menu d'un équipage perdu : « Réactiver l'équipage (Warden) ». `firestore.rules` à republier. |
| M5 | R16 : déclarer mort devrait être réservé au Comlink Warden | Évolution | Déjà prévu au n° 48 (complété : mort et réactivation). Le bouton reste en attendant, comme décidé. |
| M6 | R16 : un équipage mort bloque des PJ peut-être encore vivants | Question | Question posée à Marko dans le fil. |
| M7 | PJ créés sur le téléphone invisibles dans Miro | Fonctionnement normal | Le Comlink ne voit que les équipages du tableau. Un équipage créé sur le téléphone s'ajoute avec « AJOUTER L'ÉQUIPAGE AU TABLEAU » + son code (ou en rejoignant depuis le téléphone un équipage déjà sur le tableau). Un PJ sans équipage n'apparaît pas dans Miro. |
| M8 | Un équipage vide n'est plus accessible, impossible de le supprimer | Évolution | Backlog n° 53. |
| M9 | R8 pas clair | Précision | R8 parlait des portraits : depuis la PR #17, les 12 nouveaux visages sont proposés à la création sans rien faire. À revérifier en passant. |

