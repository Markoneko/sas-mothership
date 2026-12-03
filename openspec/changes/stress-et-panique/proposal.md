# Proposal

## Why

La panique est le cœur de Mothership : un échec critique doit déclencher un jet de panique sans que le joueur ait à y penser (recette A, remarque M3), et le portrait panique doit rester une surprise, affiché seulement quand le PJ panique vraiment. Aujourd'hui, le jet de panique n'existe pas, le stress se change d'un clic et un bouton « Panique » permet de paniquer à volonté.

Backlog couvert : n° 3 (stress et panique), n° 22 (portrait panique surprise), n° 44 (stress moins modifiable, minimums et maximums affichés).

## What Changes

- **Jet de panique** (livre p. 21) : d20, réussi si le dé est strictement au-dessus du stress, panique sinon. Il est proposé d'office après un échec critique, à la place du message « Jet de panique obligatoire », et reste disponible à tout moment (le Warden peut le demander). Avantage et désavantage s'y appliquent.
- **Table de panique** : en cas de panique, l'effet du numéro tiré s'affiche. Ses effets chiffrés s'appliquent seuls : stress gagné ou perdu, stress minimum augmenté, nouvelle condition ajoutée à la fiche.
- **Portrait panique** : il s'affiche seulement après une panique, sur la fiche, dans le Comlink et sur le pion. Le bouton manuel « Panique » disparaît. Un bouton « Reprendre ses esprits » remet le portrait en état normal.
- **Stress** : il se borne désormais entre le stress minimum (2 au départ) et 20. Les boutons +1 / −1 disparaissent ; le stress ne change plus que par les jets, la panique, le repos, ou en mode « Modifier la fiche ». La fiche affiche « stress / minimum », « PV / max » et « blessures / max ».
- **Sauvegarde de repos** (livre p. 20) : jet sur la pire sauvegarde ; réussi, le stress baisse du chiffre des unités du dé ; raté, +1 stress.
- **Conditions** : liste sur la fiche, remplie par la table de panique, que le joueur peut retirer une fois soignée.

Hors périmètre : panique déclenchée à distance par le Warden (n° 23), effets sur les autres membres d'équipage (ils s'affichent en texte, sans être appliqués), réponses au trauma automatiques, fenêtre de jet (n° 40), pion rouge (n° 21).

## Questions pour Marko

1. **Table de panique et dépôt public** : le dépôt GitHub est public, je ne peux donc pas y recopier le texte de la table du livre. Je propose de ranger la table dans Firebase, avec la partie. Je prépare le fichier de la table dans les fichiers privés du projet Claude, et tu l'importes une fois depuis le Comlink. D'accord ?
2. **Fin de panique** : je propose un bouton « Reprendre ses esprits », utilisable par le joueur et le Warden. Ou préfères-tu réserver ce bouton au Warden ?
3. **Sauvegarde de repos** : c'est le seul moyen du livre pour faire baisser le stress, maintenant que les boutons −1 disparaissent. Je l'inclus. D'accord ?

## Capabilities

### New Capabilities
- `panique` : jet de panique, table de panique, conditions, sauvegarde de repos.

### Modified Capabilities
- `fiche-personnage` : stress minimum, conditions, affichage des minimums et maximums.
- `fiche-telephone` : plus de bouton Panique ni de +1 / −1 de stress.
- `comlink` : plus de bouton Panique, retour à l'état normal par « Reprendre ses esprits ».

## Impact

- `src/core/` : `panique.ts` (jet, application des effets, repos) avec tests ; `fiche.ts` (stress minimum, conditions).
- `src/ui/` : `EtatStress.tsx` remplacé, `FicheComplete.tsx` (jet de panique, repos, conditions).
- Firestore : table de panique dans le document de la partie ; nouveaux champs `stressMin` et `conditions` ; `firestore.rules` à republier.
