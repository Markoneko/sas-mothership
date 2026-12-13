# Tasks

## 1. Règles (src/core)

- [ ] 1.1 `equipement.ts` : types, validation du catalogue, ligne → arme / armure / objet (vérif : tests Vitest)
- [ ] 1.2 `fiche.ts` : champs d'arme, armures, migration des « PA n » (vérif : tests)

## 2. Données

- [ ] 2.1 `tables/equipement` : import depuis le Comlink, lecture ; `firestore.rules` (vérif : relecture, test réel par Marko)
- [ ] 2.2 Fichier privé `catalogue-equipement.json` (résumé FR des p. 10-16)

## 3. Écrans

- [ ] 3.1 Matériel : liste du catalogue avec recherche, pré-remplissage (vérif : capture 390 px)
- [ ] 3.2 Armures : portée, détruite ; PA sous les armes (vérif : capture)
- [ ] 3.3 Pupitre : portée, blessure, spécial ; RECHARGER (vérif : capture)
- [ ] 3.4 Options retenues par Marko

## 4. Vérification

- [ ] 4.1 `npm run typecheck && npm test && npm run build`
- [ ] 4.2 Recette `gestion_projet/recette/catalogue-equipement.md` par Marko
