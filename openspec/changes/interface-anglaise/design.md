# Design

## Decisions

- **Dictionnaire unique** : les textes en dur de la création, du badge, de Mes PJ et du Comlink passent dans `langue.ts` (`t(l, 'cle')`), comme la fiche. Pas de bibliothèque d'internationalisation : un fichier suffit pour 2 langues.
- **Langue lue partout pareil** : le même réglage gardé sur l'appareil (déjà en place pour la fiche) ; le Comlink lit le sien, le téléphone le sien.
- **Classes et trauma** : `CLASSES` passe à `{ nom: Texte2, trauma: Texte2 }` ; la fiche affiche la version de la langue en cours.
- **Test de complétude** : un test Vitest parcourt le dictionnaire et échoue si une clé n'a pas `fr` et `en` non vides.

## Risks / Trade-offs

- [Texte oublié en dur] → relecture écran par écran en anglais pendant la recette.
- [Textes anglais plus longs ou plus courts] → captures 390 px en anglais.
