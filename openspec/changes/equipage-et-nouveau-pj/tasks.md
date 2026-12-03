# Tasks

## 1. Règles (src/core)

- [ ] 1.1 `equipage.ts` : code d'équipage, visages libres (réservations, délai de 30 min), libellé des membres (vérif : tests Vitest « Visage pris », « Pendant la création », « Création abandonnée », « Nouveau visage », code insensible à la casse)

## 2. Données

- [ ] 2.1 Nouvelle organisation Firestore : `equipages`, `personnages`, `codes`, `visages` (réservation en transaction) ; créer, rejoindre, renommer, archiver (vérif : typecheck, tests avec un faux stockage)
- [ ] 2.2 `firestore.rules` : PJ d'un équipage archivé non modifiables, pas de liste des équipages (vérif : relecture, test réel par Marko)

## 3. Écrans

- [ ] 3.1 Nouveau PJ, commun au téléphone et au Comlink (vérif : capture à 360 px)
- [ ] 3.2 Barre d'équipage et son menu (vérif : capture menu ouvert)
- [ ] 3.3 Comlink : PJ par équipage, équipages du tableau, plus de partie de test (vérif : test SAS-dev)
- [ ] 3.4 Lien téléphone `mobile.html?pj=…` et QR code (vérif : test SAS-dev)

## 4. Vérification

- [ ] 4.1 `npm run typecheck && npm test && npm run build`
- [ ] 4.2 Recette de Marko (`gestion_projet/recette/equipage-et-nouveau-pj.md`)
