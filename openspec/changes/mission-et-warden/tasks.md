# Tasks

## 1. Règles (src/core)

- [ ] 1.1 Rôle du Comlink (joueur, Warden, inconnu), PJ prétiré récupérable, mission introuvable (vérif : tests Vitest)

## 2. Données

- [ ] 2.1 `wardens/{secret}` créé avec la mission ; lecture du lien Warden (vérif : émulateur Firestore)
- [ ] 2.2 Table de panique dans `tables/panique` ; `usePJ` la lit
- [ ] 2.3 Rattachement automatique d'un PJ prétiré ; fin de la liste `sasPJs`
- [ ] 2.4 `firestore.rules` : `wardens`, `tables/panique`, plus de `tablePanique` dans les équipages (vérif : émulateur)

## 3. Écrans

- [ ] 3.1 Accueil du Comlink : COLLE TON BADGE / JE SUIS LE WARDEN
- [ ] 3.2 Comlink joueur : ses PJ de la mission, sans les gestes du Warden
- [ ] 3.3 Comlink Warden : mission, imports, badges, PJ prétiré, lien Warden à recopier
- [ ] 3.4 Téléphone : plus de PJ sans badge, « + NOUVEAU PJ » toujours là, récupération du prétiré
- [ ] 3.5 « Équipage » devient « Mission » à l'écran (FR / EN)

## 4. Documentation

- [ ] 4.1 Glossaire, backlog (n° 59, 53, 61), specs
- [ ] 4.2 Recette `gestion_projet/recette/mission-et-warden.md` (reprend R11-R18 de joueur-et-equipage, R6 interface-anglaise, R7 derniers-mots)

## 5. Vérification

- [ ] 5.1 `npm run typecheck && npm test && npm run build`
- [ ] 5.2 Marko vide la base, republie les règles, réimporte les 3 fichiers
- [ ] 5.3 Recette par Marko
