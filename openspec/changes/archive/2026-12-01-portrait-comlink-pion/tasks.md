# Tasks

## 1. Portraits

- [x] 1.1 Déplacer les 12 images de `tools/portraits/` vers `assets/portraits/src/` en les renommant selon la convention (vérif : 12 fichiers `xx-x-01-etat.jpg`)
- [x] 1.2 Écrire `tools/portraits/catalogue.mjs` : vérification des noms, tailles et états complets, copie vers `public/portraits/`, écriture de `catalogue.json` (vérif : tests Vitest sur un nom invalide, une mauvaise taille, un état manquant ; le catalogue de test contient 4 visages)
- [x] 1.3 Brancher le script avant `dev` et `build`, ignorer `public/`, retirer `assets/portraits/out/`, mettre à jour les README et le glossaire (vérif : `npm run build` produit `dist/portraits/catalogue.json`)

## 2. Comlink

- [x] 2.1 Charger le catalogue et afficher un sélecteur de visage et le portrait (vérif : `npm run dev`, panel.html affiche les 4 visages)
- [x] 2.2 Ajouter les boutons Normal / Action / Panique (vérif : l'image change à chaque bouton)

## 3. Pions

- [x] 3.1 « Poser le pion » : image au centre de la vue, métadonnées visage + état, pas de doublon (vérifié par Marko le 1 déc. : test manuel dans Miro SAS-dev)
- [x] 3.2 Mise à jour de l'image du pion au changement d'état, avec repli par recréation (vérifié par Marko le 1 déc. : test manuel, le pion ne bouge pas)
- [x] 3.3 Sélection d'un pion → le Comlink affiche son visage et son état (vérifié par Marko le 1 déc. : test manuel)

## 4. Déploiement

- [x] 4.1 Workflow GitHub Pages : V0 à la racine, build dans `dev/` (vérifié le 1 déc. : le workflow passe, `/dev/panel.html` répond après le réglage Pages)
- [x] 4.2 Vérification complète : `npm run typecheck && npm test && npm run build`

## Workflow follow-up

- Marko : Settings → Pages → Source « GitHub Actions », puis créer l'app Miro SAS-dev.
- Après le test dans Miro : archiver le changement (`openspec archive portrait-comlink-pion`).
