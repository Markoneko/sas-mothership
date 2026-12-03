# Tasks

## 1. Règles (src/core)

- [x] 1.1 Aligner `rules.ts` sur le livre : 90-99 échec, 00 et 99 critiques, annulation avantage/désavantage (vérif : un test Vitest par scénario de la spec `jets`)
- [x] 1.2 Fonction de jet complète : cible, mode, bonus, +1 stress sur échec, drapeau « panique obligatoire » (vérif : tests Vitest)
- [x] 1.3 Stress au-delà de 20 : points en trop retirés à la stat ou sauvegarde choisie (vérif : tests Vitest des deux scénarios)
- [x] 1.4 Étendre `Fiche` aux champs de la fiche complète (dont classe, réponse au trauma, High Score, historique de 10 jets), bornes et valeurs par défaut ; retirer `Character` (vérif : tests Vitest sur les bornes et une ancienne fiche)

## 2. Écran de fiche

- [x] 2.1 Composant de fiche commun dans `src/ui/` : affichage et saisie (vérif : capture à 360 px de large)
- [x] 2.2 Boutons de jet, options [+]/[–] et bonus, historique des 10 derniers jets avec heure et nom, choix de la stat à baisser au-delà de 20 de stress (vérif : capture d'un échec critique)

## 3. Branchements

- [x] 3.1 Téléphone : utiliser le composant de fiche, enregistrer dans Firestore (vérif : deux onglets, modification visible en moins de 2 s)
- [x] 3.2 Comlink : utiliser le composant de fiche (vérif : test manuel SAS-dev, jet sur le téléphone visible dans le Comlink)

## 4. Publication

- [x] 4.1 Vérification complète : `npm run typecheck && npm test && npm run build`

## Suivi

- Recette faite par Marko les 2 et 3 déc. 2026 sur SAS-dev et téléphone : 13 scénarios OK, anomalie de défilement du Comlink corrigée (PR #8). Détail : gestion_projet/recette/fiche-et-jets.md.
- Avant ce test, Marko republie `firestore.rules` dans la console Firebase (Firestore → Règles) : les anciennes règles n'autorisent que l'état et le stress.
