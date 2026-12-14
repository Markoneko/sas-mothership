# Design

## Decisions

- **Trois champs texte sur la fiche** (`mortDate`, `mortConditions`, `derniersMots`), à côté de `mort` (heure réelle, en ms). `mort` reste la seule marque « mort » : les textes ne servent qu'à l'affichage, et RAMENER À LA VIE ne remet à zéro que `mort`.
- **Écrits en une fois** avec `mort` quand le joueur confirme, pour qu'un mort n'apparaisse jamais sans ses textes sur l'autre écran.
- **Affichage** : `mortDate` remplace la date réelle du bandeau « MORT LE … » s'il est rempli. Les derniers mots ne sont jamais traduits (saisis par le joueur).
- **Règles Firestore** : chaînes de 40 (date) et 120 caractères au plus.

## Risks / Trade-offs

- [Texte trop long sur le téléphone] → 120 caractères, retour à la ligne, petite police.
