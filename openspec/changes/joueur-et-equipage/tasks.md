# Tasks

## 1. Règles (src/core)

- [ ] 1.1 `equipage.ts` : libellé du bandeau (`SAS// PJ // Équipage`, `// libre`), lecture d'un lien de PJ collé, initiales du joueur ; retrait du code d'équipage (vérif : tests Vitest)

## 2. Données

- [ ] 2.1 `joueurs`, champ `joueur`, mes PJ, rattacher, embarquer, quitter, disparition qui libère les PJ, réactiver ; un équipage par tableau (vérif : typecheck)
- [ ] 2.2 `firestore.rules` : joueurs, `joueur` modifiable une seule fois, liste des équipages actifs, plus de blocage des PJ (vérif : relecture, test réel par Marko)

## 3. Écrans

- [ ] 3.1 Bandeau commun (téléphone et Comlink) et son menu (vérif : captures 390 px)
- [ ] 3.2 Téléphone : badge, création de PJ avec ou sans badge, rattacher (vérif : capture)
- [ ] 3.3 Comlink : équipage du tableau unique, actions du Warden, badges des joueurs (lien + QR) (vérif : test SAS-dev)

## 4. Vérification

- [ ] 4.1 `npm run typecheck && npm test && npm run build`
- [ ] 4.2 Recette de Marko (`gestion_projet/recette/joueur-et-equipage.md`)
