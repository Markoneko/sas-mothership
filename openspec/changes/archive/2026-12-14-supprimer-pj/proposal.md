# Proposal

## Why

Un joueur ne peut pas se débarrasser d'un PJ raté ou d'un essai : il reste dans « Mes PJ » et garde son portrait pour toujours. Backlog n° 57 (recette de la création guidée, 13 déc. 2026) : supprimer un de ses PJ, le portrait redevient libre, confirmation par le nom.

## What Changes

- **Bouton SUPPRIMER CE PJ** en bas de « Modifier la fiche », sur le téléphone et dans le Comlink.
- **Confirmation par le nom** : une fenêtre demande de taper le nom du PJ ; le bouton SUPPRIMER reste grisé tant que le nom n'est pas exact (sans tenir compte des majuscules ni des accents).
- **Le PJ disparaît** : il quitte « Mes PJ », son équipage et la barre d'équipage du Comlink ; son lien de fiche affiche « PJ supprimé ».
- **Le portrait redevient libre** pour tous les joueurs, tout de suite.
- **Suppression douce** : la fiche n'est pas effacée de la base, elle est marquée `supprime` (on peut la retrouver en cas d'erreur, en passant par la console Firebase). C'est aussi le plus sûr côté règles Firestore : personne ne peut effacer une fiche.

Hors périmètre : mort du PJ en jeu (jet de mort, mémorial), gestion des joueurs.

## Options plus coûteuses (à choisir ou non)

- **A. Corbeille du Warden** : dans le Comlink, une ligne « PJ SUPPRIMÉS » liste les PJ supprimés de l'équipage du tableau avec un bouton RESTAURER (si leur portrait est encore libre). **+0,25 jour.**
- **B. Retirer le pion Miro** : quand un PJ est supprimé, son pion disparaît du tableau Miro à la prochaine ouverture du Comlink. **+0,25 jour.**
- **C. Mort du PJ** : un état « MORT » distinct de la suppression (portrait barré, fiche en lecture seule, reste visible dans l'équipage comme mémorial). Plutôt une proposition à part. **+0,5 à 1 jour.**

## Questions pour Marko (réponds sous chaque question, préfixe R-MP)

1. **Suppression douce** (fiche gardée dans la base, invisible partout) plutôt qu'un vrai effacement : d'accord ?
   R-MP : oui c'est mieux, on garde une trace dans la base ainsi.
2. **Où** : seulement dans « Modifier la fiche » (téléphone et Comlink), ou aussi une croix dans la liste « Mes PJ » du badge ?
   R-MP : juste dans modifier la fiche, cela parait pertinent
3. **Qui** : quiconque a le lien de la fiche peut la supprimer (comme pour la modifier aujourd'hui). Ça te va pour une table d'amis ?
   R-MP : tout à fait, c'est simple et efficace.
4. **Options A, B, C** : lesquelles prends-tu ?
   R-MP : La C

## Décisions de Marko (14 déc. 2026)

1. Suppression douce : on garde une trace dans la base.
2. Seulement dans « Modifier la fiche ».
3. Quiconque a le lien peut supprimer (table d'amis).
4. Option C retenue (mort du PJ) ; pas A ni B.

## Option C détaillée (proposition de Claude, à valider avec le « go »)

- **Déclarer la mort** : dans « Modifier la fiche », un bouton LE PJ EST MORT, confirmé par le nom comme la suppression. On peut l'annuler depuis la même page (erreur de clic, sauvetage in extremis) : bouton RAMENER À LA VIE.
- **Sur la fiche** : portrait en noir et blanc barré d'une croix rouge, mention « MORT » et date ; fiche en lecture seule (pupitre et touches éteints, ENTRÉE grisée), matériel et journal consultables.
- **Dans les listes** : le PJ mort reste dans « Mes PJ » (marqué †) et dans la barre d'équipage comme mémorial ; il ne compte plus parmi les vivants.
- **Portrait** : il reste pris (le visage appartient au mort). Le libérer = supprimer le PJ.
- **Pion Miro** : le Comlink passe le pion en image « panique » grisée ? (non : hors périmètre, le pion ne change pas).
- Le jet de mort lui-même (table de mort, p. 29) reste au Warden : backlog si tu le veux un jour.



### New Capabilities
- aucune

### Modified Capabilities
- `equipage` : suppression d'un PJ (portrait libéré, PJ retiré des listes).

## Impact

- `src/core/equipage.ts` : `nomConfirme` (comparaison du nom tapé) et filtre des PJ supprimés (+ tests).
- `src/data/equipage.ts` : `supprimerPJ` (transaction : fiche marquée `supprime`, équipage vidé, visage libéré) ; les listes ignorent les PJ supprimés.
- `firestore.rules` : champ `supprime` dans les modifications permises ; libérer un visage pris si son PJ est supprimé. À republier.
- `src/ui/FicheComplete.tsx` (édition), `src/mobile/main.tsx`, `src/miro/panel.tsx` (fiche supprimée, listes).
- Estimation : environ 0,5 jour sans option.
