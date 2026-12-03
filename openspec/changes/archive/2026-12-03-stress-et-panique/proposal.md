# Proposal

## Why

La panique est le cœur de Mothership : un échec critique doit déclencher un jet de panique sans que le joueur ait à y penser (recette A, remarque M3), et le portrait panique doit rester une surprise, affiché seulement quand le PJ panique vraiment. Aujourd'hui, le jet de panique n'existe pas, le stress se change d'un clic et un bouton « Panique » permet de paniquer à volonté.

Backlog couvert : n° 3 (stress et panique), n° 22 (portrait panique surprise), n° 44 (stress moins modifiable, minimums et maximums affichés).

## What Changes

- **Jet de panique** (livre p. 21) : d20, réussi si le dé est strictement au-dessus du stress, panique sinon. Il est proposé d'office après un échec critique, à la place du message « Jet de panique obligatoire », et reste disponible à tout moment (le Warden peut le demander). Avantage et désavantage s'y appliquent.
- **Table de panique** : en cas de panique, l'effet du numéro tiré s'affiche. Ses effets chiffrés s'appliquent seuls : stress gagné ou perdu, stress minimum augmenté, nouvelle condition ajoutée à la fiche.
- **Portrait panique** : il s'affiche seulement après une panique, sur la fiche, dans le Comlink et sur le pion. Le bouton manuel « Panique » disparaît. Un bouton « Reprendre ses esprits » ouvre la fenêtre du mot de sécurité, qui remet le portrait en état normal.
- **Stress** : il se borne désormais entre le stress minimum (2 au départ) et 20. Les boutons +1 / −1 disparaissent ; le stress ne change plus que par les jets, la panique, le repos, ou en mode « Modifier la fiche ». La fiche affiche « stress / minimum », « PV / max » et « blessures / max ».
- **Sauvegarde de repos** (livre p. 20) : jet sur la pire sauvegarde ; réussi, le stress baisse du chiffre des unités du dé ; raté, +1 stress.
- **Conditions** : liste sur la fiche, remplie par la table de panique, que le joueur peut retirer une fois soignée.

Hors périmètre : panique déclenchée à distance par le Warden (n° 23), effets sur les autres membres d'équipage (ils s'affichent en texte, sans être appliqués), réponses au trauma automatiques, fenêtre de jet (n° 40), pion rouge (n° 21).

## Décisions de Marko (3 déc. 2026)

1. **Table de panique dans Firebase**, importée une fois depuis le Comlink. Le dépôt reste public : GitHub Pages, dont Miro a besoin, n'est gratuit que pour un dépôt public.
2. **« Reprendre ses esprits » par un mot de sécurité** : une fenêtre « WHAT IS THE SAFE WORD? » demande au joueur le mot de sécurité de son PJ, qu'il a choisi sur sa fiche. Le bon mot ramène le calme. Une petite croix très discrète, en haut à droite de la fenêtre, permet de passer outre si le mot est oublié.
3. **Sauvegarde de repos** incluse. La fin de session (repos, matériel et crédits trouvés, High Score +1, autres règles de fin de session) devient le n° 45 du backlog.

## Capabilities

### New Capabilities
- `panique` : jet de panique, table de panique, conditions, sauvegarde de repos.

### Modified Capabilities
- `fiche-personnage` : stress minimum, conditions, mot de sécurité, affichage des minimums et maximums.
- `fiche-telephone` : plus de bouton Panique ni de +1 / −1 de stress.
- `comlink` : plus de bouton Panique, retour à l'état normal par « Reprendre ses esprits ».

## Impact

- `src/core/` : `panique.ts` (jet, application des effets, repos) avec tests ; `fiche.ts` (stress minimum, conditions).
- `src/ui/` : `EtatStress.tsx` remplacé, `FicheComplete.tsx` (jet de panique, repos, conditions).
- Firestore : table de panique dans le document de la partie ; nouveaux champs `stressMin` et `conditions` ; `firestore.rules` à republier.
