# Tasks

## 1. Règles (src/core)

- [x] 1.1 `equipage.ts` : code d'équipage, visages libres (réservations renouvelées, ignorées après 1 min), libellé des membres (vérif : tests Vitest « Visage pris », « Pendant la création », « Création annulée », « Page fermée », « Nouveau visage », code insensible à la casse)

## 2. Données

- [x] 2.1 Nouvelle organisation Firestore : `equipages`, `personnages`, `codes`, `visages` (réservation en transaction) ; créer, rejoindre, renommer, archiver (vérif : typecheck ; la logique de décision est dans `src/core/equipage.ts`, testée)
- [x] 2.2 `firestore.rules` : PJ d'un équipage archivé non modifiables, pas de liste des équipages (vérif : relecture, test réel par Marko)

## 3. Écrans

- [x] 3.1 Nouveau PJ, commun au téléphone et au Comlink (vérif : capture à 360 px)
- [x] 3.2 Barre d'équipage et son menu (vérif : capture menu ouvert)
- [x] 3.3 Comlink : PJ par équipage, équipages du tableau, plus de partie de test (vérif : test SAS-dev)
- [x] 3.4 Lien téléphone `mobile.html?pj=…` et QR code (vérif : test SAS-dev)

## 4. Vérification

- [x] 4.1 `npm run typecheck && npm test && npm run build`
- [ ] 4.2 Recette de Marko (`gestion_projet/recette/equipage-et-nouveau-pj.md`)
