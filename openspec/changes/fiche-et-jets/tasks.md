# Tasks

## 1. Règles (src/core)

- [ ] 1.1 Aligner `rules.ts` sur le livre : 90-99 échec, 00 et 99 critiques, annulation avantage/désavantage (vérif : un test Vitest par scénario de la spec `jets`)
- [ ] 1.2 Fonction de jet complète : cible, mode, bonus, +1 stress sur échec, drapeau « panique obligatoire » (vérif : tests Vitest)
- [ ] 1.3 Étendre `Fiche` aux champs de la fiche complète, bornes et valeurs par défaut ; retirer `Character` (vérif : tests Vitest sur les bornes et une ancienne fiche)

## 2. Écran de fiche

- [ ] 2.1 Composant de fiche commun dans `src/ui/` : affichage et saisie (vérif : capture à 360 px de large)
- [ ] 2.2 Boutons de jet, options [+]/[–] et bonus, affichage du dernier jet (vérif : capture d'un échec critique)

## 3. Branchements

- [ ] 3.1 Téléphone : utiliser le composant de fiche, enregistrer dans Firestore (vérif : deux onglets, modification visible en moins de 2 s)
- [ ] 3.2 Comlink : utiliser le composant de fiche (vérif : test manuel SAS-dev, jet sur le téléphone visible dans le Comlink)

## 4. Publication

- [ ] 4.1 Vérification complète : `npm run typecheck && npm test && npm run build`
