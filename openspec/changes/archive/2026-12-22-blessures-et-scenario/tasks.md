# Tasks

## 1. Étape 1 : règles et données des blessures

- [x] 1.1 `src/core/blessures.ts` : armure, dégâts, blessure, conséquences, saignement, soins, jet de mort (vérif : tests Vitest de chaque scénario de la spec `blessures`)
- [x] 1.2 Validation du fichier « panique et blessures », ancien fichier accepté (vérif : tests avec fichiers valides, invalides et anciens, sans texte du livre)
- [x] 1.3 Champs `saignement`, `aTirer`, `recu` de la fiche, valeurs par défaut (vérif : test d'une ancienne fiche)
- [x] 1.4 `firestore.rules` : nouveaux champs et `tables/panique` élargie (vérif : émulateur Firestore, écritures acceptées et refusées)
- [x] 1.5 Import et lecture des tables dans `src/data` et le Comlink Warden (vérif : import du vrai fichier à l'émulateur)

## 2. Étape 1 : écrans du PJ

- [x] 2.1 Habillage cathodique et police sur tous les écrans, création comprise (vérif : captures à 360 et 390 px et dans le panneau Miro, sans débordement ; contrastes mesurés)
- [x] 2.2 Jauges, nouvelle mise en page, pupitre fixe avec dés à gauche (vérif : comparaison avec la maquette)
- [x] 2.3 Suspense et éclat du stress (vérif : le stress affiché ne change qu'à la fin du tirage)
- [x] 2.4 Panneau dégâts et soins, tirage de blessure, saignement, [–] d'office (vérif : parcours complet dans un navigateur)
- [x] 2.5 Jet de mort secret côté Warden, gardé après rechargement (vérif : absent de la fiche du joueur) ; il crée `scenarios/{missionId}` au besoin, règle Firestore comprise
- [x] 2.6 Textes en français et en anglais (vérif : parcours en EN)
- [x] 2.7 Glossaire, backlog et recette de l'étape 1
- [x] 2.8 `npm run typecheck && npm test && npm run build`, PR, recette par Marko

## 3. Étape 2 : scénario, règles et données

- [x] 3.1 `src/core/scenario.ts` : validation du fichier, dégâts et jets des PNJ, signes, dons et révélations (vérif : tests Vitest de chaque scénario de la spec `scenario`)
- [x] 3.2 `src/data/scenario.ts` et règles `scenarios/{missionId}` complètes, avec transactions (vérif : émulateur, deux écrans en même temps)

## 4. Étape 2 : écrans du Warden

- [x] 4.1 Onglets PJ, PNJ, MATÉRIEL et CHARGER UN SCÉNARIO, page Warden et Comlink Warden (vérif : mêmes données sur les deux)
- [x] 4.2 PNJ et menaces : liste par chapitre, fiche, jets, dégâts, signe, fiche vierge (vérif : parcours complet dans un navigateur)
- [x] 4.3 Matériel : dons, dotation, nouvel objet, textes verts, révélations, bandeau REÇU (vérif : le vrai nom et le texte vert sont absents de la fiche du PJ avant révélation)
- [x] 4.4 Textes en français et en anglais, glossaire, backlog et recette de l'étape 2
- [x] 4.5 `npm run typecheck && npm test && npm run build`, PR, recette par Marko
