# Tasks

## 1. Règles (src/core)

- [x] 1.1 Stress minimum : champ `stressMin`, bornes du stress mises à jour (vérif : tests Vitest « Stress sous le minimum »)
- [x] 1.2 Jet de panique : d20, avantage/désavantage, historique (vérif : tests « Réussi » et « Égalité »)
- [x] 1.3 Table de panique : structure, validation à l'import, application des effets (stress, minimum, condition, relance) (vérif : tests des scénarios de « Effet de panique » et « Fichier invalide »)
- [x] 1.4 Sauvegarde de repos (vérif : tests « Repos réussi » et « Repos raté »)
- [x] 1.5 Mot de sécurité : comparaison sans majuscules ni accents (vérif : tests « Bon mot » et « Mauvais mot »)

## 2. Écrans

- [x] 2.1 Fiche : jet de panique proposé d'office après échec critique, bouton à la demande, effet affiché, conditions, repos (vérif : capture à 360 px d'une panique)
- [x] 2.2 Remplacer `EtatStress` : Normal / Action, « Reprendre ses esprits » avec la fenêtre « WHAT IS THE SAFE WORD? » et sa croix discrète, stress / min affiché sans +1 / −1 (vérif : capture)
- [x] 2.3 Comlink : import de la table de panique depuis un fichier JSON (vérif : import d'un fichier de démonstration)

## 3. Données

- [x] 3.1 `tablePanique` dans la partie, `stressMin`, `conditions` et `motSecurite` dans le personnage ; `firestore.rules` à jour (vérif : tests Vitest de normalisation)
- [x] 3.2 Fichier de la table de panique pour Marko, dans les fichiers privés du projet (pas dans le dépôt)

## 4. Vérification

- [x] 4.1 `npm run typecheck && npm test && npm run build`
- [x] 4.3 Corrections de recette : croix du mot de sécurité plus lisible, bouton « Voir » à la saisie du mot (vérif : typecheck, tests, build)
- [x] 4.2 Recette de Marko sur SAS-dev et téléphone (`gestion_projet/recette/stress-et-panique.md`)

## Suivi

- Recette faite par Marko le 3 déc. 2026 sur SAS-dev et téléphone : 15 OK, R12 reformulé puis validé ; 2 anomalies corrigées (PR #11). Détail : gestion_projet/recette/stress-et-panique.md.
