# Tasks

## 1. Règles (src/core)

- [x] 1.1 Rôle du Comlink (joueur, Warden, inconnu), PJ prétiré récupérable, mission introuvable (vérif : tests Vitest)

## 2. Données

- [x] 2.1 `config/warden` (empreinte du mot de passe, créé une fois) ; vérification (vérif : émulateur Firestore)
- [x] 2.2 Table de panique dans `tables/panique` ; `usePJ` la lit
- [x] 2.3 Rattachement automatique d'un PJ prétiré ; fin de la liste `sasPJs`
- [x] 2.4 `firestore.rules` : `config/warden`, `tables/panique`, plus de `tablePanique` dans les équipages (vérif : émulateur)

## 3. Écrans

- [x] 3.1 Accueil du Comlink : COLLE TON BADGE / CRÉER MON BADGE / JE SUIS LE WARDEN ; choisir le mot de passe Warden si absent
- [x] 3.2 Comlink joueur : ses PJ de la mission, sans les gestes du Warden
- [x] 3.3 Comlink Warden : mission, imports, badges
- [x] 3.3b « + PJ PRÉTIRÉ » pour tous, téléphone et Comlink
- [x] 3.4 Téléphone : plus de PJ sans badge, « + NOUVEAU PJ » toujours là, récupération du prétiré
- [x] 3.5 « Équipage » devient « Mission » à l'écran (FR / EN)

## 4. Documentation

- [x] 4.1 Glossaire, backlog (n° 59, 53, 61), specs
- [x] 4.2 Recette `gestion_projet/recette/mission-et-warden.md` (reprend R11-R18 de joueur-et-equipage, R6 interface-anglaise, R7 derniers-mots)

## 3bis. Options

- [x] W. Page Warden du téléphone (`mobile.html?w=1`)
- [x] N. `equipage` devient `mission` dans le code et la base

## 5. Vérification

- [x] 5.1 `npm run typecheck && npm test && npm run build`
- [ ] 5.2 Marko vide la base, republie les règles, réimporte les 3 fichiers
- [ ] 5.3 Recette par Marko
